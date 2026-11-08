package com.plantcare.server.config;

import com.plantcare.server.dto.response.GuideDetailResponse;
import com.plantcare.server.entity.GuideArticle;
import com.plantcare.server.mapper.GuideMapper;
import com.plantcare.server.repository.GuideRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.List;

/**
 * Nạp dữ liệu Cẩm nang từ guides-seed.json khi khởi động.
 * Chỉ nạp khi bảng guide_articles còn rỗng nên chạy lại nhiều lần không tạo trùng
 * và không ghi đè nội dung đã sửa trong CSDL.
 */
@Slf4j
@Component
public class GuideSeedRunner implements ApplicationRunner {

    private final GuideRepository repository;
    private final GuideMapper mapper;
    private final ObjectMapper objectMapper;
    private final Resource seed;

    public GuideSeedRunner(
        GuideRepository repository,
        GuideMapper mapper,
        ObjectMapper objectMapper,
        @Value("classpath:guides-seed.json") Resource seed
    ) {
        this.repository = repository;
        this.mapper = mapper;
        this.objectMapper = objectMapper;
        this.seed = seed;
    }

    @Override
    public void run(ApplicationArguments args) {
        long existing = repository.count();
        if (existing > 0) {
            log.info("Bỏ qua nạp cẩm nang: bảng guide_articles đã có {} bài", existing);
            return;
        }

        List<GuideArticle> articles = readSeed()
            .stream()
            .map(mapper::toEntity)
            .toList();

        repository.saveAll(articles);
        log.info("Đã nạp {} bài cẩm nang từ guides-seed.json", articles.size());
    }

    private List<GuideDetailResponse> readSeed() {
        try (InputStream in = seed.getInputStream()) {
            return objectMapper.readValue(in, new TypeReference<List<GuideDetailResponse>>() {});
        } catch (IOException e) {
            throw new UncheckedIOException("Không đọc được guides-seed.json", e);
        }
    }
}
