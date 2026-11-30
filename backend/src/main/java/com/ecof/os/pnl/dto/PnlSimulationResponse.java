package com.ecof.os.pnl.dto;

import java.math.BigDecimal;

/**
 * Full monthly P&L statement, break-even metrics, and 30/70 distribution breakdown.
 */
public record PnlSimulationResponse(
        BigDecimal revenueVnd,
        BigDecimal cogsVnd,
        BigDecimal laborCostVnd,
        BigDecimal fixedOperatingCostVnd,
        BigDecimal systemFeeVnd,
        BigDecimal profitBeforeTaxVnd,
        BigDecimal taxVnd,
        BigDecimal netProfitAfterTaxVnd,
        BigDecimal retainedReserveVnd,
        BigDecimal distributableProfitVnd,
        BigDecimal holdingPayoutVnd,
        BigDecimal managingPartnerPayoutVnd,
        BigDecimal employeePoolPayoutVnd,
        BigDecimal unallocatedPoolPayoutVnd,
        long breakEvenCupsPerDay,
        boolean profitable,
        boolean salaryProtected,
        String policyMessage
) {}
