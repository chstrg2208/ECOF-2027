package com.ecof.os.ownership.entity;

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
 * Employee Ownership Account tracking vested/unvested shares and received profit distributions.
 */
@Entity
@Table(name = "ownership_accounts")
@Getter
@Setter
@NoArgsConstructor
public class OwnershipAccountEntity {

    @Id
    private UUID id;

    @Column(name = "store_id", nullable = false)
    private UUID storeId;

    @Column(name = "holder_type", nullable = false)
    private String holderType;

    @Column(name = "holder_label", nullable = false)
    private String holderLabel;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "vested_percentage", nullable = false, precision = 7, scale = 4)
    private BigDecimal vestedPercentage;

    @Column(name = "unvested_percentage", nullable = false, precision = 7, scale = 4)
    private BigDecimal unvestedPercentage;

    @Column(name = "total_profit_received_vnd", nullable = false, precision = 18, scale = 0)
    private BigDecimal totalProfitReceivedVnd;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
