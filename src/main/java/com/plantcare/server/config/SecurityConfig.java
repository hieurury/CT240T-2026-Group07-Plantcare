package com.plantcare.server.config;

import com.plantcare.server.entity.User;
import com.plantcare.server.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserRepository userRepository;

    private final CustomAuthenticationEntryPoint authenticationEntryPoint;

    // 1. Mã hóa Password bằng BCrypt
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 2. Chuyển đổi User Entity -> Spring Security UserDetails (không đụng vào
    // Entity User gốc)
    @Bean
    public UserDetailsService userDetailsService() {
        return email -> {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy người dùng với email: " + email));

            return new org.springframework.security.core.userdetails.User(
                    user.getEmail(),
                    user.getPassword_hash(),
                    List.of(new SimpleGrantedAuthority(user.getRole().name())));
        };
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        // Truyền userDetailsService() vào constructor của DaoAuthenticationProvider
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider(userDetailsService());

        // Set PasswordEncoder
        authProvider.setPasswordEncoder(passwordEncoder());

        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    // 3. Khai báo Cấu hình CORS
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        // Cấu hình Origin của Frontend React/Vite
        configuration.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:3000"));

        // Cho phép các HTTP Methods
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));

        // Cho phép các Headers cần thiết (bao gồm Authorization và Content-Type)
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Requested-With", "Accept", "Origin"));

        // Cho phép nhận Credentials / Cookie nếu cần
        configuration.setAllowCredentials(true);

        // Cho phép Frontend đọc được các response header nhất định
        configuration.setExposedHeaders(List.of("Authorization"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    // 4. Phân quyền API
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // ======== AUTH =========
                        .requestMatchers("/auth/**").permitAll()
                        .requestMatchers("/test/**").permitAll()
                        // .requestMatchers("/payos/**").permitAll()

                        // ========= Swagger ==========
                        .requestMatchers(
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/swagger-resources/**",
                                "/webjars/**")
                        .permitAll()

                        // ========== ROLE_ADMIN ONLY =========
                        .requestMatchers("/admin/**").hasRole("ADMIN")

                        // ========== ROLE_USER / ROLE_ADMIN =========
                        .requestMatchers("/user-plant/**", "/user-plants/**").hasAnyRole("USER", "ADMIN")

                        // ========== PUBLIC =========
                        .requestMatchers(HttpMethod.GET, "/plant/**", "/plants/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/plant/**", "/plants/**").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/plant/**", "/plants/**").authenticated()
                        .requestMatchers(HttpMethod.DELETE, "/plant/**", "/plants/**").authenticated()
                        .requestMatchers("/plant-type/**", "/plant-types/**").permitAll()
                        .requestMatchers("/disease/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/guides/**").permitAll()
                        .requestMatchers("/ai/diagnose").permitAll()
                        .requestMatchers("/uploads/**").permitAll()
                        .requestMatchers("/ai/**").authenticated()

                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)

                // ======== Exception Handling ==========
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(authenticationEntryPoint));

        return http.build();
    }
}