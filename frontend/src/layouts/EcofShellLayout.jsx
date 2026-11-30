import { NavLink, Outlet } from 'react-router-dom';
import {
  Coffee,
  LayoutDashboard,
  TrendingUp,
  PieChart,
  GraduationCap,
  ShieldCheck,
  Store,
  RotateCcw,
} from 'lucide-react';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';

export default function EcofShellLayout() {
  const { activeKey, setActiveKey, activeProfile, profiles, activeStoreCode, setActiveStoreCode } = useRoleDemo();
  const { stores, approvals, resetDemoWorkspace } = useEcofWorkspace();

  const currentStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const pendingCount = approvals.filter((a) => a.status === 'PENDING').length;

  const navItems = [
    { to: '/', label: '1. Tổng Quan & Luồng Chính', icon: LayoutDashboard, end: true },
    { to: '/pos-supply', label: '2. POS Lite & Kho Holding', icon: Store, badge: 'BE 1' },
    { to: '/pnl-waterfall', label: '3. Chốt P&L & Chia Lợi Nhuận', icon: TrendingUp, badge: 'BE 2' },
    { to: '/ownership', label: '4. Cap-Table & Ví Cổ Phần', icon: PieChart, badge: 'BE 2' },
    { to: '/academy-cell', label: '5. Academy & Nhân Bản Xe', icon: GraduationCap, badge: 'BE 3' },
    { to: '/governance-ai', label: '6. Duyệt Chứng Từ & AI', icon: ShieldCheck, alertCount: pendingCount },
  ];

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      <aside className="flex w-68 shrink-0 flex-col border-r border-stone-800 bg-[#14110F] text-stone-100">
        <div className="flex items-center gap-3 border-b border-stone-800 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600 text-white">
            <Coffee className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wide text-white">ECOF OS</div>
            <div className="text-[11px] text-amber-400">Co-Ownership Franchise</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-stone-300 hover:bg-stone-800/80 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.alertCount > 0 && (
                  <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.alertCount}
                  </span>
                )}
                {item.badge && (
                  <span className="rounded bg-stone-800 px-1.5 py-0.5 text-[10px] font-semibold text-stone-300">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-stone-800 p-4 text-xs text-stone-400">
          <div className="font-semibold text-stone-200">WORK TOGETHER – OWN TOGETHER</div>
          <button
            type="button"
            onClick={resetDemoWorkspace}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-stone-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Dữ Liệu Demo
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-6 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={activeStoreCode}
              onChange={(e) => setActiveStoreCode(e.target.value)}
              className="rounded-lg border border-stone-300 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-amber-400 focus:outline-none"
            >
              {stores.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} — {s.name}
                </option>
              ))}
            </select>
            <span
              className={`rounded px-2.5 py-1 text-xs font-semibold ${
                currentStore?.legalStage === 'CO_OWNED_ENTITY'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-indigo-50 text-indigo-700'
              }`}
            >
              {currentStore?.legalStage === 'CO_OWNED_ENTITY' ? 'Giai đoạn 2: Pháp nhân Đồng sở hữu' : 'Giai đoạn 1: Pilot Chia lợi nhuận'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs text-stone-500">
              Lương: <strong className="text-emerald-700">{activeProfile.baseSalaryVnd > 0 ? `${activeProfile.baseSalaryVnd.toLocaleString('vi-VN')} đ` : 'Holding'}</strong>
            </span>
            <select
              value={activeKey}
              onChange={(e) => setActiveKey(e.target.value)}
              className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-800 focus:border-amber-600 focus:outline-none"
            >
              {profiles.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.roleLabel} — {p.fullName}
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
