import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Coffee, GraduationCap, PieChart, ShieldCheck, Store, TrendingUp } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';

const ROADMAP_PHASES = [
  { period: 'Tháng 1–6', target: '3 cửa hàng', focus: 'Kiểm chứng Unit Economics (62 ly/ngày) & SOP xe M1' },
  { period: 'Tháng 7–12', target: '10 cửa hàng', focus: 'Thử nghiệm chia lợi nhuận & đào tạo Managing Partner' },
  { period: 'Tháng 13–24', target: '30 cửa hàng', focus: 'Pháp nhân đồng sở hữu & nhượng quyền nội bộ' },
  { period: 'Tháng 25–36', target: '100 cửa hàng', focus: 'Mở rộng theo cụm (Area Development Partner)' },
];

export default function OverviewDashboardPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, capTables, approvals, cellReplications } = useEcofWorkspace();

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const pendingApprovals = approvals.filter((a) => a.status === 'PENDING').length;
  const activeAccounts = capTables[activeStoreCode] || [];
  const myEquity = activeAccounts.find((a) => a.userKey === activeProfile.key);

  const flowSteps = [
    { step: 'Bước 1', title: 'Bán hàng POS Lite & Trừ Kho BOM', metric: `Ca mở: ${activeStore.openShiftCups} ly`, to: '/pos-supply', icon: Store },
    { step: 'Bước 2', title: 'Chốt Sổ P&L & Thác Chia 30/70', metric: `Lũy kế: ${formatVnd(activeStore.accumulatedRevenueVnd)}`, to: '/pnl-waterfall', icon: TrendingUp },
    { step: 'Bước 3', title: 'Ví Cổ Phần & Tích Lũy Vốn 60/20/15/5', metric: `Vốn của bạn: ${myEquity ? myEquity.vestedPercentage : 0}%`, to: '/ownership', icon: PieChart },
    { step: 'Bước 4', title: 'Academy 8 Năng Lực & Nhân Bản Xe', metric: `${cellReplications.length} hồ sơ mở điểm`, to: '/academy-cell', icon: GraduationCap },
    { step: 'Bước 5', title: 'Duyệt Maker–Checker & AI Advisor', metric: `${pendingApprovals} hồ sơ chờ duyệt`, to: '/governance-ai', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-gradient-to-r from-[#1C1917] to-[#292524] p-6 text-white">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Góc nhìn hiện tại: {activeProfile.fullName} • {activeProfile.roleLabel}
          </div>
          <h1 className="mt-1 text-2xl font-bold">ECOF OS — Nhượng Quyền Đồng Sở Hữu Cùng Nhân Viên</h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-300">
            Bấm trực tiếp theo 5 bước luồng nghiệp vụ bên dưới để trải nghiệm dòng chảy xuyên suốt từ bán từng ly cà phê đến tích lũy cổ phần và nhân bản cửa hàng.
          </p>
        </div>
        <Link
          to="/pos-supply"
          className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-500"
        >
          Bắt Đầu Từ Luồng Bán Hàng POS <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Cửa hàng đang theo dõi</span>
            <Coffee className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-lg font-bold">{activeStore.code}</div>
          <div className="mt-0.5 text-xs text-stone-500">Dự phòng 30%: {formatVnd(activeStore.reserveFundBalanceVnd)}</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Lương cứng (Độc lập với Lãi/Lỗ)</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-emerald-700">
            {activeProfile.baseSalaryVnd > 0 ? formatVnd(activeProfile.baseSalaryVnd) : 'Cấp Holding'}
          </div>
          <div className="mt-0.5 text-xs text-stone-500">Không bắt buộc góp vốn để làm việc</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Tỷ lệ Vested / Unvested của bạn</span>
            <Building2 className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-lg font-bold">
            {myEquity ? `${myEquity.vestedPercentage}% / ${myEquity.unvestedPercentage}%` : '0% (Chưa mở ví)'}
          </div>
          <div className="mt-0.5 text-xs text-stone-500">Cấp bậc: {activeProfile.careerLevel}</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Hồ sơ chờ duyệt Maker–Checker</span>
            <ShieldCheck className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-rose-600">{pendingApprovals} hồ sơ</div>
          <div className="mt-0.5 text-xs text-stone-500">Người tạo không thể tự phê duyệt</div>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-base font-bold">5 Luồng Tương Tác Chính Để Demo & Giao Việc Cho 3 Backend</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-5">
          {flowSteps.map((f) => {
            const Icon = f.icon;
            return (
              <Link
                key={f.to}
                to={f.to}
                className="group flex flex-col justify-between rounded-xl border border-stone-200 bg-stone-50 p-4 transition hover:border-amber-500 hover:bg-amber-50/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-stone-900 px-2 py-0.5 text-[10px] font-bold text-amber-400">{f.step}</span>
                    <Icon className="h-4 w-4 text-amber-700" />
                  </div>
                  <div className="mt-2.5 text-sm font-bold text-stone-900 group-hover:text-amber-800">{f.title}</div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-2 text-xs font-medium text-stone-600">
                  <span>{f.metric}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-amber-600" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-base font-bold">Lộ Trình Mở Rộng 36 Tháng & KPI Mục Tiêu (Mục 14)</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
          {ROADMAP_PHASES.map((p) => (
            <div key={p.period} className="rounded-lg border border-stone-100 bg-stone-50 p-3.5">
              <div className="text-xs font-bold text-amber-700">{p.period}</div>
              <div className="mt-0.5 text-base font-bold">{p.target}</div>
              <p className="mt-1 text-xs text-stone-600">{p.focus}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
