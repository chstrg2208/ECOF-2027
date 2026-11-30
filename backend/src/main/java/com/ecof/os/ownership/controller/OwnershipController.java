package com.ecof.os.ownership.controller;

import com.ecof.os.common.api.ApiResponse;
import com.ecof.os.ownership.dto.CapTableSummaryResponse;
import com.ecof.os.ownership.service.CapTableService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

/**
 * Cap-table and employee ownership endpoints (BE 2 domain reference).
 */
@RestController
@RequestMapping("/api/v1/stores")
@RequiredArgsConstructor
public class OwnershipController {

    private final CapTableService capTableService;

    @GetMapping("/{storeId}/cap-table")
    public ApiResponse<CapTableSummaryResponse> getStoreCapTable(@PathVariable UUID storeId) {
        return ApiResponse.ok(capTableService.getStoreCapTable(storeId));
    }
}
