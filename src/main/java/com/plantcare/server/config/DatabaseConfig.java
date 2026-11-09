package com.plantcare.server.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseConfig implements CommandLineRunner {

    private final DataSource dataSource;

    @Value("${server.port}")
    private String port;

    @Value("${server.servlet.context-path:}")
    private String contextPath;

    @Override
    public void run(String... args) {
        try (Connection connection = dataSource.getConnection()) {

            log.info("Kết nối CSDL PostgreSQL thành công!");

            log.info(
                "--> Swagger UI: http://localhost:{}{}/swagger-ui.html",
                port,
                contextPath
            );

            log.info(
                "Database: {}",
                connection.getMetaData().getDatabaseProductName()
            );

            // Tự động gỡ ràng buộc ngoại cũ trỏ nhầm sang plant_types (nếu còn tồn tại từ phiên bản trước)
            try (var statement = connection.createStatement()) {
                statement.execute("ALTER TABLE ai_diagnosis_history DROP CONSTRAINT IF EXISTS fkcxpc55tfim2x5e7qq43wpgidt;");
                log.info("Đã kiểm tra và giải phóng ràng buộc khóa ngoại cũ fkcxpc55tfim2x5e7qq43wpgidt trên ai_diagnosis_history.");
            } catch (Exception ex) {
                log.warn("Không thể xóa ràng buộc khóa ngoại cũ: {}", ex.getMessage());
            }


        } catch (Exception e) {
            log.error("Có lỗi khi kết nối CSDL!", e);
        }

        log.info("Link: http://localhost:{}/api", port);
    }
}