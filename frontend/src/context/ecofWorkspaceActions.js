export function nowTimestamp() {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

export function buildAuditHash() {
  return `SHA256:${Math.random().toString(16).slice(2, 8)}...`;
}

export function buildNewStoreAndCapTable(input) {
  const formatDefaults = {
    M1_CART: { cap: 60000000, labor: 12000000, fixed: 9000000, avg: 78 },
    M2_KIOSK: { cap: 150000000, labor: 22000000, fixed: 18000000, avg: 118 },
    M3_STORE: { cap: 450000000, labor: 45000000, fixed: 52000000, avg: 155 },
  };
  const cfg = formatDefaults[input.storeFormat] || formatDefaults.M1_CART;
  const capital = Number(input.investedCapitalVnd) || cfg.cap;
  const code = input.code.trim().toUpperCase();
  const store = {
    id: `store-${Date.now()}`,
    code,
    name: input.name.trim(),
    district: input.district.trim(),
    managerName: input.managerName.trim() || 'Nguyễn Hoàng Nam',
    storeFormat: input.storeFormat,
    legalStage: input.legalStage,
    avgCupsPerDay: cfg.avg,
    investedCapitalVnd: capital,
    currentValuationVnd: capital,
    reserveFundBalanceVnd: 0,
    laborCostVnd: cfg.labor,
    fixedOperatingCostVnd: cfg.fixed,
    accumulatedRevenueVnd: cfg.avg * 22000 * 26,
    accumulatedCups: cfg.avg * 26,
    openShiftCups: 0,
    openShiftRevenueVnd: 0,
    openShiftCogsVnd: 0,
  };

  const accounts =
    input.legalStage === 'PROFIT_SHARING_PILOT'
      ? [
          { id: `cap-${code}-h`, holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 85, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
          { id: `cap-${code}-mp`, holderType: 'MANAGING_PARTNER', holderLabel: `${store.managerName} (Pilot Partner)`, userKey: 'STORE_MP', vestedPercentage: 10, unvestedPercentage: 5, totalProfitReceivedVnd: 0 },
          { id: `cap-${code}-pool`, holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
        ]
      : [
          { id: `cap-${code}-h`, holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 60, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
          { id: `cap-${code}-mp`, holderType: 'MANAGING_PARTNER', holderLabel: `${store.managerName} (Managing Partner)`, userKey: 'STORE_MP', vestedPercentage: 20, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
          { id: `cap-${code}-emp`, holderType: 'STORE_EMPLOYEE', holderLabel: 'Nhóm Barista Partner Cửa Hàng', userKey: 'BARISTA_PARTNER', vestedPercentage: 15, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
          { id: `cap-${code}-pool`, holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
        ];

  return { store, accounts };
}

export function applyApprovedEquityEffects(prev, target) {
  let nextCapTables = prev.capTables;
  let nextStores = prev.stores;
  let nextLedger = prev.ledgerEntries;
  const dateStr = nowTimestamp().slice(0, 10);

  if (target.requestType === 'PNL_CLOSING' && target.payload?.reserveAddVnd) {
    const accs = prev.capTables[target.storeCode] || [];
    const dist = target.payload.distributableVnd || 0;
    nextCapTables = {
      ...prev.capTables,
      [target.storeCode]: accs.map((a) => ({
        ...a,
        totalProfitReceivedVnd: a.totalProfitReceivedVnd + Math.round((dist * a.vestedPercentage) / 100),
      })),
    };
    nextStores = prev.stores.map((s) =>
      s.code === target.storeCode ? { ...s, reserveFundBalanceVnd: s.reserveFundBalanceVnd + target.payload.reserveAddVnd } : s,
    );
  } else if (target.requestType === 'VESTING_UNLOCK' && target.payload?.targetUserKey) {
    const accs = prev.capTables[target.storeCode] || [];
    const delta = Number(target.payload.pctDelta) || 1;
    const pool = accs.find((a) => a.holderType === 'UNALLOCATED_TALENT_POOL');
    const sourceType = (pool?.vestedPercentage || 0) >= delta ? 'UNALLOCATED_TALENT_POOL' : 'HOLDING_COMPANY';
    nextCapTables = {
      ...prev.capTables,
      [target.storeCode]: accs.map((a) => {
        if (a.userKey === target.payload.targetUserKey) {
          return {
            ...a,
            vestedPercentage: Number((a.vestedPercentage + delta).toFixed(4)),
            unvestedPercentage: Math.max(0, Number((a.unvestedPercentage - delta).toFixed(4))),
          };
        }
        if (a.holderType === sourceType) {
          return { ...a, vestedPercentage: Math.max(0, Number((a.vestedPercentage - delta).toFixed(4))) };
        }
        return a;
      }),
    };
    nextLedger = [
      { id: `led-${Date.now()}`, storeCode: target.storeCode, mechanism: 'VESTING_UNLOCK', actor: target.makerName, deltaVestedPct: delta, deltaUnvestedPct: -delta, cashVnd: 0, date: dateStr, evidenceRef: target.evidenceRef },
      ...prev.ledgerEntries,
    ];
  } else if (target.requestType === 'CAPITAL_CALL' && target.payload?.addedCapitalVnd) {
    const added = Number(target.payload.addedCapitalVnd) || 0;
    nextStores = prev.stores.map((s) =>
      s.code === target.storeCode
        ? { ...s, investedCapitalVnd: s.investedCapitalVnd + added, currentValuationVnd: s.currentValuationVnd + added }
        : s,
    );
    if (Array.isArray(target.payload.nextAccounts)) {
      nextCapTables = { ...prev.capTables, [target.storeCode]: target.payload.nextAccounts };
    }
    nextLedger = [
      { id: `led-${Date.now()}`, storeCode: target.storeCode, mechanism: 'CAPITAL_CALL', actor: target.makerName, deltaVestedPct: Number(target.payload.deltaPct || 0), deltaUnvestedPct: 0, cashVnd: added, date: dateStr, evidenceRef: target.evidenceRef },
      ...prev.ledgerEntries,
    ];
  } else if (target.requestType === 'LEAVER_BUYBACK' && target.payload?.targetUserKey) {
    const accs = prev.capTables[target.storeCode] || [];
    const found = accs.find((a) => a.userKey === target.payload.targetUserKey);
    const pct = found ? found.vestedPercentage : 0;
    nextCapTables = {
      ...prev.capTables,
      [target.storeCode]: accs.map((a) => {
        if (a.holderType === 'HOLDING_COMPANY') return { ...a, vestedPercentage: Number((a.vestedPercentage + pct).toFixed(4)) };
        if (a.userKey === target.payload.targetUserKey) return { ...a, vestedPercentage: 0, unvestedPercentage: 0 };
        return a;
      }),
    };
    nextLedger = [
      { id: `led-${Date.now()}`, storeCode: target.storeCode, mechanism: 'GOOD_LEAVER_BUYBACK', actor: found?.holderLabel || target.makerName, deltaVestedPct: -pct, deltaUnvestedPct: -(found?.unvestedPercentage || 0), cashVnd: target.payload.cashVnd || 0, date: dateStr, evidenceRef: target.evidenceRef },
      ...prev.ledgerEntries,
    ];
  } else if (target.requestType === 'LEGAL_STAGE_UPGRADE') {
    const store = prev.stores.find((s) => s.code === target.storeCode);
    nextStores = prev.stores.map((s) => (s.code === target.storeCode ? { ...s, legalStage: 'CO_OWNED_ENTITY' } : s));
    nextCapTables = {
      ...prev.capTables,
      [target.storeCode]: [
        { id: `cap-${target.storeCode}-h`, holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 60, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
        { id: `cap-${target.storeCode}-mp`, holderType: 'MANAGING_PARTNER', holderLabel: `${store?.managerName || 'Managing Partner'} (Managing Partner)`, userKey: 'STORE_MP', vestedPercentage: 20, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
        { id: `cap-${target.storeCode}-emp`, holderType: 'STORE_EMPLOYEE', holderLabel: 'Nhóm Barista Partner Cửa Hàng', userKey: 'BARISTA_PARTNER', vestedPercentage: 15, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
        { id: `cap-${target.storeCode}-pool`, holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
      ],
    };
    nextLedger = [
      { id: `led-${Date.now()}`, storeCode: target.storeCode, mechanism: 'LEGAL_ENTITY_CONVERSION', actor: target.makerName, deltaVestedPct: 0, deltaUnvestedPct: 0, cashVnd: 0, date: dateStr, evidenceRef: target.evidenceRef },
      ...prev.ledgerEntries,
    ];
  } else if (target.payload?.pctDelta && target.payload?.targetUserKey) {
    const accs = prev.capTables[target.storeCode] || [];
    const delta = Number(target.payload.pctDelta);
    const matchDelta = Number(target.payload.matchingPctDelta || 0);
    const totalShift = delta + matchDelta;
    nextCapTables = {
      ...prev.capTables,
      [target.storeCode]: accs.map((a) => {
        if (a.holderType === 'HOLDING_COMPANY') return { ...a, vestedPercentage: Math.max(0, Number((a.vestedPercentage - totalShift).toFixed(4))) };
        if (a.userKey === target.payload.targetUserKey) return { ...a, vestedPercentage: Number((a.vestedPercentage + totalShift).toFixed(4)) };
        return a;
      }),
    };
    const extraEntries = matchDelta > 0
      ? [{ id: `led-${Date.now()}-m`, storeCode: target.storeCode, mechanism: 'MATCHING_CONTRIBUTION', actor: target.makerName, deltaVestedPct: matchDelta, deltaUnvestedPct: 0, cashVnd: target.payload.matchingCashVnd || 0, date: dateStr, evidenceRef: `${target.evidenceRef}-MATCH` }]
      : [];
    nextLedger = [
      ...extraEntries,
      { id: `led-${Date.now()}`, storeCode: target.storeCode, mechanism: target.payload.mechanism || 'DIRECT_INVESTMENT', actor: target.makerName, deltaVestedPct: delta, deltaUnvestedPct: 0, cashVnd: target.payload.cashVnd || 0, date: dateStr, evidenceRef: target.evidenceRef },
      ...prev.ledgerEntries,
    ];
  }

  return { nextCapTables, nextStores, nextLedger };
}

export function downloadIndependentAuditBundle(storeCode, state) {
  const store = state.stores.find((s) => s.code === storeCode) || state.stores[0];
  const capTable = state.capTables[store?.code] || [];
  const bundle = {
    exportedAt: new Date().toISOString(),
    purpose: 'INDEPENDENT_DISPUTE_OR_CLOSURE_AUDIT_MUC_13',
    legalDisclaimer: 'Employee Ownership Account là sổ theo dõi nội bộ; gói đối soát này phục vụ kiểm tra độc lập khi đóng cửa hoặc giải quyết tranh chấp.',
    store,
    capTable,
    capTableTotalVestedPct: Number(capTable.reduce((sum, a) => sum + a.vestedPercentage, 0).toFixed(4)),
    ledgerEntries: state.ledgerEntries.filter((l) => l.storeCode === store?.code),
    approvals: state.approvals.filter((a) => a.storeCode === store?.code),
    auditLogs: state.auditLogs,
  };
  try {
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecof-independent-audit-${store?.code || 'CHAIN'}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  } catch {
    // Ignore restricted download environments in headless runners.
  }
  return bundle;
}
