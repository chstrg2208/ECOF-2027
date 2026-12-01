const API_BASE = '/api/v1';
const JWT_STORAGE_KEY = 'ecof_2027_jwt';

export function getStoredJwt() {
  try {
    return localStorage.getItem(JWT_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredJwt(token) {
  try {
    if (token) localStorage.setItem(JWT_STORAGE_KEY, token);
    else localStorage.removeItem(JWT_STORAGE_KEY);
  } catch {
    // Ignore storage quota restrictions.
  }
}

export const SEED_STORES = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    code: 'M1-HCM-001',
    name: 'Xe Cà Phê ECOF Nguyễn Huệ',
    storeFormat: 'M1_CART',
    legalStage: 'CO_OWNED_ENTITY',
    investedCapitalVnd: 60000000,
    currentValuationVnd: 60000000,
    reserveFundBalanceVnd: 6400000,
    status: 'ACTIVE',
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
    status: 'ACTIVE',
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
    status: 'ACTIVE',
  },
];

export const SEED_CAP_TABLE = {
  storeId: '22222222-2222-2222-2222-222222222201',
  storeCode: 'M1-HCM-001',
  storeName: 'Xe Cà Phê ECOF Nguyễn Huệ',
  legalStage: 'CO_OWNED_ENTITY',
  currentValuationVnd: 60000000,
  totalVestedPercentage: 100.0,
  totalUnvestedPercentage: 2.0,
  legalDisclaimer:
    'Employee Ownership Account là sổ theo dõi nội bộ; dữ liệu trên hệ thống không thay thế hồ sơ pháp lý chứng minh quyền sở hữu.',
  accounts: [
    {
      id: '33333333-3333-3333-3333-333333333301',
      holderType: 'HOLDING_COMPANY',
      holderLabel: 'ECOF Holding (Công ty mẹ)',
      vestedPercentage: 60.0,
      unvestedPercentage: 0.0,
      estimatedValueVnd: 36000000,
      totalProfitReceivedVnd: 8960000,
    },
    {
      id: '33333333-3333-3333-3333-333333333302',
      holderType: 'MANAGING_PARTNER',
      holderLabel: 'Nguyễn Hoàng Nam (Managing Partner)',
      vestedPercentage: 20.0,
      unvestedPercentage: 0.0,
      estimatedValueVnd: 12000000,
      totalProfitReceivedVnd: 2984000,
    },
    {
      id: '33333333-3333-3333-3333-333333333303',
      holderType: 'STORE_EMPLOYEE',
      holderLabel: 'Trần Nhật Minh (Barista Partner)',
      vestedPercentage: 15.0,
      unvestedPercentage: 2.0,
      estimatedValueVnd: 9000000,
      totalProfitReceivedVnd: 2238000,
    },
    {
      id: '33333333-3333-3333-3333-333333333304',
      holderType: 'UNALLOCATED_TALENT_POOL',
      holderLabel: 'Quỹ Vốn Dành Cho Nhân Tài Kế Cận',
      vestedPercentage: 5.0,
      unvestedPercentage: 0.0,
      estimatedValueVnd: 3000000,
      totalProfitReceivedVnd: 746000,
    },
  ],
};

export function formatVnd(amount) {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount || 0))} đ`;
}

export function calculatePnlFallback(req) {
  const revenueVnd = Math.round(req.cupsPerDay * req.pricePerCupVnd * req.operatingDays);
  const cogsVnd = Math.round(revenueVnd * req.cogsRate);
  const systemFeeVnd = Math.round(revenueVnd * req.systemFeeRate);
  const laborCostVnd = Math.round(req.laborCostVnd);
  const fixedOperatingCostVnd = Math.round(req.fixedOperatingCostVnd);
  const profitBeforeTaxVnd = revenueVnd - cogsVnd - laborCostVnd - fixedOperatingCostVnd - systemFeeVnd;
  const unitContribution = req.pricePerCupVnd * (1 - req.cogsRate - req.systemFeeRate);
  const dailyFixed = (laborCostVnd + fixedOperatingCostVnd) / req.operatingDays;
  const breakEvenCupsPerDay = unitContribution > 0 ? Math.ceil(dailyFixed / unitContribution) : 999;

  if (profitBeforeTaxVnd <= 0) {
    return {
      revenueVnd,
      cogsVnd,
      laborCostVnd,
      fixedOperatingCostVnd,
      systemFeeVnd,
      profitBeforeTaxVnd,
      taxVnd: 0,
      netProfitAfterTaxVnd: profitBeforeTaxVnd,
      retainedReserveVnd: 0,
      distributableProfitVnd: 0,
      holdingPayoutVnd: 0,
      managingPartnerPayoutVnd: 0,
      employeePoolPayoutVnd: 0,
      unallocatedPoolPayoutVnd: 0,
      breakEvenCupsPerDay,
      profitable: false,
      salaryProtected: true,
      policyMessage: 'Cửa hàng chưa có lãi: Không phân phối lợi nhuận (0đ) và giữ nguyên 100% lương nhân sự.',
    };
  }

  const taxVnd = Math.round(profitBeforeTaxVnd * req.taxRate);
  const netProfitAfterTaxVnd = profitBeforeTaxVnd - taxVnd;
  const retainedReserveVnd = Math.round(netProfitAfterTaxVnd * req.reserveRate);
  const distributableProfitVnd = netProfitAfterTaxVnd - retainedReserveVnd;
  const managingPartnerPayoutVnd = Math.round((distributableProfitVnd * req.managingPartnerPct) / 100);
  const employeePoolPayoutVnd = Math.round((distributableProfitVnd * req.employeePoolPct) / 100);
  const unallocatedPoolPayoutVnd = Math.round((distributableProfitVnd * req.unallocatedPoolPct) / 100);
  const holdingPayoutVnd = distributableProfitVnd - managingPartnerPayoutVnd - employeePoolPayoutVnd - unallocatedPoolPayoutVnd;

  return {
    revenueVnd,
    cogsVnd,
    laborCostVnd,
    fixedOperatingCostVnd,
    systemFeeVnd,
    profitBeforeTaxVnd,
    taxVnd,
    netProfitAfterTaxVnd,
    retainedReserveVnd,
    distributableProfitVnd,
    holdingPayoutVnd,
    managingPartnerPayoutVnd,
    employeePoolPayoutVnd,
    unallocatedPoolPayoutVnd,
    breakEvenCupsPerDay,
    profitable: true,
    salaryProtected: true,
    policyMessage: 'Cửa hàng có lãi: Trích quỹ dự phòng 30% và phân phối 70% lợi nhuận sau khi đã trả đủ lương.',
  };
}

async function fetchJson(path, options) {
  const token = getStoredJwt();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options?.headers,
  };
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const payload = await res.json();
  return payload.data;
}

const DEMO_EMAIL_ROLE_MAP = {
  'admin@ecof.vn': 'HOLDING_ADMIN',
  'mp.q1@ecof.vn': 'STORE_MP',
  'mp@ecof.vn': 'STORE_MP',
  'minh.barista@ecof.vn': 'BARISTA_PARTNER',
  'lan.associate@ecof.vn': 'ASSOCIATE',
};

function offlineDemoLogin(cleanEmail, password) {
  const matchedRole = DEMO_EMAIL_ROLE_MAP[cleanEmail];
  if (!matchedRole) {
    return { ok: false, message: 'Email không thuộc 4 tài khoản ECOF mẫu (admin@ecof.vn, mp.q1@ecof.vn, minh.barista@ecof.vn, lan.associate@ecof.vn).' };
  }
  if (password !== 'Ecof@2027') {
    return { ok: false, message: 'Mật khẩu mặc định của tài khoản mẫu là Ecof@2027.' };
  }
  setStoredJwt('');
  return { ok: true, mode: 'demo-crm', roleKey: matchedRole };
}

export async function loginWithCredentials(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cleanEmail, password }),
    });
    if (res.status >= 500) {
      return offlineDemoLogin(cleanEmail, password);
    }
    const payload = await res.json().catch(() => null);
    if (!res.ok || !payload?.data) {
      return { ok: false, message: payload?.message || 'Email hoặc mật khẩu không đúng.' };
    }
    if (payload.data.accessToken) {
      setStoredJwt(payload.data.accessToken);
    }
    const roleKey = payload.data.user?.systemRole || payload.data.role || DEMO_EMAIL_ROLE_MAP[cleanEmail] || 'HOLDING_ADMIN';
    return { ok: true, mode: 'live-jwt', roleKey, data: payload.data };
  } catch {
    return offlineDemoLogin(cleanEmail, password);
  }
}

export async function fetchStores() {
  try {
    const data = await fetchJson('/stores');
    return { data, source: 'live' };
  } catch {
    return { data: SEED_STORES, source: 'offline-seed' };
  }
}

export async function fetchCapTable(storeId) {
  try {
    const data = await fetchJson(`/stores/${storeId}/cap-table`);
    return { data, source: 'live' };
  } catch {
    return { data: SEED_CAP_TABLE, source: 'offline-seed' };
  }
}

export async function simulatePnl(params) {
  try {
    const data = await fetchJson('/pnl/simulate', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return { data, source: 'live' };
  } catch {
    return { data: calculatePnlFallback(params), source: 'offline-calc' };
  }
}
