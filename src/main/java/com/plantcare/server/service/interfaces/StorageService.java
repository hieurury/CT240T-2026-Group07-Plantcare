package com.plantcare.server.service.interfaces;

import org.springframework.web.multipart.MultipartFile;

public interface StorageService {
    String uploadImage(MultipartFile file);
    String uploadBytes(byte[] bytes, String filename, String contentType);
}
