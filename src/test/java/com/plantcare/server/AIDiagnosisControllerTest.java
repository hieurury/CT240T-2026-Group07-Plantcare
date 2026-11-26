package com.plantcare.server;

import com.plantcare.server.controller.AIDiagnosisController;
import com.plantcare.server.dto.response.DiagnosisResponse;
import com.plantcare.server.dto.response.ErrorResponse;
import com.plantcare.server.enums.DiagnosisStatus;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.exception.GlobalExceptionHandler;
import com.plantcare.server.service.interfaces.AIDiagnosisService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/** Direct controller/advice unit tests: not SpringBootTest or even a standalone MVC context. */
class AIDiagnosisControllerTest {
    private AIDiagnosisService service;
    private AIDiagnosisController controller;
    private final MultipartFile front = new MockMultipartFile("imageFiles", "front.jpg", "image/jpeg", new byte[]{1});
    private final MultipartFile back = new MockMultipartFile("imageFiles", "back.jpg", "image/jpeg", new byte[]{2});

    @BeforeEach
    void setUp() {
        service = mock(AIDiagnosisService.class);
        controller = new AIDiagnosisController(service);
    }

    @Test
    void multiAngleRequestForwardsExactSelectedPlantIdWithoutChangingIt() {
        DiagnosisResponse expected = DiagnosisResponse.builder().historyId(77).plantId(4)
                .diseaseCode("Potato___Early_blight").diagnosisStatus(DiagnosisStatus.COMPLETED).build();
        when(service.diagnose(anyList(), eq(4), eq(false))).thenReturn(expected);
        ResponseEntity<DiagnosisResponse> response = controller.diagnose(null, List.of(front, back), 4, false);
        assertEquals(200, response.getStatusCode().value());
        assertSame(expected, response.getBody());
        verify(service).diagnose(List.of(front, back), 4, false);
    }

    @Test
    void legacySingleImageFieldRemainsSupported() {
        controller.diagnose(front, null, null, false);
        verify(service).diagnose(List.of(front), null, false);
    }

    @Test
    void explicitMultiAngleFilesTakePrecedenceOverLegacyField() {
        controller.diagnose(front, List.of(back), 12, true);
        verify(service).diagnose(List.of(back), 12, true);
    }

    @Test
    void emptyMultiAngleFilesFallBackToLegacySingleField() {
        MultipartFile empty = new MockMultipartFile("imageFiles", new byte[0]);
        controller.diagnose(front, Arrays.asList(null, empty), 4, false);
        verify(service).diagnose(List.of(front), 4, false);
    }

    @Test
    void validationErrorsPropagateWithoutReturningCompletedDiagnosis() {
        for (ErrorCode code : List.of(ErrorCode.MIXED_HOST_CROPS, ErrorCode.HOST_CROP_MISMATCH,
                ErrorCode.UNSUPPORTED_CROP, ErrorCode.DIAGNOSIS_UNCERTAIN)) {
            when(service.diagnose(anyList(), eq(4), eq(false))).thenThrow(new BusinessException(code));
            BusinessException error = assertThrows(BusinessException.class,
                    () -> controller.diagnose(null, List.of(front, back), 4, false));
            assertEquals(code, error.getErrorCode());
            MockHttpServletRequest request = new MockHttpServletRequest("POST", "/ai/diagnose");
            ResponseEntity<ErrorResponse> response = new GlobalExceptionHandler().handleBusinessException(error, request);
            assertEquals(400, response.getStatusCode().value());
            assertNotNull(response.getBody());
            assertEquals(code.name(), response.getBody().getCode());
            assertEquals(code.getMessage(), response.getBody().getMessage());
            assertEquals("/ai/diagnose", response.getBody().getPath());
        }
    }

    @Test
    void uncertainMessageExplainsModelUncertaintyWithoutDeclaringImageBlurry() {
        BusinessException error = new BusinessException(ErrorCode.DIAGNOSIS_UNCERTAIN);
        ResponseEntity<ErrorResponse> response = new GlobalExceptionHandler().handleBusinessException(error,
                new MockHttpServletRequest("POST", "/ai/diagnose"));
        assertNotNull(response.getBody());
        assertEquals("DIAGNOSIS_UNCERTAIN", response.getBody().getCode());
        assertEquals("Mô hình chưa đủ chắc chắn để kết luận bệnh hoặc cây khỏe mạnh; điều này không nhất thiết do ảnh bị mờ. "
                + "Hãy thử chụp cận một lá có triệu chứng, nền đơn giản. Nếu gửi nhiều ảnh, hãy kiểm tra các ảnh đều thuộc cùng một cây.",
                response.getBody().getMessage());
    }

    @Test
    void detailedVietnameseMismatchMessageSurvivesErrorDto() {
        BusinessException error = new BusinessException(ErrorCode.HOST_CROP_MISMATCH,
                "Ảnh 2 có dấu hiệu thuộc Cây táo, không khớp cây đã chọn.");
        ResponseEntity<ErrorResponse> response = new GlobalExceptionHandler().handleBusinessException(error,
                new MockHttpServletRequest("POST", "/ai/diagnose"));
        assertNotNull(response.getBody());
        assertEquals(error.getMessage(), response.getBody().getMessage());
    }
}
