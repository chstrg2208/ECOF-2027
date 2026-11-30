package com.ecof.os.common.api;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Simple liveness check endpoint for local dev and CI verification.
 */
@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    @GetMapping
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of(
                "service", "ecof-os-api",
                "status", "UP",
                "motto", "WORK TOGETHER - OWN TOGETHER - GROW TOGETHER"
        ));
    }
}
