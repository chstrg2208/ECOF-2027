export const INITIAL_STORES = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    code: 'M1-HCM-001',
    name: 'Xe Cà Phê ECOF Nguyễn Huệ',
    storeFormat: 'M1_CART',
    legalStage: 'CO_OWNED_ENTITY',
    investedCapitalVnd: 60000000,
    currentValuationVnd: 60000000,
    reserveFundBalanceVnd: 6400000,
    laborCostVnd: 12000000,
    fixedOperatingCostVnd: 9000000,
    accumulatedRevenueVnd: 52800000,
    accumulatedCups: 2400,
    openShiftCups: 42,
    openShiftRevenueVnd: 924000,
    openShiftCogsVnd: 323400,
  },
  {
    id: '22222222-2222-2222-2222-222222222202',
    code: 'M2-HCM-002',
    name: 'Kiosk ECOF Bách Khoa',
    storeFormat: 'M2_KIOSK',
    legalStage: 'PROFIT_SHARING_PILOT',
    investedCapitalVnd: 150000000,
    currentValuationVnd: 150000000,
    reserveFundBalanceVnd: 12500000,
    laborCostVnd: 22000000,
    fixedOperatingCostVnd: 18000000,
    accumulatedRevenueVnd: 84000000,
    accumulatedCups: 3500,
    openShiftCups: 35,
    openShiftRevenueVnd: 840000,
    openShiftCogsVnd: 294000,
  },
  {
    id: '22222222-2222-2222-2222-222222222203',
    code: 'M3-HCM-003',
    name: 'Cửa Hàng Cộng Đồng ECOF Thảo Điền',
    storeFormat: 'M3_STORE',
    legalStage: 'CO_OWNED_ENTITY',
    investedCapitalVnd: 450000000,
    currentValuationVnd: 480000000,
    reserveFundBalanceVnd: 38000000,
    laborCostVnd: 45000000,
    fixedOperatingCostVnd: 52000000,
    accumulatedRevenueVnd: 192000000,
    accumulatedCups: 6800,
    openShiftCups: 64,
    openShiftRevenueVnd: 1728000,
    openShiftCogsVnd: 604800,
  },
];

export const MENU_ITEMS = [
  { id: 'black-ice', name: 'Cà phê Đen Đá', priceVnd: 20000, costVnd: 7000, bom: { beans: 18, milk: 0, cups: 1, syrup: 0 } },
  { id: 'milk-coffee', name: 'Cà phê Sữa Đá Chuẩn M1', priceVnd: 22000, costVnd: 7700, bom: { beans: 18, milk: 35, cups: 1, syrup: 0 } },
  { id: 'bac-xiu', name: 'Bạc Xỉu Signature', priceVnd: 25000, costVnd: 8750, bom: { beans: 15, milk: 50, cups: 1, syrup: 0 } },
  { id: 'cold-brew', name: 'Cold Brew Cam Sả', priceVnd: 28000, costVnd: 9800, bom: { beans: 20, milk: 0, cups: 1, syrup: 20 } },
  { id: 'peach-tea', name: 'Trà Đào Cam Sả', priceVnd: 25000, costVnd: 8750, bom: { beans: 0, milk: 0, cups: 1, syrup: 30 } },
];

export const INITIAL_INVENTORY = [
  { id: 'beans', name: 'Hạt Robusta/Arabica Cầu Đất', unit: 'gram', stockQty: 4800, minAlertQty: 1500, packSize: 1000, packPriceVnd: 240000, catalogVersion: 'v2026.11-PUBLIC' },
  { id: 'milk', name: 'Sữa đặc & Sữa tươi thanh trùng', unit: 'ml', stockQty: 9500, minAlertQty: 3000, packSize: 1000, packPriceVnd: 42000, catalogVersion: 'v2026.11-PUBLIC' },
  { id: 'cups', name: 'Ly nhựa ECOF + Nắp + Ống hút', unit: 'bộ', stockQty: 260, minAlertQty: 100, packSize: 100, packPriceVnd: 115000, catalogVersion: 'v2026.11-PUBLIC' },
  { id: 'syrup', name: 'Syrup Đào & Cam Sả', unit: 'ml', stockQty: 3200, minAlertQty: 1000, packSize: 1000, packPriceVnd: 165000, catalogVersion: 'v2026.11-PUBLIC' },
];

export const INITIAL_CAP_TABLES = {
  'M1-HCM-001': [
    { id: 'cap-m1-holding', holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 60, unvestedPercentage: 0, totalProfitReceivedVnd: 8960000 },
    { id: 'cap-m1-mp', holderType: 'MANAGING_PARTNER', holderLabel: 'Nguyễn Hoàng Nam (Managing Partner)', userKey: 'STORE_MP', vestedPercentage: 20, unvestedPercentage: 0, totalProfitReceivedVnd: 2984000 },
    { id: 'cap-m1-emp', holderType: 'STORE_EMPLOYEE', holderLabel: 'Trần Nhật Minh (Barista Partner)', userKey: 'BARISTA_PARTNER', vestedPercentage: 15, unvestedPercentage: 2, totalProfitReceivedVnd: 2238000 },
    { id: 'cap-m1-pool', holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 746000 },
  ],
  'M2-HCM-002': [
    { id: 'cap-m2-holding', holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 85, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
    { id: 'cap-m2-mp', holderType: 'MANAGING_PARTNER', holderLabel: 'Nguyễn Hoàng Nam (Pilot Profit-Share)', userKey: 'STORE_MP', vestedPercentage: 10, unvestedPercentage: 5, totalProfitReceivedVnd: 0 },
    { id: 'cap-m2-pool', holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 0 },
  ],
  'M3-HCM-003': [
    { id: 'cap-m3-holding', holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 68, unvestedPercentage: 0, totalProfitReceivedVnd: 28000000 },
    { id: 'cap-m3-mp', holderType: 'MANAGING_PARTNER', holderLabel: 'Nguyễn Hoàng Nam (Managing Partner)', userKey: 'STORE_MP', vestedPercentage: 18, unvestedPercentage: 2, totalProfitReceivedVnd: 7400000 },
    { id: 'cap-m3-emp', holderType: 'STORE_EMPLOYEE', holderLabel: 'Trần Nhật Minh (Barista Partner)', userKey: 'BARISTA_PARTNER', vestedPercentage: 9, unvestedPercentage: 3, totalProfitReceivedVnd: 3700000 },
    { id: 'cap-m3-pool', holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 2050000 },
  ],
};

export const INITIAL_LEDGER_ENTRIES = [
  { id: 'led-01', storeCode: 'M1-HCM-001', mechanism: 'DIRECT_INVESTMENT', actor: 'Trần Nhật Minh', deltaVestedPct: 5, deltaUnvestedPct: 0, cashVnd: 3000000, date: '2026-10-05', evidenceRef: 'QR-PAYOS-8821' },
  { id: 'led-02', storeCode: 'M1-HCM-001', mechanism: 'SWEAT_EQUITY', actor: 'Trần Nhật Minh', deltaVestedPct: 0, deltaUnvestedPct: 4, cashVnd: 0, date: '2026-10-20', evidenceRef: 'KPI-Q3-EXCELLENT' },
  { id: 'led-03', storeCode: 'M1-HCM-001', mechanism: 'VESTING_UNLOCK', actor: 'Trần Nhật Minh', deltaVestedPct: 2, deltaUnvestedPct: -2, cashVnd: 0, date: '2026-11-01', evidenceRef: 'VEST-M06-AUTO' },
  { id: 'led-04', storeCode: 'M1-HCM-001', mechanism: 'PROFIT_REINVESTMENT', actor: 'Trần Nhật Minh', deltaVestedPct: 3, deltaUnvestedPct: 0, cashVnd: 1800000, date: '2026-11-10', evidenceRef: 'PNL-2026-10-DIV' },
  { id: 'led-05', storeCode: 'M1-HCM-001', mechanism: 'MATCHING_CONTRIBUTION', actor: 'Trần Nhật Minh', deltaVestedPct: 1, deltaUnvestedPct: 0, cashVnd: 600000, date: '2026-11-10', evidenceRef: 'POLICY-MATCH-25' },
];

export const ACADEMY_COMPETENCIES = [
  '1. Kỹ năng pha chế chuẩn hóa',
  '2. Trải nghiệm khách hàng',
  '3. Vận hành & Tồn kho BOM',
  '4. Hiểu biết tài chính (P&L)',
  '5. Quyền & Nghĩa vụ sở hữu',
  '6. Quản lý nhân sự cửa hàng',
  '7. Marketing địa phương',
  '8. Quản lý & Phát triển nhượng quyền',
];

export const CAREER_LEVELS = [
  { order: 1, code: 'ASSOCIATE', title: 'Associate', minScore: 0, timeRange: '0–3 tháng', detail: 'Học việc, hưởng lương cứng độc lập.' },
  { order: 2, code: 'CERTIFIED_BARISTA', title: 'Certified Barista', minScore: 4, timeRange: '3–6 tháng', detail: 'Đạt chứng nhận pha chế & CX.' },
  { order: 3, code: 'BARISTA_PARTNER', title: 'Barista Partner', minScore: 6, timeRange: '6–18 tháng', detail: 'Mở Ví cổ phần (nhóm NV tối đa 15%).' },
  { order: 4, code: 'STORE_MANAGING_PARTNER', title: 'Store Managing Partner', minScore: 8, timeRange: '18–30 tháng', detail: 'Quản lý P&L, nhân sự, sở hữu đến 20%.' },
  { order: 5, code: 'FRANCHISE_PARTNER', title: 'Franchise Partner', minScore: 8, timeRange: '30–48 tháng', detail: 'Được xét đồng đầu tư mở cửa hàng mới.' },
  { order: 6, code: 'AREA_DEVELOPMENT_PARTNER', title: 'Area Development Partner', minScore: 8, timeRange: 'Sau 48 tháng', detail: 'Phát triển cụm cửa hàng & đào tạo kế cận.' },
];

export const INITIAL_STAFF_ACADEMY = [
  { id: 'staff-lan', userKey: 'ASSOCIATE', fullName: 'Lê Ngọc Lan', tierCode: 'ASSOCIATE', kpiPassed: true, signedOff: [true, true, true, false, false, false, false, false] },
  { id: 'staff-minh', userKey: 'BARISTA_PARTNER', fullName: 'Trần Nhật Minh', tierCode: 'BARISTA_PARTNER', kpiPassed: true, signedOff: [true, true, true, true, true, true, true, false] },
  { id: 'staff-nam', userKey: 'STORE_MP', fullName: 'Nguyễn Hoàng Nam', tierCode: 'STORE_MANAGING_PARTNER', kpiPassed: true, signedOff: [true, true, true, true, true, true, true, true] },
];

export const INITIAL_CELL_REPLICATIONS = [
  { id: 'cell-1', title: 'M1-HCM-004 • Xe Lê Lợi Q1', mentorName: 'Nguyễn Hoàng Nam', successorName: 'Trần Nhật Minh', stage: 'SITE_UNDERWRITING', expectedCupsPerDay: 92, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-2', title: 'M2-HCM-005 • Kiosk ĐH Sư Phạm', mentorName: 'Nguyễn Hoàng Nam', successorName: 'Cần người kế nhiệm 8/8', stage: 'MOTHER_STORE_CHECK', expectedCupsPerDay: 115, motherStoreProfitable: true, successorReady: false, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-3', title: 'M1-HCM-002 • Xe Pasteur Q3', mentorName: 'Trần Nhật Minh', successorName: 'Lê Văn Hùng', stage: 'POST_SPLIT_KPI_TRACKING', expectedCupsPerDay: 108, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: true, mentorBonusUnlocked: true },
];

export const INITIAL_APPROVALS = [
  {
    id: 'apr-01',
    storeCode: 'M1-HCM-001',
    requestType: 'EQUITY_DIRECT_BUY',
    title: 'Trần Nhật Minh mua thêm 1% cổ phần tự nguyện (Direct Investment)',
    summary: '+1.00% Vested từ Holding • Giá trị: 600.000đ theo định giá công khai 60tr',
    makerKey: 'BARISTA_PARTNER',
    makerName: 'Trần Nhật Minh (Barista Partner)',
    evidenceRef: 'PAYOS-QR-20261130-01',
    status: 'PENDING',
    payload: { mechanism: 'DIRECT_INVESTMENT', targetUserKey: 'BARISTA_PARTNER', pctDelta: 1, cashVnd: 600000 },
    createdAt: '2026-11-30 09:15',
  },
  {
    id: 'apr-02',
    storeCode: 'M1-HCM-001',
    requestType: 'PNL_CLOSING',
    title: 'Đề xuất Chốt P&L Tháng 11/2026 — M1-HCM-001',
    summary: 'Lãi sau thuế 10.656.000đ • Trích dự phòng 30% (3.196.800đ) • Chia cổ tức 70% (7.459.200đ)',
    makerKey: 'STORE_MP',
    makerName: 'Nguyễn Hoàng Nam (Managing Partner)',
    evidenceRef: 'BANK-STMT-2026-11',
    status: 'PENDING',
    payload: { reserveAddVnd: 3196800, distributableVnd: 7459200 },
    createdAt: '2026-11-30 10:05',
  },
];

export const INITIAL_AUDIT_LOGS = [
  { id: 'aud-01', timestamp: '2026-11-10 17:42', actor: 'Trương Chí Trung (Holding Admin)', action: 'APPROVED PROFIT_REINVESTMENT (+3% + 1% Matching) cho Trần Nhật Minh', evidenceRef: 'PNL-2026-10-DIV', hash: 'SHA256:9f82a1...c41b' },
  { id: 'aud-02', timestamp: '2026-11-15 08:30', actor: 'Nguyễn Hoàng Nam (Managing Partner)', action: 'Nhập kho 20kg Hạt Cà Phê theo Bảng giá Holding v2026.11-PUBLIC', evidenceRef: 'PO-HOLD-2026-119', hash: 'SHA256:4a17e8...772d' },
];
