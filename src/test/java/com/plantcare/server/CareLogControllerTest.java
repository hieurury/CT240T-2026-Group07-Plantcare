package com.plantcare.server;

import com.plantcare.server.controller.CareLogController;
import com.plantcare.server.dto.request.CareLogRequest;
import com.plantcare.server.dto.response.CareLogResponse;
import com.plantcare.server.exception.BusinessException;
import com.plantcare.server.exception.ErrorCode;
import com.plantcare.server.exception.GlobalExceptionHandler;
import com.plantcare.server.service.interfaces.CareLogService;
import com.plantcare.server.service.interfaces.CareScheduleService;
import com.plantcare.server.service.interfaces.StorageService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Kiem tra routing hai mapping POST /care-logs (JSON cu va multipart moi).
 * Dung MockMvc standalone + Mockito nen khong can ket noi CSDL.
 */
@ExtendWith(MockitoExtension.class)
class CareLogControllerTest {

    @Mock
    private CareLogService careLogService;

    @Mock
    private CareScheduleService careScheduleService;

    @Mock
    private StorageService storageService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        CareLogController controller = new CareLogController(careLogService, careScheduleService, storageService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    private CareLogResponse sampleResponse(String imageUrl) {
        return CareLogResponse.builder()
                .id(7)
                .performedAt(LocalDate.of(2026, 11, 1))
                .healthNote("La xanh")
                .logImageUrl(imageUrl)
                .build();
    }

    @Test
    void jsonPost_stillUsesLegacyMapping_andNeverTouchesStorage() throws Exception {
        when(careLogService.create(any(CareLogRequest.class))).thenReturn(sampleResponse(null));

        mockMvc.perform(post("/care-logs")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"performedAt\":\"2026-11-01\",\"healthNote\":\"La xanh\",\"careScheduleId\":3}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7));

        ArgumentCaptor<CareLogRequest> captor = ArgumentCaptor.forClass(CareLogRequest.class);
        verify(careLogService).create(captor.capture());
        assertEquals(3, captor.getValue().getCareScheduleId());
        assertEquals(LocalDate.of(2026, 11, 1), captor.getValue().getPerformedAt());
        verify(storageService, never()).uploadImage(any());
    }

    @Test
    void multipartPost_withImage_storesImageAndSetsLogImageUrl() throws Exception {
        MockMultipartFile image = new MockMultipartFile("imageFile", "leaf.png", "image/png", new byte[]{1, 2, 3});
        when(storageService.uploadImage(any())).thenReturn("/uploads/ai/leaf.png");
        when(careLogService.create(any(CareLogRequest.class))).thenReturn(sampleResponse("/uploads/ai/leaf.png"));

        mockMvc.perform(multipart("/care-logs").file(image)
                        .param("careScheduleId", "3")
                        .param("performedAt", "2026-11-01")
                        .param("healthNote", "La xanh"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.logImageUrl").value("/uploads/ai/leaf.png"));

        ArgumentCaptor<CareLogRequest> captor = ArgumentCaptor.forClass(CareLogRequest.class);
        verify(careLogService).create(captor.capture());
        assertEquals("/uploads/ai/leaf.png", captor.getValue().getLogImageUrl());
        assertEquals(3, captor.getValue().getCareScheduleId());
        assertEquals(LocalDate.of(2026, 11, 1), captor.getValue().getPerformedAt());
        assertEquals("La xanh", captor.getValue().getHealthNote());
    }

    @Test
    void multipartPost_withoutImage_skipsStorage() throws Exception {
        when(careLogService.create(any(CareLogRequest.class))).thenReturn(sampleResponse(null));

        mockMvc.perform(multipart("/care-logs")
                        .param("careScheduleId", "3")
                        .param("healthNote", "Khong anh"))
                .andExpect(status().isOk());

        ArgumentCaptor<CareLogRequest> captor = ArgumentCaptor.forClass(CareLogRequest.class);
        verify(careLogService).create(captor.capture());
        assertNull(captor.getValue().getLogImageUrl());
        verify(storageService, never()).uploadImage(any());
    }

    @Test
    void multipartPost_invalidImageType_returns400_andDoesNotUpload() throws Exception {
        MockMultipartFile notImage = new MockMultipartFile("imageFile", "a.txt", "text/plain", new byte[]{1});

        mockMvc.perform(multipart("/care-logs").file(notImage).param("careScheduleId", "3"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("IMAGE_INVALID_FORMAT"));

        verify(storageService, never()).uploadImage(any());
        verify(careLogService, never()).create(any());
    }

    @Test
    void multipartPost_imageTooLarge_returns400_andDoesNotUpload() throws Exception {
        byte[] tooBig = new byte[10 * 1024 * 1024 + 1];
        MockMultipartFile big = new MockMultipartFile("imageFile", "big.jpg", "image/jpeg", tooBig);

        mockMvc.perform(multipart("/care-logs").file(big).param("careScheduleId", "3"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("IMAGE_TOO_LARGE"));

        verify(storageService, never()).uploadImage(any());
    }

    @Test
    void multipartPost_unknownSchedule_returns404_beforeUploading() throws Exception {
        MockMultipartFile image = new MockMultipartFile("imageFile", "leaf.jpg", "image/jpeg", new byte[]{1});
        doThrow(new BusinessException(ErrorCode.CARE_SCHEDULE_NOT_FOUND))
                .when(careScheduleService).getById(eq(99));

        mockMvc.perform(multipart("/care-logs").file(image).param("careScheduleId", "99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CARE_SCHEDULE_NOT_FOUND"));

        verify(storageService, never()).uploadImage(any());
        verify(careLogService, never()).create(any());
    }
}
