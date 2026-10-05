package com.plantcare.server.service.implement;

import com.plantcare.server.service.interfaces.StorageService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.UUID;

@Service
@Slf4j
public class StorageServiceImpl implements StorageService {

    @Value("${supabase.url:}")
    private String supabaseUrl;

    @Value("${supabase.key:}")
    private String supabaseKey;

    @Value("${supabase.storage.bucket:plant-diagnosis}")
    private String bucketName;

    @Value("${storage.local.dir:uploads/ai}")
    private String localUploadDir;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Override
    public String uploadImage(MultipartFile file) {
        try {
            String originalFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "image.jpg";
            String extension = "";
            int dotIndex = originalFilename.lastIndexOf('.');
            if (dotIndex > 0) {
                extension = originalFilename.substring(dotIndex);
            }
            String uniqueName = UUID.randomUUID().toString() + extension;
            String contentType = file.getContentType() != null ? file.getContentType() : "image/jpeg";

            return uploadBytes(file.getBytes(), uniqueName, contentType);
        } catch (IOException e) {
            log.error("Loi khi doc file multipart: {}", e.getMessage());
            throw new RuntimeException("Khong the doc tep hinh anh", e);
        }
    }

    @Override
    public String uploadBytes(byte[] bytes, String filename, String contentType) {
        // Neu da cau hinh Supabase URL & Key thi uu tien upload len Supabase Storage
        if (supabaseUrl != null && !supabaseUrl.isBlank() && supabaseKey != null && !supabaseKey.isBlank()) {
            try {
                String uploadUrl = String.format("%s/storage/v1/object/%s/%s", supabaseUrl.replaceAll("/$", ""), bucketName, filename);
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(uploadUrl))
                        .header("Authorization", "Bearer " + supabaseKey)
                        .header("Content-Type", contentType)
                        .POST(HttpRequest.BodyPublishers.ofByteArray(bytes))
                        .timeout(Duration.ofSeconds(15))
                        .build();

                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                if (response.statusCode() == 200 || response.statusCode() == 201) {
                    String publicUrl = String.format("%s/storage/v1/object/public/%s/%s", supabaseUrl.replaceAll("/$", ""), bucketName, filename);
                    log.info("Upload thanh cong len Supabase Storage: {}", publicUrl);
                    return publicUrl;
                } else {
                    log.warn("Supabase Storage tra ve status {}: {}. Chuyen sang fallback luu local.", response.statusCode(), response.body());
                }
            } catch (Exception e) {
                log.warn("Loi ket noi Supabase Storage ({}). Chuyen sang fallback luu local.", e.getMessage());
            }
        }

        // Fallback: Luu file vao thu muc local uploads/ai/
        try {
            Path uploadPath = Paths.get(localUploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            File targetFile = uploadPath.resolve(filename).toFile();
            try (FileOutputStream fos = new FileOutputStream(targetFile)) {
                fos.write(bytes);
            }

            String localUrl = "/uploads/ai/" + filename;
            log.info("Luu anh thanh cong vao thu muc local: {}", localUrl);
            return localUrl;
        } catch (IOException e) {
            log.error("Khong the luu file vao thu muc local: {}", e.getMessage());
            throw new RuntimeException("Khong the luu tru hinh anh", e);
        }
    }
}
