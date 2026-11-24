package com.plantcare.server.service.interfaces;

import org.springframework.web.multipart.MultipartFile;
import java.awt.image.BufferedImage;

public interface ImageValidationService {
    BufferedImage validateAndRead(MultipartFile file);
    boolean isLeafDetected(BufferedImage image);
    boolean isTooBlurry(BufferedImage image);
    /** Tỷ lệ pixel màu thực vật (0–1). Ảnh cận lá thường ≥ 0.12. */
    double plantColorRatio(BufferedImage image);
}
