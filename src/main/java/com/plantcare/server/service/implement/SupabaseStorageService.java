package com.plantcare.server.service.implement;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class SupabaseStorageService {

    private final RestClient client;
    private final String bucket;
    private final String storageBase; // https://<ref>.supabase.co/storage/v1
    private final String publicBase;  // .../storage/v1/object/public/<bucket>/

    public SupabaseStorageService(
        @Value("${supabase.url}") String supabaseUrl,
        @Value("${supabase.service-key}") String serviceKey,
        @Value("${supabase.bucket}") String bucket) {

        this.bucket = trimSlashes(bucket);
        this.storageBase = trimSlashes(supabaseUrl) + "/storage/v1";
        this.publicBase = storageBase + "/object/public/" + this.bucket + "/";

        this.client = RestClient.builder()
            .defaultHeader("apikey", serviceKey)
            .defaultHeader("Authorization", "Bearer " + serviceKey)
            .build();
    }

    /** Upload ảnh, trả về URL công khai. Key không có dấu "/" ở đầu. */
    public String upload(MultipartFile file) {
        String key = UUID.randomUUID() + extensionOf(file.getOriginalFilename());
        String uploadUrl = storageBase + "/object/" + bucket + "/" + key;

        try {
            client.post()
                .uri(uploadUrl)
                .contentType(MediaType.parseMediaType(
                    file.getContentType() != null ? file.getContentType() : "application/octet-stream"))
                .body(file.getBytes())
                .retrieve()
                .toBodilessEntity();
        } catch (IOException e) {
            throw new RuntimeException("Không đọc được file ảnh: " + e.getMessage());
        }
        return publicBase + key;
    }

    /** Xóa ảnh cũ nếu URL thuộc bucket này */
    public void delete(String publicUrl) {
        if (publicUrl == null || !publicUrl.startsWith(publicBase)) return;

        String key = publicUrl.substring(publicBase.length());
        client.method(HttpMethod.DELETE)
            .uri(storageBase + "/object/" + bucket)
            .contentType(MediaType.APPLICATION_JSON)
            .body(Map.of("prefixes", List.of(key)))
            .retrieve()
            .toBodilessEntity();
    }

    private static String trimSlashes(String s) {
        return s.replaceAll("^/+|/+$", "");
    }

    private String extensionOf(String name) {
        if (name == null) return "";
        int dot = name.lastIndexOf('.');
        return dot >= 0 ? name.substring(dot).toLowerCase() : "";
    }
}