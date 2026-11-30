package com.ecof.os.pnl.service;

import com.ecof.os.common.exception.BusinessRuleException;
import com.ecof.os.pnl.dto.PnlSimulationRequest;
import com.ecof.os.pnl.dto.PnlSimulationResponse;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Exact BigDecimal P&L waterfall engine enforcing ECOF Section 8 & Section 13 invariants.
 */
@Service
public class PnlWaterfallCalculator {

    private static final BigDecimal HUNDRED = new BigDecimal("100");

    public PnlSimulationResponse simulate(PnlSimulationRequest req) {
        validateOwnershipSum(req);

        BigDecimal revenue = req.pricePerCupVnd()
                .multiply(BigDecimal.valueOf(req.cupsPerDay()))
                .multiply(BigDecimal.valueOf(req.operatingDays()))
                .setScale(0, RoundingMode.HALF_UP);

        BigDecimal cogs = revenue.multiply(req.cogsRate()).setScale(0, RoundingMode.HALF_UP);
        BigDecimal systemFee = revenue.multiply(req.systemFeeRate()).setScale(0, RoundingMode.HALF_UP);
        BigDecimal labor = req.laborCostVnd().setScale(0, RoundingMode.HALF_UP);
        BigDecimal fixedOp = req.fixedOperatingCostVnd().setScale(0, RoundingMode.HALF_UP);

        BigDecimal profitBeforeTax = revenue
                .subtract(cogs)
                .subtract(labor)
                .subtract(fixedOp)
                .subtract(systemFee);

        long breakEvenCups = computeBreakEvenCupsPerDay(req, labor, fixedOp);

        // Invariant Section 1 & 13: On store loss, zero profit distribution and zero salary deduction.
        if (profitBeforeTax.compareTo(BigDecimal.ZERO) <= 0) {
            return new PnlSimulationResponse(
                    revenue, cogs, labor, fixedOp, systemFee,
                    profitBeforeTax,
                    BigDecimal.ZERO,
                    profitBeforeTax,
                    BigDecimal.ZERO,
                    BigDecimal.ZERO,
                    BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO,
                    breakEvenCups,
                    false,
                    true,
                    "Cửa hàng chưa có lãi: Không phân phối lợi nhuận (0đ) và giữ nguyên 100% lương nhân sự."
            );
        }

        BigDecimal tax = profitBeforeTax.multiply(req.taxRate()).setScale(0, RoundingMode.HALF_UP);
        BigDecimal netProfitAfterTax = profitBeforeTax.subtract(tax);
        BigDecimal retainedReserve = netProfitAfterTax.multiply(req.reserveRate()).setScale(0, RoundingMode.HALF_UP);
        BigDecimal distributable = netProfitAfterTax.subtract(retainedReserve);

        BigDecimal mpPayout = allocate(distributable, req.managingPartnerPct());
        BigDecimal empPayout = allocate(distributable, req.employeePoolPct());
        BigDecimal poolPayout = allocate(distributable, req.unallocatedPoolPct());
        // Reconcile rounding remainder to Holding so total payouts == distributable strictly.
        BigDecimal holdingPayout = distributable.subtract(mpPayout).subtract(empPayout).subtract(poolPayout);

        return new PnlSimulationResponse(
                revenue, cogs, labor, fixedOp, systemFee,
                profitBeforeTax, tax, netProfitAfterTax,
                retainedReserve, distributable,
                holdingPayout, mpPayout, empPayout, poolPayout,
                breakEvenCups,
                true,
                true,
                "Cửa hàng có lãi: Trích quỹ dự phòng 30% và phân phối 70% lợi nhuận sau khi đã trả đủ lương."
        );
    }

    private BigDecimal allocate(BigDecimal pool, BigDecimal pct) {
        return pool.multiply(pct).divide(HUNDRED, 0, RoundingMode.HALF_UP);
    }

    private long computeBreakEvenCupsPerDay(PnlSimulationRequest req, BigDecimal labor, BigDecimal fixedOp) {
        BigDecimal variableRatio = req.cogsRate().add(req.systemFeeRate());
        BigDecimal contributionMarginRatio = BigDecimal.ONE.subtract(variableRatio);
        if (contributionMarginRatio.compareTo(BigDecimal.ZERO) <= 0) {
            return Long.MAX_VALUE;
        }
        BigDecimal unitContribution = req.pricePerCupVnd().multiply(contributionMarginRatio);
        BigDecimal dailyFixed = labor.add(fixedOp)
                .divide(BigDecimal.valueOf(req.operatingDays()), 6, RoundingMode.HALF_UP);
        return dailyFixed.divide(unitContribution, 0, RoundingMode.CEILING).longValue();
    }

    private void validateOwnershipSum(PnlSimulationRequest req) {
        BigDecimal total = req.holdingPct()
                .add(req.managingPartnerPct())
                .add(req.employeePoolPct())
                .add(req.unallocatedPoolPct());
        if (total.compareTo(HUNDRED) != 0) {
            throw new BusinessRuleException("Tổng tỷ lệ sở hữu phải bằng chính xác 100%, hiện tại là: " + total + "%");
        }
    }
}
