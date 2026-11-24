package com.plantcare.server.service.implement;

import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.service.interfaces.ImageValidationService;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

@Service
@Slf4j
public class ImageValidationServiceImpl implements ImageValidationService {

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final int MIN_DIMENSION = 200; // 200px
    private static final double MIN_BRIGHTNESS = 25.0; // thang do 0-255
    private static final double MIN_LAPLACIAN_VARIANCE = 35.0; // Nguong do net (Variance of Laplacian)
    /** Có dấu hiệu lá/thân xanh — ảnh toàn cây vẫn được chấp nhận. */
    private static final double MIN_PLANT_RATIO = 0.04;
    /** Dưới mức này coi là chưa cận phiến lá (cảnh báo, không từ chối). */
    private static final double CLOSEUP_LEAF_RATIO = 0.12;

    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList(
            "jpg", "jpeg", "png", "webp", "jfif"
    );

    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp"
    );

    @PostConstruct
    public void init() {
        ImageIO.scanForPlugins();
        log.info("ImageIO da san sang. Supported reader formats: {}", Arrays.toString(ImageIO.getReaderFormatNames()));
    }

    @Override
    public BufferedImage validateAndRead(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.IMAGE_EMPTY);
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new BusinessException(ErrorCode.IMAGE_TOO_LARGE);
        }

        String originalFilename = file.getOriginalFilename();
        boolean validExtension = originalFilename != null && hasAllowedExtension(originalFilename);
        boolean validMime = file.getContentType() != null && ALLOWED_MIME_TYPES.contains(file.getContentType().toLowerCase());

        if (!validExtension && !validMime) {
            throw new BusinessException(ErrorCode.IMAGE_INVALID_FORMAT);
        }

        BufferedImage image;
        try {
            image = ImageIO.read(file.getInputStream());
        } catch (IOException e) {
            log.error("Khong the doc file anh {}: {}", originalFilename, e.getMessage());
            throw new BusinessException(ErrorCode.IMAGE_INVALID_FORMAT);
        }

        if (image == null) {
            log.error("Khong the giai ma hinh anh {}: ImageIO tra ve null. ContentType={}",
                    originalFilename, file.getContentType());
            throw new BusinessException(ErrorCode.IMAGE_INVALID_FORMAT);
        }

        if (image.getWidth() < MIN_DIMENSION || image.getHeight() < MIN_DIMENSION) {
            log.warn("Anh qua nho: {}x{}, yeu cau toi thieu {}x{}",
                    image.getWidth(), image.getHeight(), MIN_DIMENSION, MIN_DIMENSION);
            throw new BusinessException(ErrorCode.IMAGE_RESOLUTION_TOO_LOW);
        }

        // Kiem tra do sang
        double brightness = calculateAverageBrightness(image);
        if (brightness < MIN_BRIGHTNESS) {
            log.warn("Anh qua toi: do sang {}", brightness);
            throw new BusinessException(ErrorCode.IMAGE_TOO_DARK);
        }

        double laplacianVariance = calculateLaplacianVariance(image);
        log.info("Do net anh (Laplacian variance): {}, Do sang: {}", laplacianVariance, brightness);
        if (laplacianVariance < MIN_LAPLACIAN_VARIANCE) {
            log.warn("Anh hoi mo (variance={}) — van cho chan doan, kem canh bao", laplacianVariance);
        }

        return image;
    }

    @Override
    public boolean isTooBlurry(BufferedImage image) {
        return calculateLaplacianVariance(image) < MIN_LAPLACIAN_VARIANCE;
    }

    @Override
    public boolean isLeafDetected(BufferedImage image) {
        double plantRatio = plantColorRatio(image);
        log.info("Ty le mau thuc vat trong anh: {}%", Math.round(plantRatio * 100));
        return plantRatio >= MIN_PLANT_RATIO;
    }

    @Override
    public double plantColorRatio(BufferedImage image) {
        int width = image.getWidth();
        int height = image.getHeight();
        int totalPixels = 0;
        int plantColorPixels = 0;
        int step = Math.max(1, Math.min(width, height) / 100);

        for (int y = 0; y < height; y += step) {
            for (int x = 0; x < width; x += step) {
                totalPixels++;
                int rgb = image.getRGB(x, y);
                int r = (rgb >> 16) & 0xFF;
                int g = (rgb >> 8) & 0xFF;
                int b = rgb & 0xFF;
                boolean isGreenish = (g > r + 8 && g > b + 8 && g >= 45)
                        || (g >= 70 && g >= r && (float) g / (r + b + 1) > 0.48f);
                if (isGreenish) {
                    plantColorPixels++;
                }
            }
        }
        if (totalPixels == 0) return 0;
        return (double) plantColorPixels / totalPixels;
    }

    public boolean isCloseupLeaf(BufferedImage image) {
        return plantColorRatio(image) >= CLOSEUP_LEAF_RATIO;
    }

    private boolean hasAllowedExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex >= filename.length() - 1) {
            return false;
        }
        String ext = filename.substring(dotIndex + 1).toLowerCase();
        return ALLOWED_EXTENSIONS.contains(ext);
    }

    private double calculateAverageBrightness(BufferedImage image) {
        int width = image.getWidth();
        int height = image.getHeight();
        long sum = 0;
        int count = 0;
        int step = Math.max(1, Math.min(width, height) / 50);

        for (int y = 0; y < height; y += step) {
            for (int x = 0; x < width; x += step) {
                int rgb = image.getRGB(x, y);
                int r = (rgb >> 16) & 0xFF;
                int g = (rgb >> 8) & 0xFF;
                int b = rgb & 0xFF;
                // Cong thuc do sang tieu chuan
                double lum = 0.299 * r + 0.587 * g + 0.114 * b;
                sum += lum;
                count++;
            }
        }
        return count == 0 ? 0 : (double) sum / count;
    }

    private double calculateLaplacianVariance(BufferedImage image) {
        // Chuyen sang anh xam 128x128 de tinh toan nhanh chong
        int w = 128;
        int h = 128;
        int[][] gray = new int[h][w];

        for (int y = 0; y < h; y++) {
            for (int x = 0; x < w; x++) {
                int origX = x * image.getWidth() / w;
                int origY = y * image.getHeight() / h;
                int rgb = image.getRGB(origX, origY);
                int r = (rgb >> 16) & 0xFF;
                int g = (rgb >> 8) & 0xFF;
                int b = rgb & 0xFF;
                gray[y][x] = (int) (0.299 * r + 0.587 * g + 0.114 * b);
            }
        }

        // Tinh toan tich chap voi toan tu Laplacian 3x3:
        //  0  1  0
        //  1 -4  1
        //  0  1  0
        double sum = 0;
        double sumSq = 0;
        int count = 0;

        for (int y = 1; y < h - 1; y++) {
            for (int x = 1; x < w - 1; x++) {
                int lap = gray[y - 1][x] + gray[y + 1][x] + gray[y][x - 1] + gray[y][x + 1] - 4 * gray[y][x];
                sum += lap;
                sumSq += (double) lap * lap;
                count++;
            }
        }

        if (count == 0) return 0;
        double mean = sum / count;
        return (sumSq / count) - (mean * mean);
    }
}
