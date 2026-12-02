import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, BookOpen, Building2, CheckCircle2, Eye, LayoutGrid, List, Plus, ShieldCheck, Store } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import ChainAnalyticsCharts from '../components/ChainAnalyticsCharts';
import CreateStoreModal from '../components/CreateStoreModal';
import { CrmTablePagination, SortableTh } from '../components/CrmTableControls';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';
import StrategicKpiAndHoldingPanel from '../components/StrategicKpiAndHoldingPanel';
import { exportRowsToCsv, paginateRows, sortRows } from '../utils/crmTableUtils';

const FORMAT_LABELS = { M1_CART: 'M1 Xe Cà Phê', M2_KIOSK: 'M2 Micro Kiosk', M3_STORE: 'M3 Community Store' };
const LEGAL_LABELS = { CO_OWNED_ENTITY: 'Pháp nhân đồng sở hữu', PROFIT_SHARING_PILOT: 'Thí điểm chia lợi nhuận' };

export default function OverviewDashboardPage() {
  const { activeProfile, setActiveStoreCode } = useRoleDemo();
  const { stores, approvals, inventory, cellReplications, staffAcademy, customSavedViews = {}, createStore, saveCustomView, deleteCustomView } = useEcofWorkspace();

  const [view, setView] = useState('all');
  const [viewMode, setViewMode] = useState('list');
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [managerFilter, setManagerFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [activeCustomId, setActiveCustomId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'accumulatedRevenueVnd', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerStore, setDrawerStore] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const uniqueManagers = [...new Set(stores.map((s) => s.managerName))];
  const uniqueDistricts = [...new Set(stores.map((s) => s.district))];

  const resetFilters = () => {
    setSearch('');
    setFormatFilter('ALL');
    setManagerFilter('ALL');
    setDistrictFilter('ALL');
    setActiveCustomId(null);
    setPage(1);
  };

  const toggleSort = (key) => {
    setSortConfig((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  };

  const filteredStores = stores.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || `${s.code} ${s.name} ${s.district} ${s.managerName}`.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (view === 'm1' && s.storeFormat !== 'M1_CART') return false;
    if (view === 'coowned' && s.legalStage !== 'CO_OWNED_ENTITY') return false;
    if (view === 'alert' && s.avgCupsPerDay >= 62) return false;
    if (formatFilter !== 'ALL' && s.storeFormat !== formatFilter) return false;
    if (managerFilter !== 'ALL' && s.managerName !== managerFilter) return false;
    if (districtFilter !== 'ALL' && s.district !== districtFilter) return false;
    return true;
  });

  const sortedStores = sortRows(filteredStores, sortConfig);
  const pagedStores = paginateRows(sortedStores, page, pageSize);
  const liveDrawerStore = drawerStore ? stores.find((s) => s.code === drawerStore.code) || drawerStore : null;

  const handleExportStores = () => {
    exportRowsToCsv(
      'ecof-danh-sach-cua-hang.csv',
      [
        { header: 'STT', accessor: (_, i) => i + 1 },
        { header: 'Mã điểm bán', accessor: 'code' },
        { header: 'Tên cửa hàng', accessor: 'name' },
        { header: 'Khu vực', accessor: 'district' },
        { header: 'Mô hình', accessor: (r) => FORMAT_LABELS[r.storeFormat] || r.storeFormat },
        { header: 'Quản lý', accessor: 'managerName' },
        { header: 'Ly/ngày', accessor: 'avgCupsPerDay' },
        { header: 'Doanh thu tháng (VNĐ)', accessor: 'accumulatedRevenueVnd' },
        { header: 'Quỹ dự phòng 30% (VNĐ)', accessor: 'reserveFundBalanceVnd' },
      ],
      sortedStores,
    );
    setToast({ ok: true, message: `Đã xuất ${sortedStores.length} điểm bán ra file CSV.` });
  };

  const totalRevenue = stores.reduce((sum, s) => sum + s.accumulatedRevenueVnd, 0);
  const totalReserve = stores.reduce((sum, s) => sum + s.reserveFundBalanceVnd, 0);
  const pendingApprovals = approvals.filter((a) => a.status === 'PENDING');
  const lowStockCount = inventory.filter((i) => i.stockQty <= i.minAlertQty).length;

  const views = [
    { key: 'all', label: 'Tất Cả Cửa Hàng', count: stores.length },
    { key: 'm1', label: 'Xe Cà Phê M1', count: stores.filter((s) => s.storeFormat === 'M1_CART').length },
    { key: 'coowned', label: 'Pháp Nhân Đồng Sở Hữu', count: stores.filter((s) => s.legalStage === 'CO_OWNED_ENTITY').length },
    { key: 'alert', label: 'Dưới Hòa Vốn (<62 ly)', count: stores.filter((s) => s.avgCupsPerDay < 62).length },
    { key: 'roadmap36m', label: 'Lộ Trình 36 Tháng & KPI Chuỗi' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Tổng Quan Chuỗi Nhượng Quyền Đồng Sở Hữu</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Theo dõi doanh thu, điểm hòa vốn 62 ly/ngày, quỹ dự phòng 30% và tiến độ nhân bản tế bào trên toàn hệ thống.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/guide"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
          >
            <BookOpen className="h-3.5 w-3.5" /> Hướng Dẫn Người Mới
          </Link>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
          >
            <Store className="h-3.5 w-3.5" /> + Mở Điểm Bán
          </button>
          <Link
            to="/pos-supply"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" /> Mở Ca POS
          </Link>
          <Link
            to="/pnl-waterfall"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Chốt Kỳ P&L Tháng <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Tổng Doanh Thu Chuỗi (Tháng)</div>
          <div className="num mt-1.5 text-xl font-bold text-slate-900">{formatVnd(totalRevenue)}</div>
          <div className="mt-1 text-xs text-emerald-700">{stores.length} điểm bán hoạt động (M1/M2/M3)</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Tổng Quỹ Dự Phòng 30% Tại Xe</div>
          <div className="num mt-1.5 text-xl font-bold text-slate-900">{formatVnd(totalReserve)}</div>
          <div className="mt-1 text-xs text-slate-500">Tái đầu tư & bù đắp tháng doanh thu thấp</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Hồ Sơ Chờ Duyệt Maker–Checker</div>
          <div className="num mt-1.5 text-xl font-bold text-amber-700">{pendingApprovals.length} hồ sơ</div>
          <div className="mt-1 text-xs text-slate-500">{lowStockCount} nguyên liệu cần nhập kho Holding</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Pipeline Nhân Bản Cửa Hàng</div>
          <div className="num mt-1.5 text-xl font-bold text-sky-700">{cellReplications.length} dự án</div>
          <div className="mt-1 text-xs text-slate-500">Mục tiêu Giai đoạn 2: 30 cửa hàng</div>
        </div>
      </div>

      {view !== 'roadmap36m' && (
        <ChainAnalyticsCharts stores={stores} onSelectStore={(st) => setDrawerStore(st)} />
      )}

      <SavedViewTabs
        views={views}
        activeView={view}
        onSelectView={(k) => {
          setView(k);
          setActiveCustomId(null);
          setPage(1);
        }}
        customViews={customSavedViews.dashboard || []}
        activeCustomViewId={activeCustomId}
        onApplyCustomView={(cv) => {
          const s = cv.snapshot || {};
          if (s.view) setView(s.view);
          setFormatFilter(s.formatFilter || 'ALL');
          setManagerFilter(s.managerFilter || 'ALL');
          setDistrictFilter(s.districtFilter || 'ALL');
          setSearch(s.search || '');
          setActiveCustomId(cv.id);
          setPage(1);
        }}
        onSaveCustomView={
          view === 'roadmap36m'
            ? undefined
            : (name) => {
                const res = saveCustomView('dashboard', name, { view, formatFilter, managerFilter, districtFilter, search });
                if (res.ok) setActiveCustomId(res.id);
                setToast(res);
              }
        }
        onDeleteCustomView={(id) => {
          deleteCustomView('dashboard', id);
          if (activeCustomId === id) setActiveCustomId(null);
        }}
        viewModes={
          view === 'roadmap36m'
            ? undefined
            : [
                { key: 'list', label: 'Danh sách', icon: List },
                { key: 'grid', label: 'Dạng Thẻ', icon: LayoutGrid },
              ]
        }
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          view === 'roadmap36m'
            ? []
            : [
                {
                  key: 'format',
                  label: 'Loại hình',
                  value: formatFilter,
                  onChange: (v) => { setFormatFilter(v); setPage(1); },
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    { value: 'M1_CART', label: 'M1 Xe Cà Phê' },
                    { value: 'M2_KIOSK', label: 'M2 Micro Kiosk' },
                    { value: 'M3_STORE', label: 'M3 Community Store' },
                  ],
                },
                {
                  key: 'manager',
                  label: 'Quản lý',
                  value: managerFilter,
                  onChange: (v) => { setManagerFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...uniqueManagers.map((m) => ({ value: m, label: m }))],
                },
                {
                  key: 'district',
                  label: 'Khu vực',
                  value: districtFilter,
                  onChange: (v) => { setDistrictFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...uniqueDistricts.map((d) => ({ value: d, label: d }))],
                },
              ]
        }
        onExportCsv={view === 'roadmap36m' ? undefined : handleExportStores}
        onResetFilters={resetFilters}
        resultCount={view === 'roadmap36m' ? undefined : filteredStores.length}
        totalCount={view === 'roadmap36m' ? undefined : stores.length}
        searchValue={view === 'roadmap36m' ? null : search}
        onSearchChange={view === 'roadmap36m' ? null : (v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Tìm mã (M1-HCM-001), tên xe, quận..."
      />

      {view === 'roadmap36m' ? (
        <StrategicKpiAndHoldingPanel stores={stores} staffAcademy={staffAcademy} />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          {viewMode === 'list' ? (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:col-span-2">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="w-10 px-3 py-3 text-center">#</th>
                      <SortableTh label="Mã & Điểm Bán" sortKey="code" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                      <SortableTh label="Loại" sortKey="storeFormat" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                      <SortableTh label="Quản Lý" sortKey="managerName" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                      <SortableTh label="Ly/Ngày" sortKey="avgCupsPerDay" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" align="right" />
                      <SortableTh label="Doanh Thu Tháng" sortKey="accumulatedRevenueVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" align="right" />
                      <SortableTh label="Quỹ Dự Phòng 30%" sortKey="reserveFundBalanceVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" align="right" />
                      <th className="px-3 py-3">Trạng Thái</th>
                      <th className="px-3 py-3 text-right">Xem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedStores.items.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="px-4 py-8 text-center text-xs text-slate-500">
                          Không tìm thấy điểm bán khớp bộ lọc hiện tại.{' '}
                          <button
                            type="button"
                            onClick={() => {
                              resetFilters();
                              setView('all');
                            }}
                            className="font-semibold text-sky-700 underline"
                          >
                            Xóa bộ lọc
                          </button>
                        </td>
                      </tr>
                    ) : (
                      pagedStores.items.map((s, idx) => {
                        const aboveBreakEven = s.avgCupsPerDay >= 62;
                        const pctBar = Math.min(100, Math.round((s.avgCupsPerDay / 165) * 100));
                        return (
                          <tr
                            key={s.code}
                            onClick={() => setDrawerStore(s)}
                            className="cursor-pointer transition hover:bg-sky-50/50"
                          >
                            <td className="num px-3 py-3 text-center text-slate-400">{pagedStores.startIndex + idx}</td>
                            <td className="px-4 py-3">
                              <div className="font-mono text-[11px] font-bold text-sky-700">{s.code}</div>
                              <div className="font-semibold text-slate-900">{s.name}</div>
                              <div className="text-[11px] text-slate-500">{s.district}</div>
                            </td>
                            <td className="px-3 py-3">
                              <div className="font-medium text-slate-700">{FORMAT_LABELS[s.storeFormat]}</div>
                              <div className="text-[11px] text-slate-400">{LEGAL_LABELS[s.legalStage] || s.legalStage}</div>
                            </td>
                            <td className="px-3 py-3 font-medium text-slate-800">{s.managerName}</td>
                            <td className="px-3 py-3 text-right">
                              <div className={`num font-bold ${aboveBreakEven ? 'text-slate-900' : 'text-rose-600'}`}>{s.avgCupsPerDay} ly</div>
                              <div className="mt-1 ml-auto h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                                <div className={`h-full rounded-full ${aboveBreakEven ? 'bg-emerald-500' : 'bg-rose-500'}`} style={{ width: `${pctBar}%` }} />
                              </div>
                            </td>
                            <td className="num px-3 py-3 text-right font-semibold text-slate-900">{formatVnd(s.accumulatedRevenueVnd)}</td>
                            <td className="num px-3 py-3 text-right font-medium text-slate-700">{formatVnd(s.reserveFundBalanceVnd)}</td>
                            <td className="px-3 py-3">
                              {aboveBreakEven ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                  <CheckCircle2 className="h-3 w-3" /> Vượt hòa vốn
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                                  <AlertTriangle className="h-3 w-3" /> Bảo vệ lương
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-3 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveStoreCode(s.code);
                                  setDrawerStore(s);
                                }}
                                aria-label={`Xem chi tiết ${s.code}`}
                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-sky-700"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <CrmTablePagination page={pagedStores.page} pageSize={pagedStores.pageSize} totalItems={pagedStores.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
            </div>
          ) : (
            <div className="xl:col-span-2 grid grid-cols-1 gap-3 sm:grid-cols-2 content-start">
              {sortedStores.map((s) => {
                const aboveBreakEven = s.avgCupsPerDay >= 62;
                return (
                  <div
                    key={s.code}
                    onClick={() => setDrawerStore(s)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white p-4 transition hover:border-sky-300"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-bold text-sky-700">{s.code}</span>
                        <h3 className="mt-0.5 text-sm font-bold text-slate-900">{s.name}</h3>
                        <p className="text-[11px] text-slate-500">{s.district} · {FORMAT_LABELS[s.storeFormat]}</p>
                      </div>
                      {aboveBreakEven ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" /> Vượt 62 ly
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          <AlertTriangle className="h-3 w-3" /> Bảo vệ lương
                        </span>
                      )}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5 text-xs">
                      <div>
                        <div className="text-[11px] text-slate-400">Quản lý MP</div>
                        <div className="font-semibold text-slate-800">{s.managerName}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] text-slate-400">Công suất / Doanh thu</div>
                        <div className="num font-bold text-slate-900">{s.avgCupsPerDay} ly · {formatVnd(s.accumulatedRevenueVnd)}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-sky-600" /> Hàng Đợi Chờ Duyệt ({pendingApprovals.length})
              </h2>
              <Link to="/governance-ai" className="text-xs font-semibold text-sky-700 hover:underline">
                Mở tất cả
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {pendingApprovals.slice(0, 4).map((a) => (
                <Link
                  key={a.id}
                  to="/governance-ai"
                  className="block rounded-lg border border-slate-100 bg-slate-50 p-3 transition hover:border-sky-300 hover:bg-white"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-bold text-sky-700">{a.code} · {a.storeCode}</span>
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">PENDING</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-900">{a.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">Maker: {a.makerName}</div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-slate-600" /> Lộ Trình Mở Rộng 36 Tháng
            </h2>
            <div className="mt-3 space-y-2.5 text-xs">
              {[
                ['Tháng 1–6 (Kiểm chứng Unit Economics)', '3 / 3 xe', 100],
                ['Tháng 7–12 (Thử nghiệm Đồng sở hữu)', '12 / 10 xe', 100],
                ['Tháng 13–24 (Nhượng quyền nội bộ)', '12 / 30 xe', 40],
                ['Tháng 25–36 (Mở rộng theo cụm)', '12 / 100 xe', 12],
              ].map(([label, ratio, pct]) => (
                <div key={label}>
                  <div className="flex justify-between font-medium text-slate-700">
                    <span>{label}</span>
                    <strong className="num text-slate-900">{ratio}</strong>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-sky-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      )}

      <CreateStoreModal
        open={createOpen}
        existingCount={stores.length}
        onClose={(res) => {
          setCreateOpen(false);
          if (res?.ok) {
            setActiveStoreCode(res.storeCode);
            setToast(res);
          }
        }}
        actorProfile={activeProfile}
        onCreateStore={createStore}
      />

      <SlideOverDrawer
        open={Boolean(liveDrawerStore)}
        onClose={() => setDrawerStore(null)}
        title={liveDrawerStore ? `${liveDrawerStore.code} — ${liveDrawerStore.name}` : ''}
        subtitle={liveDrawerStore ? `${liveDrawerStore.district} · Quản lý: ${liveDrawerStore.managerName}` : ''}
        badge={liveDrawerStore?.legalStage === 'CO_OWNED_ENTITY' ? 'Đồng sở hữu' : 'Pilot chia lời'}
        entityKey={liveDrawerStore?.code || ''}
        storeEditable={liveDrawerStore}
        summaryText="Bấm tab Lịch Sử, Ghi Chú, Công Việc hoặc Chứng Từ để xem lịch sử sửa trường dữ liệu, giao việc và ghim hồ sơ pháp lý."
        fields={
          liveDrawerStore
            ? [
                { label: 'Loại hình cửa hàng', value: FORMAT_LABELS[liveDrawerStore.storeFormat] },
                { label: 'Vốn đầu tư ban đầu', value: formatVnd(liveDrawerStore.investedCapitalVnd) },
                { label: 'Định giá hiện tại', value: formatVnd(liveDrawerStore.currentValuationVnd) },
                { label: 'Quỹ dự phòng 30%', value: formatVnd(liveDrawerStore.reserveFundBalanceVnd) },
                { label: 'Sản lượng trung bình', value: `${liveDrawerStore.avgCupsPerDay} ly/ngày (Hòa vốn: 62)` },
                { label: 'Doanh thu lũy kế tháng', value: formatVnd(liveDrawerStore.accumulatedRevenueVnd) },
                { label: 'Quỹ lương cố định', value: formatVnd(liveDrawerStore.laborCostVnd) },
              ]
            : []
        }
      />
    </div>
  );
}
