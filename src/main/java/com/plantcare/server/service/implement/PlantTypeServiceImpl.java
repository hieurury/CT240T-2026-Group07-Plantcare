package com.plantcare.server.service.implement;

import com.plantcare.server.dto.request.PlantTypeRequest;
import com.plantcare.server.dto.response.PlantTypeResponse;
import com.plantcare.server.entity.PlantType;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.mapper.PlantTypeMapper;
import com.plantcare.server.repository.PlantTypeRepository;
import com.plantcare.server.service.interfaces.PlantTypeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlantTypeServiceImpl implements PlantTypeService {

    private final PlantTypeRepository repository;
    private final PlantTypeMapper mapper;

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

            // duong dan tra lai
            return "/uploads/" + fileName;
        } catch (Exception e) {
            throw new RuntimeException("Không thể lưu file ảnh: " + e.getMessage());
        }
    }

    @Override
    public List<PlantTypeResponse> getAll() {
        return repository.findAll()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public PlantTypeResponse getById(Integer id) {
        PlantType plantType = repository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + id));
        return mapper.toResponse(plantType);
    }

    @Override
    public PlantTypeResponse create(PlantTypeRequest request) {
        if (request.getCommonName() != null && repository.existsByCommonName(request.getCommonName())) {
            throw new BusinessException(
                    ErrorCode.PLANT_TYPE_ALREADY_EXISTS,
                    "Loại cây với tên '" + request.getCommonName() + "' đã tồn tại");
        }

        String defaultImageUrl = saveImage(request.getDefaultImageUrl());

        PlantType plantType = mapper.toEntity(request, defaultImageUrl);
        return mapper.toResponse(repository.save(plantType));
    }

    @Override
    public PlantTypeResponse update(Integer id, PlantTypeRequest request) {
        PlantType plantType = repository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + id));

        String defaultImageUrl = saveImage(request.getDefaultImageUrl());

        mapper.update(plantType, request, defaultImageUrl);
        return mapper.toResponse(repository.save(plantType));
    }

    @Override
    public void delete(Integer id) {
        if (!repository.existsById(id)) {
            throw new BusinessException(
                    ErrorCode.PLANT_TYPE_NOT_FOUND, "Không tìm thấy loại cây với ID: " + id);
        }
        repository.deleteById(id);
    }
}
