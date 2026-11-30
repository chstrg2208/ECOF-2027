package com.ecof.os.pnl;

import com.ecof.os.common.exception.BusinessRuleException;
import com.ecof.os.pnl.dto.PnlSimulationRequest;
import com.ecof.os.pnl.dto.PnlSimulationResponse;
import com.ecof.os.pnl.service.PnlWaterfallCalculator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PnlWaterfallCalculatorTest {

    private final PnlWaterfallCalculator calculator = new PnlWaterfallCalculator();

    @Test
    void shouldMatchSection8M1BenchmarkAndConserveEveryVnd() {
        PnlSimulationResponse res = calculator.simulate(PnlSimulationRequest.defaultM1Benchmark());

        assertThat(res.revenueVnd()).isEqualByComparingTo("57200000");
        assertThat(res.cogsVnd()).isEqualByComparingTo("20020000");
        assertThat(res.systemFeeVnd()).isEqualByComparingTo("2860000");
        assertThat(res.profitBeforeTaxVnd()).isEqualByComparingTo("13320000");
        assertThat(res.taxVnd()).isEqualByComparingTo("2664000");
        assertThat(res.netProfitAfterTaxVnd()).isEqualByComparingTo("10656000");
        assertThat(res.retainedReserveVnd()).isEqualByComparingTo("3196800");
        assertThat(res.distributableProfitVnd()).isEqualByComparingTo("7459200");
        assertThat(res.breakEvenCupsPerDay()).isEqualTo(62L);
        assertThat(res.profitable()).isTrue();
        assertThat(res.salaryProtected()).isTrue();

        BigDecimal totalDistributed = res.holdingPayoutVnd()
                .add(res.managingPartnerPayoutVnd())
                .add(res.employeePoolPayoutVnd())
                .add(res.unallocatedPoolPayoutVnd());
        assertThat(totalDistributed).isEqualByComparingTo(res.distributableProfitVnd());
    }

    @Test
    void shouldProtectLaborSalaryAndPayZeroProfitWhenStoreMakesLoss() {
        PnlSimulationRequest lossReq = new PnlSimulationRequest(
                40,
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

        PnlSimulationResponse res = calculator.simulate(lossReq);

        assertThat(res.profitable()).isFalse();
        assertThat(res.salaryProtected()).isTrue();
        assertThat(res.laborCostVnd()).isEqualByComparingTo("12000000");
        assertThat(res.distributableProfitVnd()).isEqualByComparingTo("0");
        assertThat(res.holdingPayoutVnd()).isEqualByComparingTo("0");
        assertThat(res.employeePoolPayoutVnd()).isEqualByComparingTo("0");
    }

    @Test
    void shouldRejectInvalidCapTablePercentagesNotSummingTo100() {
        PnlSimulationRequest badReq = new PnlSimulationRequest(
                100, new BigDecimal("22000"), 26, new BigDecimal("0.35"),
                new BigDecimal("12000000"), new BigDecimal("9000000"),
                new BigDecimal("0.05"), new BigDecimal("0.20"), new BigDecimal("0.30"),
                new BigDecimal("50"), new BigDecimal("20"), new BigDecimal("15"), new BigDecimal("5")
        );

        assertThatThrownBy(() -> calculator.simulate(badReq))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("100%");
    }
}
