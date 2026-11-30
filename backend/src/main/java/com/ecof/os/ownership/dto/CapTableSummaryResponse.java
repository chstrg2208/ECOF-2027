package com.ecof.os.ownership.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Cap-table snapshot for an ECOF store including Section 6 legal disclaimer.
 */
public record CapTableSummaryResponse(
        UUID storeId,
        String storeCode,
        String storeName,
        String legalStage,
        BigDecimal currentValuationVnd,
        BigDecimal totalVestedPercentage,
        BigDecimal totalUnvestedPercentage,
        List<AccountSlice> accounts,
        String legalDisclaimer
) {
    public record AccountSlice(
            UUID id,
            String holderType,
            String holderLabel,
            UUID userId,
            BigDecimal vestedPercentage,
            BigDecimal unvestedPercentage,
            BigDecimal estimatedValueVnd,
            BigDecimal totalProfitReceivedVnd
    ) {}
}
