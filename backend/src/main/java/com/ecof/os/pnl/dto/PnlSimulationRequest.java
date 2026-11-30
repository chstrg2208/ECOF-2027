package com.ecof.os.pnl.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * Input parameters for simulating ECOF Store Unit Economics & Profit Waterfall (Section 8).
 */
public record PnlSimulationRequest(
        @NotNull @Min(1) @Max(5000) Integer cupsPerDay,
        @NotNull @DecimalMin("1000") BigDecimal pricePerCupVnd,
        @NotNull @Min(1) @Max(31) Integer operatingDays,
        @NotNull @DecimalMin("0.00") @DecimalMax("0.90") BigDecimal cogsRate,
        @NotNull @DecimalMin("0") BigDecimal laborCostVnd,
        @NotNull @DecimalMin("0") BigDecimal fixedOperatingCostVnd,
        @NotNull @DecimalMin("0.00") @DecimalMax("0.30") BigDecimal systemFeeRate,
        @NotNull @DecimalMin("0.00") @DecimalMax("0.50") BigDecimal taxRate,
        @NotNull @DecimalMin("0.00") @DecimalMax("0.90") BigDecimal reserveRate,
        @NotNull @DecimalMin("0") @DecimalMax("100") BigDecimal holdingPct,
        @NotNull @DecimalMin("0") @DecimalMax("100") BigDecimal managingPartnerPct,
        @NotNull @DecimalMin("0") @DecimalMax("100") BigDecimal employeePoolPct,
        @NotNull @DecimalMin("0") @DecimalMax("100") BigDecimal unallocatedPoolPct
) {
    public static PnlSimulationRequest defaultM1Benchmark() {
        return new PnlSimulationRequest(
                100,
                new BigDecimal("22000"),
                26,
                new BigDecimal("0.35"),
                new BigDecimal("12000000"),
                new BigDecimal("9000000"),
                new BigDecimal("0.05"),
                new BigDecimal("0.20"),
                new BigDecimal("0.30"),
                new BigDecimal("60.0000"),
                new BigDecimal("20.0000"),
                new BigDecimal("15.0000"),
                new BigDecimal("5.0000")
        );
    }
}
