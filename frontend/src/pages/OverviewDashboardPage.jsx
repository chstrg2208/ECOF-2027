import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, BookOpen, Building2, CheckCircle2, Eye, Plus, ShieldCheck, Store } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import CreateStoreModal from '../components/CreateStoreModal';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';

const FORMAT_LABELS = { M1_CART: 'M1 Xe Cà Phê', M2_KIOSK: 'M2 Micro Kiosk', M3_STORE: 'M3 Community Store' };

export default function OverviewDashboardPage() {
  const { activeProfile, setActiveStoreCode } = useRoleDemo();
  const { stores, approvals, inventory, cellReplications, staffAcademy, createStore } = useEcofWorkspace();

  const [view, setView] = useState('all');
  const [search, setSearch] = useState('');
  const [drawerStore, setDrawerStore] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const filteredStores = stores.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || `${s.code} ${s.name} ${s.district} ${s.managerName}`.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (view === 'm1') return s.storeFormat === 'M1_CART';
    if (view === 'coowned') return s.legalStage === 'CO_OWNED_ENTITY';
    if (view === 'alert') return s.avgCupsPerDay < 62;
    return true;
  });

  const totalRevenue = stores.reduce((sum, s) => sum + s.accumulatedRevenueVnd, 0);
  const totalReserve = stores.reduce((sum, s) => sum + s.reserveFundBalanceVnd, 0);
  const pendingApprovals = approvals.filter((a) => a.status === 'PENDING');
  const lowStockCount = inventory.filter((i) => i.stockQty <= i.minAlertQty).length;
  const aboveBreakEvenPct = Math.round((stores.filter((s) => s.avgCupsPerDay >= 62).length / Math.max(1, stores.length)) * 100);
  const partnerRatePct = Math.round((staffAcademy.filter((st) => st.equityPct > 0).length / Math.max(1, staffAcademy.length)) * 100);
  const readySuccessors = staffAcademy.filter((st) => st.signedOff.filter(Boolean).length >= 7).length;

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

      <SavedViewTabs
        views={views}
        activeView={view}
        onSelectView={setView}
        searchValue={view === 'roadmap36m' ? null : search}
        onSearchChange={view === 'roadmap36m' ? null : setSearch}
        searchPlaceholder="Tìm theo mã (M1-HCM-001), tên xe, quận, Managing Partner..."
      />

      {view === 'roadmap36m' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Tỷ lệ cửa hàng vượt 62 ly/ngày</div>
              <div className="num mt-1 text-2xl font-bold text-emerald-700">{aboveBreakEvenPct}%</div>
              <div className="mt-1 text-xs text-slate-500">{stores.filter((s) => s.avgCupsPerDay >= 62).length} / {stores.length} điểm có lãi</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Tỷ lệ nhân sự có cổ phần</div>
              <div className="num mt-1 text-2xl font-bold text-sky-700">{partnerRatePct}%</div>
              <div className="mt-1 text-xs text-slate-500">Gắn bó dài hạn theo Mục 14</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Ứng viên sẵn sàng kế nhiệm</div>
              <div className="num mt-1 text-2xl font-bold text-slate-900">{readySuccessors} người</div>
              <div className="mt-1 text-xs text-slate-500">Đạt từ 7/8 chứng chỉ Academy trở lên</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="text-xs text-slate-500">Số điểm bán hiện hữu</div>
              <div className="num mt-1 text-2xl font-bold text-slate-900">{stores.length} / 30</div>
              <div className="mt-1 text-xs text-slate-500">Tiến độ Giai đoạn 3 (Tháng 13–24)</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { phase: 'Tháng 1–6 (GĐ 1)', target: 3, title: 'Kiểm chứng Unit Economics', desc: 'Tối ưu 62 ly/ngày, chuẩn hóa xe M1 60 triệu và BOM kho.' },
              { phase: 'Tháng 7–12 (GĐ 2)', target: 10, title: 'Thử nghiệm Đồng sở hữu', desc: 'Vận hành quỹ dự phòng 30%, chia 70% và Academy 8 năng lực.' },
              { phase: 'Tháng 13–24 (GĐ 3)', target: 30, title: 'Nhân bản tế bào nội bộ', desc: 'Tách tế bào khi có kế nhiệm 8/8, nâng cấp M2 Kiosk & M3 Store.' },
              { phase: 'Tháng 25–36 (GĐ 4)', target: 100, title: 'Mở rộng theo cụm (Area)', desc: 'Phát triển cụm 100 điểm bán do Area Partner điều hành.' },
            ].map((item) => {
              const pct = Math.min(100, Math.round((stores.length / item.target) * 100));
              return (
                <div key={item.phase} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-700">
                    <span>{item.phase}</span>
                    <span className="num">{Math.min(stores.length, item.target)} / {item.target} xe</span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-slate-900">{item.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white xl:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Mã & Điểm Bán</th>
                  <th className="px-3 py-3">Loại</th>
                  <th className="px-3 py-3">Quản Lý</th>
                  <th className="px-3 py-3 text-right">Ly/Ngày</th>
                  <th className="px-3 py-3 text-right">Doanh Thu Tháng</th>
                  <th className="px-3 py-3">Trạng Thái</th>
                  <th className="px-3 py-3 text-right">Xem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStores.map((s) => {
                  const aboveBreakEven = s.avgCupsPerDay >= 62;
                  return (
                    <tr
                      key={s.code}
                      onClick={() => setDrawerStore(s)}
                      className="cursor-pointer transition hover:bg-sky-50/50"
                    >
                      <td className="px-4 py-3">
                        <div className="font-mono text-[11px] font-bold text-sky-700">{s.code}</div>
                        <div className="font-semibold text-slate-900">{s.name}</div>
                        <div className="text-[11px] text-slate-500">{s.district}</div>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{FORMAT_LABELS[s.storeFormat]}</td>
                      <td className="px-3 py-3 font-medium text-slate-800">{s.managerName}</td>
                      <td className="px-3 py-3 text-right font-bold">
                        <span className={aboveBreakEven ? 'text-slate-900' : 'text-rose-600'}>{s.avgCupsPerDay}</span>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-900">{formatVnd(s.accumulatedRevenueVnd)}</td>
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
                })}
              </tbody>
            </table>
          </div>
        </div>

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
        open={Boolean(drawerStore)}
        onClose={() => setDrawerStore(null)}
        title={drawerStore ? `${drawerStore.code} — ${drawerStore.name}` : ''}
        subtitle={drawerStore ? `${drawerStore.district} · Quản lý: ${drawerStore.managerName}` : ''}
        badge={drawerStore?.legalStage === 'CO_OWNED_ENTITY' ? 'Đồng sở hữu' : 'Pilot chia lời'}
        entityKey={drawerStore?.code || ''}
        summaryText="Bấm tab Dòng Hoạt Động hoặc Ghi Chú để xem nhật ký chốt ca, kiểm toán và thêm ghi chú vận hành trực tiếp cho cửa hàng này."
        fields={
          drawerStore
            ? [
                { label: 'Loại hình cửa hàng', value: FORMAT_LABELS[drawerStore.storeFormat] },
                { label: 'Vốn đầu tư ban đầu', value: formatVnd(drawerStore.investedCapitalVnd) },
                { label: 'Định giá hiện tại', value: formatVnd(drawerStore.currentValuationVnd) },
                { label: 'Quỹ dự phòng 30%', value: formatVnd(drawerStore.reserveFundBalanceVnd) },
                { label: 'Sản lượng trung bình', value: `${drawerStore.avgCupsPerDay} ly/ngày (Hòa vốn: 62)` },
                { label: 'Doanh thu lũy kế tháng', value: formatVnd(drawerStore.accumulatedRevenueVnd) },
                { label: 'Quỹ lương cố định', value: formatVnd(drawerStore.laborCostVnd) },
              ]
            : []
        }
      />
    </div>
  );
}
