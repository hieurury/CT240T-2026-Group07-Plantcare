package com.plantcare.server.service.interfaces;

import org.springframework.web.multipart.MultipartFile;
import java.awt.image.BufferedImage;

public interface ImageValidationService {
    BufferedImage validateAndRead(MultipartFile file);
    boolean isLeafDetected(BufferedImage image);
}
