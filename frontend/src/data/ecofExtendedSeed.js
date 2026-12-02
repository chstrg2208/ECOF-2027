import { INITIAL_STORES } from './ecofSeedData';

function buildStoreCapTable(store) {
  if (store.code === 'M1-HCM-001') {
    return [
      { id: 'cap-m1-h', holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 60, unvestedPercentage: 0, totalProfitReceivedVnd: 8960000 },
      { id: 'cap-m1-mp', holderType: 'MANAGING_PARTNER', holderLabel: 'Nguyễn Hoàng Nam (Managing Partner)', userKey: 'STORE_MP', vestedPercentage: 20, unvestedPercentage: 0, totalProfitReceivedVnd: 2984000 },
      { id: 'cap-m1-emp', holderType: 'STORE_EMPLOYEE', holderLabel: 'Trần Nhật Minh (Barista Partner)', userKey: 'BARISTA_PARTNER', vestedPercentage: 15, unvestedPercentage: 2, totalProfitReceivedVnd: 2238000 },
      { id: 'cap-m1-pool', holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 746000 },
    ];
  }
  if (store.legalStage === 'PROFIT_SHARING_PILOT') {
    return [
      { id: `cap-${store.code}-h`, holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 85, unvestedPercentage: 0, totalProfitReceivedVnd: 4250000 },
      { id: `cap-${store.code}-mp`, holderType: 'MANAGING_PARTNER', holderLabel: `${store.managerName} (Pilot Partner)`, userKey: 'STORE_MP', vestedPercentage: 10, unvestedPercentage: 5, totalProfitReceivedVnd: 500000 },
      { id: `cap-${store.code}-pool`, holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 250000 },
    ];
  }
  return [
    { id: `cap-${store.code}-h`, holderType: 'HOLDING_COMPANY', holderLabel: 'ECOF Holding (Công ty mẹ)', userKey: 'HOLDING_ADMIN', vestedPercentage: 65, unvestedPercentage: 0, totalProfitReceivedVnd: 14300000 },
    { id: `cap-${store.code}-mp`, holderType: 'MANAGING_PARTNER', holderLabel: `${store.managerName} (Managing Partner)`, userKey: 'STORE_MP', vestedPercentage: 18, unvestedPercentage: 2, totalProfitReceivedVnd: 3960000 },
    { id: `cap-${store.code}-emp`, holderType: 'STORE_EMPLOYEE', holderLabel: 'Nhóm Barista Partner Cửa Hàng', userKey: 'BARISTA_PARTNER', vestedPercentage: 12, unvestedPercentage: 3, totalProfitReceivedVnd: 2640000 },
    { id: `cap-${store.code}-pool`, holderType: 'UNALLOCATED_TALENT_POOL', holderLabel: 'Quỹ Vốn Nhân Tài Kế Cận', userKey: null, vestedPercentage: 5, unvestedPercentage: 0, totalProfitReceivedVnd: 1100000 },
  ];
}

export const INITIAL_CAP_TABLES = Object.fromEntries(
  INITIAL_STORES.map((store) => [store.code, buildStoreCapTable(store)]),
);

export const INITIAL_LEDGER_ENTRIES = [
  { id: 'led-01', storeCode: 'M1-HCM-001', mechanism: 'DIRECT_INVESTMENT', actor: 'Trần Nhật Minh', deltaVestedPct: 5, deltaUnvestedPct: 0, cashVnd: 3000000, date: '2026-10-05', evidenceRef: 'QR-PAYOS-8821' },
  { id: 'led-02', storeCode: 'M1-HCM-001', mechanism: 'SWEAT_EQUITY', actor: 'Trần Nhật Minh', deltaVestedPct: 0, deltaUnvestedPct: 4, cashVnd: 0, date: '2026-10-20', evidenceRef: 'KPI-Q3-EXCELLENT' },
  { id: 'led-03', storeCode: 'M1-HCM-001', mechanism: 'VESTING_UNLOCK', actor: 'Trần Nhật Minh', deltaVestedPct: 2, deltaUnvestedPct: -2, cashVnd: 0, date: '2026-11-01', evidenceRef: 'VEST-M06-AUTO' },
  { id: 'led-04', storeCode: 'M1-HCM-001', mechanism: 'PROFIT_REINVESTMENT', actor: 'Trần Nhật Minh', deltaVestedPct: 3, deltaUnvestedPct: 0, cashVnd: 1800000, date: '2026-11-10', evidenceRef: 'PNL-2026-10-DIV' },
  { id: 'led-05', storeCode: 'M1-HCM-001', mechanism: 'MATCHING_CONTRIBUTION', actor: 'Trần Nhật Minh', deltaVestedPct: 1, deltaUnvestedPct: 0, cashVnd: 600000, date: '2026-11-10', evidenceRef: 'POLICY-MATCH-25' },
  { id: 'led-06', storeCode: 'M1-HCM-004', mechanism: 'DIRECT_INVESTMENT', actor: 'Nguyễn Hoàng Nam', deltaVestedPct: 8, deltaUnvestedPct: 0, cashVnd: 4800000, date: '2026-10-12', evidenceRef: 'QR-PAYOS-8904' },
  { id: 'led-07', storeCode: 'M3-HCM-003', mechanism: 'SWEAT_EQUITY', actor: 'Đặng Minh Triết', deltaVestedPct: 5, deltaUnvestedPct: 2, cashVnd: 0, date: '2026-10-18', evidenceRef: 'CELL-SPLIT-THAO-DIEN' },
  { id: 'led-08', storeCode: 'M2-HCM-007', mechanism: 'PROFIT_REINVESTMENT', actor: 'Huỳnh Tấn Phát', deltaVestedPct: 4, deltaUnvestedPct: 0, cashVnd: 6600000, date: '2026-11-03', evidenceRef: 'PNL-2026-10-PMH' },
  { id: 'led-09', storeCode: 'M1-HCM-005', mechanism: 'VESTING_UNLOCK', actor: 'Võ Thị Thu Hà', deltaVestedPct: 3, deltaUnvestedPct: -3, cashVnd: 0, date: '2026-11-08', evidenceRef: 'VEST-M12-ETOWN' },
  { id: 'led-10', storeCode: 'M1-HCM-010', mechanism: 'DIRECT_INVESTMENT', actor: 'Lý Gia Huy', deltaVestedPct: 4, deltaUnvestedPct: 0, cashVnd: 2400000, date: '2026-11-14', evidenceRef: 'QR-PAYOS-9102' },
  { id: 'led-11', storeCode: 'M3-HCM-012', mechanism: 'MATCHING_CONTRIBUTION', actor: 'Đặng Minh Triết', deltaVestedPct: 2, deltaUnvestedPct: 0, cashVnd: 9600000, date: '2026-11-16', evidenceRef: 'POLICY-MATCH-SALA' },
  { id: 'led-12', storeCode: 'M2-HCM-002', mechanism: 'SWEAT_EQUITY', actor: 'Nguyễn Hoàng Nam', deltaVestedPct: 0, deltaUnvestedPct: 5, cashVnd: 0, date: '2026-11-20', evidenceRef: 'PILOT-Q4-BK' },
];

export const INITIAL_STAFF_ACADEMY = [
  { id: 'staff-01', userKey: 'ASSOCIATE', fullName: 'Lê Ngọc Lan', storeCode: 'M1-HCM-001', tierCode: 'ASSOCIATE', salaryVnd: 5000000, equityPct: 0, signedOff: [true, true, true, false, false, false, false, false] },
  { id: 'staff-02', userKey: 'BARISTA_PARTNER', fullName: 'Trần Nhật Minh', storeCode: 'M1-HCM-001', tierCode: 'BARISTA_PARTNER', salaryVnd: 6000000, equityPct: 15, signedOff: [true, true, true, true, true, true, true, false] },
  { id: 'staff-03', userKey: 'STORE_MP', fullName: 'Nguyễn Hoàng Nam', storeCode: 'M1-HCM-001', tierCode: 'STORE_MANAGING_PARTNER', salaryVnd: 8000000, equityPct: 20, signedOff: [true, true, true, true, true, true, true, true] },
  { id: 'staff-04', userKey: 'HOLDING_ADMIN', fullName: 'Trương Chí Trung', storeCode: 'HOLDING', tierCode: 'AREA_DEVELOPMENT_PARTNER', salaryVnd: 0, equityPct: 60, signedOff: [true, true, true, true, true, true, true, true] },
  { id: 'staff-05', userKey: null, fullName: 'Đặng Minh Triết', storeCode: 'M3-HCM-003', tierCode: 'FRANCHISE_PARTNER', salaryVnd: 12000000, equityPct: 18, signedOff: [true, true, true, true, true, true, true, true] },
  { id: 'staff-06', userKey: null, fullName: 'Võ Thị Thu Hà', storeCode: 'M1-HCM-005', tierCode: 'STORE_MANAGING_PARTNER', salaryVnd: 8000000, equityPct: 18, signedOff: [true, true, true, true, true, true, true, true] },
  { id: 'staff-07', userKey: null, fullName: 'Huỳnh Tấn Phát', storeCode: 'M2-HCM-007', tierCode: 'STORE_MANAGING_PARTNER', salaryVnd: 9500000, equityPct: 18, signedOff: [true, true, true, true, true, true, true, true] },
  { id: 'staff-08', userKey: null, fullName: 'Lý Gia Huy', storeCode: 'M1-HCM-010', tierCode: 'BARISTA_PARTNER', salaryVnd: 6500000, equityPct: 12, signedOff: [true, true, true, true, true, true, false, false] },
  { id: 'staff-09', userKey: null, fullName: 'Phạm Quốc Bảo', storeCode: 'M1-HCM-006', tierCode: 'CERTIFIED_BARISTA', salaryVnd: 6000000, equityPct: 0, signedOff: [true, true, true, true, false, false, false, false] },
  { id: 'staff-10', userKey: null, fullName: 'Bùi Thanh Tùng', storeCode: 'M1-HCM-008', tierCode: 'BARISTA_PARTNER', salaryVnd: 6200000, equityPct: 12, signedOff: [true, true, true, true, true, true, false, false] },
  { id: 'staff-11', userKey: null, fullName: 'Nguyễn Ngọc Ánh', storeCode: 'M2-HCM-009', tierCode: 'CERTIFIED_BARISTA', salaryVnd: 7000000, equityPct: 5, signedOff: [true, true, true, true, true, false, false, false] },
  { id: 'staff-12', userKey: null, fullName: 'Phan Khánh Linh', storeCode: 'M2-HCM-011', tierCode: 'ASSOCIATE', salaryVnd: 5200000, equityPct: 0, signedOff: [true, true, false, false, false, false, false, false] },
];

export const INITIAL_CELL_REPLICATIONS = [
  { id: 'cell-1', code: 'CELL-001', title: 'Xe ECOF Lê Lợi Q1', storeFormat: 'M1_CART', capitalVnd: 60000000, mentorName: 'Nguyễn Hoàng Nam', successorName: 'Trần Nhật Minh', stage: 'SITE_UNDERWRITING', expectedCupsPerDay: 96, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-2', code: 'CELL-002', title: 'Kiosk ĐH Sư Phạm Q5', storeFormat: 'M2_KIOSK', capitalVnd: 140000000, mentorName: 'Nguyễn Hoàng Nam', successorName: 'Đang đào tạo kế nhiệm', stage: 'MOTHER_STORE_CHECK', expectedCupsPerDay: 118, motherStoreProfitable: true, successorReady: false, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-3', code: 'CELL-003', title: 'Xe ECOF Pasteur Q3', storeFormat: 'M1_CART', capitalVnd: 60000000, mentorName: 'Trần Nhật Minh', successorName: 'Lý Gia Huy', stage: 'POST_SPLIT_KPI_TRACKING', expectedCupsPerDay: 108, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-4', code: 'CELL-004', title: 'Community Store Sala', storeFormat: 'M3_STORE', capitalVnd: 480000000, mentorName: 'Đặng Minh Triết', successorName: 'Võ Thị Thu Hà', stage: 'COMPLETED', expectedCupsPerDay: 152, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: true, mentorBonusUnlocked: true },
  { id: 'cell-5', code: 'CELL-005', title: 'Xe ECOF Crescent Mall Q7', storeFormat: 'M1_CART', capitalVnd: 65000000, mentorName: 'Huỳnh Tấn Phát', successorName: 'Bùi Thanh Tùng', stage: 'SITE_UNDERWRITING', expectedCupsPerDay: 110, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-6', code: 'CELL-006', title: 'Kiosk VinHomes Central Park', storeFormat: 'M2_KIOSK', capitalVnd: 160000000, mentorName: 'Đặng Minh Triết', successorName: 'Nguyễn Ngọc Ánh', stage: 'MOTHER_STORE_CHECK', expectedCupsPerDay: 125, motherStoreProfitable: true, successorReady: false, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-7', code: 'CELL-007', title: 'Xe ECOF Hoàng Hoa Thám', storeFormat: 'M1_CART', capitalVnd: 58000000, mentorName: 'Võ Thị Thu Hà', successorName: 'Phạm Quốc Bảo', stage: 'POST_SPLIT_KPI_TRACKING', expectedCupsPerDay: 91, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: false, mentorBonusUnlocked: false },
  { id: 'cell-8', code: 'CELL-008', title: 'Xe ECOF Hàm Nghi Financial', storeFormat: 'M1_CART', capitalVnd: 60000000, mentorName: 'Nguyễn Hoàng Nam', successorName: 'Trần Nhật Minh', stage: 'COMPLETED', expectedCupsPerDay: 112, motherStoreProfitable: true, successorReady: true, newStoreKpiPassed: true, mentorBonusUnlocked: true },
];

export const INITIAL_APPROVALS = [
  { id: 'apr-01', code: 'TK-2601', storeCode: 'M1-HCM-001', requestType: 'EQUITY_DIRECT_BUY', title: 'Trần Nhật Minh mua thêm 1% vốn tự nguyện', summary: '+1.00% Vested từ Holding • Giá trị 640.000đ theo định giá công khai', makerKey: 'BARISTA_PARTNER', makerName: 'Trần Nhật Minh (Barista Partner)', evidenceRef: 'PAYOS-QR-20261130-01', status: 'PENDING', payload: { mechanism: 'DIRECT_INVESTMENT', targetUserKey: 'BARISTA_PARTNER', pctDelta: 1, cashVnd: 640000 }, createdAt: '2026-11-30 09:15' },
  { id: 'apr-02', code: 'TK-2602', storeCode: 'M1-HCM-001', requestType: 'PNL_CLOSING', title: 'Chốt P&L Tháng 11/2026 — M1-HCM-001', summary: 'Lãi sau thuế 10.656.000đ • Giữ 30% (3.196.800đ) • Chia 70% (7.459.200đ)', makerKey: 'STORE_MP', makerName: 'Nguyễn Hoàng Nam (Managing Partner)', evidenceRef: 'BANK-STMT-2026-11', status: 'PENDING', payload: { reserveAddVnd: 3196800, distributableVnd: 7459200 }, createdAt: '2026-11-30 10:05' },
  { id: 'apr-03', code: 'TK-2603', storeCode: 'M2-HCM-007', requestType: 'PROFIT_REINVESTMENT', title: 'Huỳnh Tấn Phát tái đầu tư lợi nhuận (+2% + 0.5% Matching)', summary: 'Dùng 3.640.000đ cổ tức tháng 11 mua thêm cổ phần Kiosk PMH', makerKey: 'STORE_MP', makerName: 'Huỳnh Tấn Phát (Managing Partner)', evidenceRef: 'REINV-PMH-1126', status: 'PENDING', payload: { mechanism: 'PROFIT_REINVESTMENT', targetUserKey: 'STORE_MP', pctDelta: 2, cashVnd: 3640000 }, createdAt: '2026-11-30 10:40' },
  { id: 'apr-04', code: 'TK-2604', storeCode: 'M1-HCM-006', requestType: 'PNL_CLOSING', title: 'Xác nhận Bảo vệ Lương Tháng 11 — M1-HCM-006 (48 ly/ngày)', summary: 'Cửa hàng dưới điểm hòa vốn 62 ly -> Chia cổ tức 0đ; Lương 12.000.000đ giữ 100%', makerKey: 'STORE_MP', makerName: 'Phạm Quốc Bảo (Managing Partner)', evidenceRef: 'PNL-LOSS-GUARD-006', status: 'PENDING', payload: { reserveAddVnd: 0, distributableVnd: 0 }, createdAt: '2026-11-30 11:10' },
  { id: 'apr-05', code: 'TK-2598', storeCode: 'M3-HCM-003', requestType: 'PNL_CLOSING', title: 'Chốt P&L Tháng 10/2026 — M3-HCM-003 Thảo Điền', summary: 'Đã giải ngân 22.000.000đ (70%) theo tỷ lệ Vested 65/18/12/5', makerKey: 'STORE_MP', makerName: 'Đặng Minh Triết (Franchise Partner)', evidenceRef: 'BANK-STMT-TD-1026', status: 'APPROVED', checkerName: 'Trương Chí Trung', payload: { reserveAddVnd: 9400000, distributableVnd: 22000000 }, createdAt: '2026-11-05 15:20' },
  { id: 'apr-06', code: 'TK-2595', storeCode: 'M1-HCM-004', requestType: 'SWEAT_EQUITY', title: 'Thưởng Sweat Equity Q3 cho Trần Nhật Minh', summary: '+2% Vested nhờ đạt chuẩn 7/8 Academy & 112 ly/ngày tại Hàm Nghi', makerKey: 'STORE_MP', makerName: 'Nguyễn Hoàng Nam (Managing Partner)', evidenceRef: 'KPI-HN-Q3-PASS', status: 'APPROVED', checkerName: 'Trương Chí Trung', payload: { mechanism: 'SWEAT_EQUITY', targetUserKey: 'BARISTA_PARTNER', pctDelta: 2, cashVnd: 0 }, createdAt: '2026-11-01 09:00' },
];

export const INITIAL_AUDIT_LOGS = [
  { id: 'aud-01', timestamp: '2026-11-30 10:05', actor: 'Nguyễn Hoàng Nam (MP)', action: 'Gửi đề xuất Chốt P&L Tháng 11 cho M1-HCM-001', evidenceRef: 'BANK-STMT-2026-11', hash: 'SHA256:7d12f0...81a3' },
  { id: 'aud-02', timestamp: '2026-11-15 08:30', actor: 'Nguyễn Hoàng Nam (MP)', action: 'Nhập kho 20kg Hạt Cà Phê theo Bảng giá Holding v2026.11-PUBLIC', evidenceRef: 'PO-HOLD-2026-119', hash: 'SHA256:4a17e8...772d' },
  { id: 'aud-03', timestamp: '2026-11-10 17:42', actor: 'Trương Chí Trung (Holding Admin)', action: 'APPROVED PROFIT_REINVESTMENT (+3% + 1% Matching) cho Trần Nhật Minh', evidenceRef: 'PNL-2026-10-DIV', hash: 'SHA256:9f82a1...c41b' },
  { id: 'aud-04', timestamp: '2026-11-05 15:25', actor: 'Trương Chí Trung (Holding Admin)', action: 'APPROVED PNL_CLOSING Tháng 10 — M3-HCM-003 Thảo Điền', evidenceRef: 'BANK-STMT-TD-1026', hash: 'SHA256:3c90b4...19e0' },
];

export const INITIAL_SHIFT_LOGS = [
  { id: 'sh-01', storeCode: 'M1-HCM-001', shiftSlot: 'MORNING', shiftName: 'Ca Sáng (06:30–11:30)', staffName: 'Trần Nhật Minh', cups: 48, revenueVnd: 1056000, status: 'CLOSED', closedAt: '2026-11-30 11:32' },
  { id: 'sh-02', storeCode: 'M1-HCM-001', shiftSlot: 'AFTERNOON', shiftName: 'Ca Chiều (11:30–17:00)', staffName: 'Nguyễn Hoàng Nam', cups: 39, revenueVnd: 858000, status: 'CLOSED', closedAt: '2026-11-29 17:05' },
  { id: 'sh-03', storeCode: 'M1-HCM-001', shiftSlot: 'EVENING', shiftName: 'Ca Tối (17:00–22:00)', staffName: 'Trần Nhật Minh', cups: 29, revenueVnd: 667000, status: 'CLOSED', closedAt: '2026-11-29 22:08' },
  { id: 'sh-04', storeCode: 'M1-HCM-004', shiftSlot: 'MORNING', shiftName: 'Ca Sáng (06:30–11:30)', staffName: 'Lê Ngọc Lan', cups: 54, revenueVnd: 1188000, status: 'CLOSED', closedAt: '2026-11-30 11:35' },
  { id: 'sh-05', storeCode: 'M1-HCM-004', shiftSlot: 'AFTERNOON', shiftName: 'Ca Chiều (11:30–17:00)', staffName: 'Võ Thị Thu Hà', cups: 44, revenueVnd: 968000, status: 'CLOSED', closedAt: '2026-11-29 17:10' },
  { id: 'sh-06', storeCode: 'M2-HCM-002', shiftSlot: 'MORNING', shiftName: 'Ca Sáng (06:30–11:30)', staffName: 'Nguyễn Hoàng Nam', cups: 62, revenueVnd: 1488000, status: 'CLOSED', closedAt: '2026-11-30 11:40' },
  { id: 'sh-07', storeCode: 'M2-HCM-002', shiftSlot: 'EVENING', shiftName: 'Ca Tối (17:00–22:00)', staffName: 'Phan Khánh Linh', cups: 46, revenueVnd: 1104000, status: 'CLOSED', closedAt: '2026-11-29 22:15' },
  { id: 'sh-08', storeCode: 'M3-HCM-003', shiftSlot: 'AFTERNOON', shiftName: 'Ca Chiều (11:30–17:00)', staffName: 'Đặng Minh Triết', cups: 78, revenueVnd: 2652000, status: 'CLOSED', closedAt: '2026-11-29 17:12' },
  { id: 'sh-09', storeCode: 'M3-HCM-003', shiftSlot: 'EVENING', shiftName: 'Ca Tối (17:00–22:00)', staffName: 'Đặng Minh Triết', cups: 52, revenueVnd: 1768000, status: 'CLOSED', closedAt: '2026-11-29 22:05' },
];
