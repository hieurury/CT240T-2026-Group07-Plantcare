package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.PlantRequest;
import com.plantcare.server.dto.response.PlantResponse;
import com.plantcare.server.entity.Plant;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.PlantMapper;
import com.plantcare.server.repository.PlantRepository;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.service.interfaces.PlantService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlantServiceImpl implements PlantService {

    private final PlantRepository plantRepository;
    private final PlantTypeRepository plantTypeRepository;
    private final PlantMapper plantMapper;

    // theem anh
    private String saveImage(MultipartFile file) {
        if (file == null || file.isEmpty())
            return null;
        try {
            String uploadDir = "uploads/";
            java.io.File dir = new java.io.File(uploadDir);
            if (!dir.exists())
                dir.mkdirs();

            // Tạo tên file duy nhất tránh trùng lặp
            String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();
            java.nio.file.Path path = java.nio.file.Paths.get(uploadDir + fileName);
            java.nio.file.Files.copy(file.getInputStream(), path, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            // đường dẫn trả về sau khi lưu
            return "/uploads/" + fileName;
        } catch (Exception e) {
            throw new RuntimeException("Không thể lưu file ảnh: " + e.getMessage());
        }
    }

    @Override
    public List<PlantResponse> getAll() {
        return plantRepository.findAllByIsDeletedFalse()
                .stream()
                .map(plantMapper::toResponse)
                .toList();
    }

    @Override
    public PlantResponse getById(Integer id) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));
        return plantMapper.toResponse(plant);
    }

    @Override
    public PlantResponse create(PlantRequest request) {
        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                    .orElseThrow(() -> new BusinessException(
                            ErrorCode.PLANT_TYPE_NOT_FOUND,
                            "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }

        // luu anh lay link
        String imageUrl = saveImage(request.getImage());

        Plant plant = plantMapper.toEntity(request, plantType, imageUrl);

        return plantMapper.toResponse(plantRepository.save(plant));
    }

    @Override
    public PlantResponse update(Integer id, PlantRequest request) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        PlantType plantType = null;
        if (request.getPlantTypeId() != null) {
            plantType = plantTypeRepository.findById(request.getPlantTypeId())
                    .orElseThrow(() -> new BusinessException(
                            ErrorCode.PLANT_TYPE_NOT_FOUND,
                            "Không tìm thấy loại cây với ID: " + request.getPlantTypeId()));
        }
        // luu anh lay link
        String imageUrl = saveImage(request.getImage());

        plantMapper.update(plant, request, plantType, imageUrl);

        return plantMapper.toResponse(plantRepository.save(plant));
    }

    @Override
    public void delete(Integer id) {
        Plant plant = plantRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_NOT_FOUND, "Không tìm thấy cây với ID: " + id));

        // Soft delete theo field isDeleted
        plant.setIsDeleted(true);
        plantRepository.save(plant);
    }
}
