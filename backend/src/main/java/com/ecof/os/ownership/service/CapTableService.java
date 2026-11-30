package com.ecof.os.ownership.service;

import com.ecof.os.common.exception.BusinessRuleException;
import com.ecof.os.common.exception.ResourceNotFoundException;
import com.ecof.os.ownership.dto.CapTableSummaryResponse;
import com.ecof.os.ownership.entity.OwnershipAccountEntity;
import com.ecof.os.ownership.repository.OwnershipAccountRepository;
import com.ecof.os.store.entity.EcofStoreEntity;
import com.ecof.os.store.repository.EcofStoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

/**
 * Enforces cap-table 100% conservation and calculates estimated equity valuation (BE 2 domain reference).
 */
@Service
@RequiredArgsConstructor
public class CapTableService {

    private static final BigDecimal HUNDRED = new BigDecimal("100.0000");

    private final EcofStoreRepository storeRepository;
    private final OwnershipAccountRepository ownershipAccountRepository;

    @Transactional(readOnly = true)
    public CapTableSummaryResponse getStoreCapTable(UUID storeId) {
        EcofStoreEntity store = storeRepository.findById(storeId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy cửa hàng: " + storeId));

        List<OwnershipAccountEntity> rows = ownershipAccountRepository.findByStoreIdOrderByVestedPercentageDesc(storeId);
        BigDecimal totalVested = rows.stream()
                .map(OwnershipAccountEntity::getVestedPercentage)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(4, RoundingMode.HALF_UP);

        if (totalVested.compareTo(HUNDRED) != 0) {
            throw new BusinessRuleException("Vi phạm bảo toàn vốn Cap-Table: Tổng tỷ lệ vested phải = 100%, hiện tại = " + totalVested);
        }

        BigDecimal totalUnvested = rows.stream()
                .map(OwnershipAccountEntity::getUnvestedPercentage)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(4, RoundingMode.HALF_UP);

        List<CapTableSummaryResponse.AccountSlice> slices = rows.stream()
                .map(acc -> new CapTableSummaryResponse.AccountSlice(
                        acc.getId(),
                        acc.getHolderType(),
                        acc.getHolderLabel(),
                        acc.getUserId(),
                        acc.getVestedPercentage(),
                        acc.getUnvestedPercentage(),
                        store.getCurrentValuationVnd()
                                .multiply(acc.getVestedPercentage())
                                .divide(new BigDecimal("100"), 0, RoundingMode.HALF_UP),
                        acc.getTotalProfitReceivedVnd()
                ))
                .toList();

        return new CapTableSummaryResponse(
                store.getId(),
                store.getCode(),
                store.getName(),
                store.getLegalStage(),
                store.getCurrentValuationVnd(),
                totalVested,
                totalUnvested,
                slices,
                "Employee Ownership Account là sổ theo dõi nội bộ; dữ liệu trên hệ thống không thay thế hồ sơ pháp lý chứng minh quyền sở hữu."
        );
    }
}
