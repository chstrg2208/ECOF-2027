import { NavLink, Outlet } from 'react-router-dom';
import {
  Coffee,
  LayoutDashboard,
  TrendingUp,
  PieChart,
  GraduationCap,
  ShieldCheck,
  Store,
  Bot,
} from 'lucide-react';
import { useRoleDemo } from '../context/RoleDemoContext';

const NAV_ITEMS = [
  { to: '/', label: 'Tổng quan ECOF', icon: LayoutDashboard, end: true },
  { to: '/pnl-waterfall', label: 'P&L & Thác Lợi Nhuận', icon: TrendingUp },
  { to: '/ownership', label: 'Cap-Table & Ví Cổ Phần', icon: PieChart },
  { to: '/academy-cell', label: 'Academy & Nhân Bản Xe', icon: GraduationCap },
  { to: '/blueprints/pos-supply', label: 'POS Lite & Kho Holding', icon: Store },
  { to: '/blueprints/governance', label: 'Phê Duyệt & Kiểm Toán', icon: ShieldCheck },
  { to: '/blueprints/ai-advisor', label: 'AI Business Advisor', icon: Bot },
];

export default function EcofShellLayout() {
  const { activeKey, setActiveKey, activeProfile, profiles } = useRoleDemo();

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#1C1917]">
      <aside className="flex w-64 flex-col border-r border-stone-800 bg-[#14110F] text-stone-100">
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
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-stone-300 hover:bg-stone-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-stone-800 p-4 text-xs text-stone-400">
          <div className="font-semibold text-stone-200">WORK TOGETHER – OWN TOGETHER</div>
          <div className="mt-1">Phase 0 Base • 1 FE + 3 BE</div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 bg-white px-6 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-stone-900 px-2 py-0.5 text-xs font-semibold text-amber-400">
                {activeProfile.storeCode}
              </span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                CO-OWNED ENTITY
              </span>
              <span className="text-xs text-stone-500">
                Cấp bậc: <strong className="text-stone-800">{activeProfile.careerLevel}</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-stone-500">Chuyển góc nhìn Demo:</span>
            <select
              value={activeKey}
              onChange={(e) => setActiveKey(e.target.value)}
              className="rounded-lg border border-stone-300 bg-stone-50 px-3 py-1.5 text-sm font-medium text-stone-800 focus:border-amber-600 focus:outline-none"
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
