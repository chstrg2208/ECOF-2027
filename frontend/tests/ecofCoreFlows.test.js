import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePnlFallback } from '../src/services/ecofApi.js';
import {
  applyApprovedEquityEffects,
  buildNewStoreAndCapTable,
  closeStoreShiftSlot,
} from '../src/context/ecofWorkspaceActions.js';

const M1_BASE = {
  cupsPerDay: 100,
  pricePerCupVnd: 22000,
  operatingDays: 26,
  cogsRate: 0.35,
  laborCostVnd: 12000000,
  fixedOperatingCostVnd: 9000000,
  systemFeeRate: 0.05,
  taxRate: 0.2,
  reserveRate: 0.3,
  holdingPct: 60,
  managingPartnerPct: 20,
  employeePoolPct: 15,
  unallocatedPoolPct: 5,
};

function sumVested(accounts) {
  return Number(accounts.reduce((acc, row) => acc + Number(row.vestedPercentage || 0), 0).toFixed(4));
}

test('M1 baseline 100 cups/day computes break-even 62 and 30/70 waterfall', () => {
  const res = calculatePnlFallback(M1_BASE);
  assert.equal(res.revenueVnd, 57200000);
  assert.equal(res.breakEvenCupsPerDay, 62);
  assert.equal(res.profitable, true);
  assert.equal(res.retainedReserveVnd + res.distributableProfitVnd, res.netProfitAfterTaxVnd);
  const sumPayouts =
    res.holdingPayoutVnd + res.managingPartnerPayoutVnd + res.employeePoolPayoutVnd + res.unallocatedPoolPayoutVnd;
  assert.equal(sumPayouts, res.distributableProfitVnd);
});

test('Store loss below 62 cups/day protects 100% base salary and pays 0 dividend', () => {
  const res = calculatePnlFallback({ ...M1_BASE, cupsPerDay: 45 });
  assert.equal(res.profitable, false);
  assert.equal(res.salaryProtected, true);
  assert.equal(res.laborCostVnd, 12000000);
  assert.equal(res.distributableProfitVnd, 0);
  assert.equal(res.retainedReserveVnd, 0);
});

test('buildNewStoreAndCapTable creates 100% Cap-Table for CO_OWNED_ENTITY and PILOT', () => {
  const coOwned = buildNewStoreAndCapTable({
    code: 'M1-HCM-013',
    name: 'Xe Moi 13',
    district: 'Quan 1',
    storeFormat: 'M1_CART',
    legalStage: 'CO_OWNED_ENTITY',
    managerName: 'Nam',
  });
  assert.equal(sumVested(coOwned.accounts), 100);
  assert.equal(coOwned.accounts.length, 4);

  const pilot = buildNewStoreAndCapTable({
    code: 'M2-HCM-014',
    name: 'Kiosk Pilot 14',
    district: 'Quan 10',
    storeFormat: 'M2_KIOSK',
    legalStage: 'PROFIT_SHARING_PILOT',
    managerName: 'Nam',
  });
  assert.equal(sumVested(pilot.accounts), 100);
  assert.equal(pilot.accounts.length, 3);
});

test('PROFIT_REINVESTMENT with Matching preserves 100% vested and records 2 ledger entries', () => {
  const { store, accounts } = buildNewStoreAndCapTable({
    code: 'M1-HCM-099',
    name: 'Test Store',
    district: 'Q1',
    storeFormat: 'M1_CART',
    legalStage: 'CO_OWNED_ENTITY',
    managerName: 'Nam',
  });
  const prevState = { stores: [store], capTables: { 'M1-HCM-099': accounts }, ledgerEntries: [] };
  const next = applyApprovedEquityEffects(prevState, {
    storeCode: 'M1-HCM-099',
    requestType: 'EQUITY_GRANT',
    makerName: 'Minh',
    evidenceRef: 'PAYOS-QR-123',
    payload: {
      mechanism: 'PROFIT_REINVESTMENT',
      targetUserKey: 'BARISTA_PARTNER',
      pctDelta: 2,
      cashVnd: 1200000,
      matchingPctDelta: 0.5,
      matchingCashVnd: 300000,
    },
  });
  assert.equal(sumVested(next.nextCapTables['M1-HCM-099']), 100);
  assert.equal(next.nextLedger.length, 2);
});

test('VESTING_UNLOCK and LEAVER_BUYBACK maintain 100% Cap-Table balance', () => {
  const { store, accounts } = buildNewStoreAndCapTable({
    code: 'M1-HCM-088',
    name: 'Vest Store',
    district: 'Q3',
    storeFormat: 'M1_CART',
    legalStage: 'CO_OWNED_ENTITY',
    managerName: 'Nam',
  });
  accounts[2].unvestedPercentage = 2;
  const prevState = { stores: [store], capTables: { 'M1-HCM-088': accounts }, ledgerEntries: [] };

  const unlocked = applyApprovedEquityEffects(prevState, {
    storeCode: 'M1-HCM-088',
    requestType: 'VESTING_UNLOCK',
    makerName: 'Minh',
    evidenceRef: 'VEST-01',
    payload: { targetUserKey: 'BARISTA_PARTNER', pctDelta: 1 },
  });
  assert.equal(sumVested(unlocked.nextCapTables['M1-HCM-088']), 100);

  const boughtBack = applyApprovedEquityEffects(
    { stores: unlocked.nextStores, capTables: unlocked.nextCapTables, ledgerEntries: unlocked.nextLedger },
    {
      storeCode: 'M1-HCM-088',
      requestType: 'LEAVER_BUYBACK',
      makerName: 'Minh',
      evidenceRef: 'BUYBACK-01',
      payload: { targetUserKey: 'BARISTA_PARTNER', cashVnd: 9600000 },
    },
  );
  assert.equal(sumVested(boughtBack.nextCapTables['M1-HCM-088']), 100);
});

test('LEGAL_STAGE_UPGRADE transitions PILOT to CO_OWNED_ENTITY with 60/20/15/5 Cap-Table', () => {
  const { store, accounts } = buildNewStoreAndCapTable({
    code: 'M2-HCM-002',
    name: 'Kiosk BK',
    district: 'Q10',
    storeFormat: 'M2_KIOSK',
    legalStage: 'PROFIT_SHARING_PILOT',
    managerName: 'Nam',
  });
  const next = applyApprovedEquityEffects(
    { stores: [store], capTables: { 'M2-HCM-002': accounts }, ledgerEntries: [] },
    { storeCode: 'M2-HCM-002', requestType: 'LEGAL_STAGE_UPGRADE', makerName: 'Nam', evidenceRef: 'LEG-01' },
  );
  assert.equal(next.nextStores[0].legalStage, 'CO_OWNED_ENTITY');
  assert.equal(next.nextCapTables['M2-HCM-002'].length, 4);
  assert.equal(sumVested(next.nextCapTables['M2-HCM-002']), 100);
});

test('closeStoreShiftSlot closes AFTERNOON shift, advances to EVENING, and rejects empty shifts', () => {
  const { store } = buildNewStoreAndCapTable({
    code: 'M1-HCM-099',
    name: 'Xe Test 3 Ca',
    district: 'Q1',
    storeFormat: 'M1_CART',
    legalStage: 'CO_OWNED_ENTITY',
    managerName: 'Nam',
  });
  store.shiftsToday.AFTERNOON = {
    ...store.shiftsToday.AFTERNOON,
    status: 'OPEN',
    cups: 40,
    revenueVnd: 880000,
    cogsVnd: 308000,
  };
  store.activeShiftKey = 'AFTERNOON';
  store.openShiftCups = 40;
  store.openShiftRevenueVnd = 880000;

  const initialAccCups = store.accumulatedCups;
  const closed = closeStoreShiftSlot(
    { stores: [store], shiftLogs: [], auditLogs: [] },
    'M1-HCM-099',
    'AFTERNOON',
    'Trần Nhật Minh',
  );
  assert.equal(closed.ok, true);
  assert.equal(closed.nextState.stores[0].shiftsToday.AFTERNOON.status, 'CLOSED');
  assert.equal(closed.nextState.stores[0].shiftsToday.EVENING.status, 'OPEN');
  assert.equal(closed.nextState.stores[0].activeShiftKey, 'EVENING');
  assert.equal(closed.nextState.stores[0].accumulatedCups, initialAccCups + 40);
  assert.equal(closed.nextState.shiftLogs.length, 1);
  assert.equal(closed.nextState.shiftLogs[0].shiftSlot, 'AFTERNOON');

  const emptyEvening = closeStoreShiftSlot(closed.nextState, 'M1-HCM-099', 'EVENING', 'Trần Nhật Minh');
  assert.equal(emptyEvening.ok, false);
});
