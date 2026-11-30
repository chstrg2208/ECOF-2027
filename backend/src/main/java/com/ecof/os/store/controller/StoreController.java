package com.ecof.os.store.controller;

import com.ecof.os.common.api.ApiResponse;
import com.ecof.os.common.exception.ResourceNotFoundException;
import com.ecof.os.store.entity.EcofStoreEntity;
import com.ecof.os.store.repository.EcofStoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Store directory endpoints (BE 1 domain reference).
 */
@RestController
@RequestMapping("/api/v1/stores")
@RequiredArgsConstructor
public class StoreController {

    private final EcofStoreRepository storeRepository;

    @GetMapping
    public ApiResponse<List<EcofStoreEntity>> listStores() {
        return ApiResponse.ok(storeRepository.findAll());
    }

    @GetMapping("/{storeId}")
    public ApiResponse<EcofStoreEntity> getStore(@PathVariable UUID storeId) {
        EcofStoreEntity store = storeRepository.findById(storeId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cửa hàng với ID: " + storeId));
        return ApiResponse.ok(store);
    }
}
