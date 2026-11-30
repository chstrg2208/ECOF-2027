package com.ecof.os.store.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Represents an ECOF operational store (M1 Mobile Cart, M2 Micro Kiosk, M3 Community Store).
 */
@Entity
@Table(name = "ecof_stores")
@Getter
@Setter
@NoArgsConstructor
public class EcofStoreEntity {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(name = "store_format", nullable = false)
    private String storeFormat;

    @Column(name = "legal_stage", nullable = false)
    private String legalStage;

    @Column(name = "invested_capital_vnd", nullable = false, precision = 18, scale = 0)
    private BigDecimal investedCapitalVnd;

    @Column(name = "current_valuation_vnd", nullable = false, precision = 18, scale = 0)
    private BigDecimal currentValuationVnd;

    @Column(name = "reserve_fund_balance_vnd", nullable = false, precision = 18, scale = 0)
    private BigDecimal reserveFundBalanceVnd;

    @Column(nullable = false)
    private String status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
