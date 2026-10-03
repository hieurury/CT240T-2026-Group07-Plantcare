package com.plantcare.server.service.interfaces;

import com.plantcare.server.dto.request.CareActionTypeRequest;
import com.plantcare.server.dto.response.CareActionTypeResponse;
import java.util.List;

public interface CareActionTypeService {

    List<CareActionTypeResponse> getAll();

    CareActionTypeResponse getByCareActionCode(String careActionCode);

    CareActionTypeResponse create(CareActionTypeRequest request);

    CareActionTypeResponse update(String careActionCode, CareActionTypeRequest request);

    void delete(Integer id);
}
