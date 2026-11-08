package com.plantcare.server.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import java.nio.file.Path;

@Configuration
public class UploadResourceConfig implements WebMvcConfigurer {
    @Value("${storage.local.dir:uploads/ai}")
    private String imageDirectory;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(Path.of("uploads").toAbsolutePath().toUri().toString() + "/");
        String location = Path.of(imageDirectory).toAbsolutePath().toUri().toString();
        registry.addResourceHandler("/uploads/ai/**")
                .addResourceLocations(location.endsWith("/") ? location : location + "/");
    }
}
