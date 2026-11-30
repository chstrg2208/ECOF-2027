package com.ecof.os.pnl.controller;

import com.ecof.os.common.api.ApiResponse;
import com.ecof.os.pnl.dto.PnlSimulationRequest;
import com.ecof.os.pnl.dto.PnlSimulationResponse;
import com.ecof.os.pnl.service.PnlWaterfallCalculator;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Interactive Unit Economics & Monthly Profit Waterfall API (BE 2 domain reference).
 */
@RestController
@RequestMapping("/api/v1/pnl")
@RequiredArgsConstructor
public class PnlController {

    private final PnlWaterfallCalculator pnlWaterfallCalculator;

    @GetMapping("/default-m1-benchmark")
    public ApiResponse<PnlSimulationResponse> defaultBenchmark() {
        return ApiResponse.ok(pnlWaterfallCalculator.simulate(PnlSimulationRequest.defaultM1Benchmark()));
    }

    @PostMapping("/simulate")
    public ApiResponse<PnlSimulationResponse> simulate(@Valid @RequestBody PnlSimulationRequest request) {
        return ApiResponse.ok(pnlWaterfallCalculator.simulate(request));
    }
}
