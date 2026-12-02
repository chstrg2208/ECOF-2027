import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  Coffee,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PieChart,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import CommandPaletteModal from '../components/CommandPaletteModal';
import CommHubDrawer from '../components/CommHubDrawer';

export default function EcofShellLayout() {
  const { activeKey, setActiveKey, activeProfile, profiles, activeStoreCode, setActiveStoreCode, isAuthenticated, authMode, logout } = useRoleDemo();
  const { stores, inventory, approvals, opsTasks = [], commMessages = [], apiOnline, resetDemoWorkspace } = useEcofWorkspace();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [commOpen, setCommOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [shellToast, setShellToast] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key?.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setNotifOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!shellToast) return undefined;
    const timer = setTimeout(() => setShellToast(''), 2600);
    return () => clearTimeout(timer);
  }, [shellToast]);

  const handleLogout = () => {
    setLoggingOut(true);
    logout();
    navigate('/', { replace: true });
  };

  if (!isAuthenticated) {
    return <Navigate to={loggingOut ? '/' : '/login'} replace />;
  }

  const currentStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const pendingCount = approvals.filter((a) => a.status === 'PENDING').length;
  const lowStockCount = inventory.filter((i) => i.stockQty <= i.minAlertQty).length;
  const urgentTaskCount = opsTasks.filter((t) => (t.priority === 'URGENT' || t.priority === 'HIGH') && t.status !== 'COMPLETED').length;
  const totalAlerts = pendingCount + lowStockCount;

  const navItems = [
    { to: '/dashboard', label: 'Tổng Quan Chuỗi', icon: LayoutDashboard, end: true },
    { to: '/pos-supply', label: 'POS Lite & Kho Holding', icon: Store, badge: lowStockCount > 0 ? lowStockCount : null },
    { to: '/pnl-waterfall', label: 'P&L & Thác Lợi Nhuận', icon: TrendingUp },
    { to: '/ownership', label: 'Cap-Table & Ví Cổ Phần', icon: PieChart },
    { to: '/academy-cell', label: 'Academy & Nhân Bản Xe', icon: GraduationCap },
    { to: '/governance-ai', label: 'Phê Duyệt & AI Advisor', icon: ShieldCheck, badge: pendingCount > 0 ? pendingCount : null },
    { to: '/tasks-docs', label: 'Công Việc & Hồ Sơ Pháp Lý', icon: ClipboardCheck, badge: urgentTaskCount > 0 ? urgentTaskCount : null },
    { to: '/guide', label: 'Hướng Dẫn Sử Dụng', icon: BookOpen },
  ];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F4F6F9] text-slate-900">
      <header className="z-30 flex min-h-13 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-1.5 sm:flex-nowrap sm:gap-3 sm:px-4 sm:py-0">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Mở menu điều hướng"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" title="Xem Trang Chủ Giới Thiệu" className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A1628] text-sky-400">
              <Coffee className="h-4 w-4" />
            </div>
            <span className="hidden text-sm font-bold tracking-tight text-slate-900 sm:inline">ECOF CRM</span>
          </Link>

          <select
            aria-label="Chọn cửa hàng làm việc"
            value={activeStoreCode}
            onChange={(e) => {
              const code = e.target.value;
              setActiveStoreCode(code);
              setShellToast(`Đã chọn điểm bán ${code}`);
            }}
            className="max-w-[125px] truncate rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-800 hover:border-slate-300 focus:outline-none sm:max-w-[210px] sm:px-2.5"
          >
            {stores.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} · {s.name}
              </option>
            ))}
          </select>

          <span
            className={`hidden rounded-md px-2 py-1 text-[11px] font-semibold lg:inline-block ${
              currentStore?.legalStage === 'CO_OWNED_ENTITY' ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700'
            }`}
          >
            {currentStore?.legalStage === 'CO_OWNED_ENTITY' ? 'Đồng sở hữu' : 'Pilot chia lời'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="hidden max-w-sm flex-1 items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 transition hover:border-slate-300 hover:bg-white md:flex"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">Tìm cửa hàng, nhân sự, hồ sơ duyệt...</span>
          </span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
            Ctrl+K
          </kbd>
        </button>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setCommOpen(true)}
            title="Kênh trao đổi CommHub & Giao việc nhanh"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
          >
            <MessageSquare className="h-3.5 w-3.5 text-sky-700" />
            <span className="hidden md:inline">CommHub</span>
            <span className="num rounded bg-white px-1 text-[10px] font-bold text-sky-700">{commMessages.length}</span>
          </button>
          <Link
            to="/guide"
            title="Hướng Dẫn Sử Dụng"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <BookOpen className="h-3.5 w-3.5 text-emerald-700" />
            <span className="hidden md:inline">Hướng dẫn</span>
          </Link>
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
              apiOnline ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-600'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${apiOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
            {apiOnline && authMode === 'live-jwt' ? 'JWT Live' : apiOnline ? 'API Live' : 'Local CRM'}
          </span>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Thông báo hệ thống"
              className="relative rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              {totalAlerts > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {totalAlerts}
                </span>
              )}
            </button>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <div className="animate-panel-in fixed top-14 right-4 z-50 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 text-xs font-bold text-slate-800">
                    <span>Cảnh báo vận hành ({totalAlerts})</span>
                    <button type="button" onClick={() => setNotifOpen(false)} aria-label="Đóng thông báo" className="text-slate-400 hover:text-slate-700">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/governance-ai');
                      }}
                      className="block w-full rounded-lg bg-slate-50 p-2.5 text-left hover:bg-slate-100"
                    >
                      <strong className="text-slate-900">{pendingCount} hồ sơ Maker–Checker</strong> đang chờ Holding Admin phê duyệt.
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/pos-supply');
                      }}
                      className="block w-full rounded-lg bg-slate-50 p-2.5 text-left hover:bg-slate-100"
                    >
                      <strong className="text-rose-700">{lowStockCount} mã nguyên liệu</strong> chạm ngưỡng cảnh báo tồn kho tối thiểu.
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <select
            aria-label="Chọn vai trò sử dụng"
            value={activeKey}
            onChange={(e) => {
              const nextKey = e.target.value;
              setActiveKey(nextKey);
              const nextProf = profiles.find((p) => p.key === nextKey);
              if (nextProf) setShellToast(`Đang xem dưới quyền: ${nextProf.roleLabel}`);
            }}
            className="max-w-[125px] truncate rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800 hover:border-slate-300 focus:outline-none sm:max-w-[190px] sm:px-2.5"
          >
            {profiles.map((p) => (
              <option key={p.key} value={p.key}>
                {p.roleLabel} · {p.fullName}
              </option>
            ))}
          </select>

          <button
            type="button"
            title="Khôi phục dữ liệu mẫu"
            onClick={() => {
              const res = resetDemoWorkspace();
              setShellToast(res.message);
            }}
            className="hidden rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800 sm:inline-flex"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Đăng xuất về Trang chủ"
            onClick={handleLogout}
            className="hidden h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex"
          >
            <LogOut className="h-3.5 w-3.5 text-slate-600" />
            <span className="hidden lg:inline">Đăng xuất</span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="z-20 hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-slate-800 bg-[#0A1628] py-3.5 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.to} className="group relative flex w-full justify-center">
                <NavLink
                  to={item.to}
                  end={item.end}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    `relative flex h-9 w-9 items-center justify-center rounded-xl transition ${
                      isActive ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-400 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.badge && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
                <div className="pointer-events-none fixed left-16 z-50 hidden translate-x-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-white opacity-0 shadow-lg transition group-hover:block group-hover:translate-x-0 group-hover:opacity-100">
                  {item.label}
                </div>
              </div>
            );
          })}
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex bg-slate-900/50 md:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div className="flex w-64 flex-col bg-[#0A1628] p-4 text-white" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-sm font-bold">ECOF CRM</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                          isActive ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-white/10'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4" /> {item.label}
                      </span>
                      {item.badge && <span className="rounded-full bg-rose-500 px-1.5 text-[10px] font-bold">{item.badge}</span>}
                    </NavLink>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="mt-2 flex w-full items-center gap-2.5 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" /> Đăng xuất về Trang chủ
                </button>
              </nav>
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-2">
                <span>
                  Đang đăng nhập: <strong className="text-slate-900">{activeProfile.fullName}</strong> ({activeProfile.careerLevel})
                </span>
                <span className="hidden text-slate-300 sm:inline">|</span>
                <span className="hidden sm:inline">
                  Điểm làm việc: <strong className="font-mono text-sky-700">{currentStore?.code}</strong> ({currentStore?.legalStage === 'CO_OWNED_ENTITY' ? 'Đồng sở hữu 60/20/15/5' : 'GĐ 1: Thí điểm chia lời'})
                </span>
              </div>
              <span>
                Lương cứng bảo vệ độc lập:{' '}
                <strong className="num text-emerald-700">
                  {activeProfile.baseSalaryVnd > 0 ? `${activeProfile.baseSalaryVnd.toLocaleString('vi-VN')} đ/tháng` : 'Holding Management'}
                </strong>
              </span>
            </div>
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPaletteModal open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <CommHubDrawer open={commOpen} onClose={() => setCommOpen(false)} />

      {shellToast && (
        <div role="status" className="animate-toast-in fixed right-4 bottom-4 z-50 rounded-xl bg-[#0A1628] px-4 py-2.5 text-xs font-semibold text-white shadow-lg">
          {shellToast}
        </div>
      )}
    </div>
  );
}
