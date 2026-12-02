import { useState } from 'react';
import { AlertCircle, CheckCircle2, Minus, MinusCircle, PackagePlus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { MENU_ITEMS, SHIFT_DEFINITIONS } from '../data/ecofSeedData';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { ensureStoreShifts } from '../context/ecofWorkspaceActions';
import { CrmTablePagination, SortableTh } from '../components/CrmTableControls';
import PosThreeShiftPanel from '../components/PosThreeShiftPanel';
import SavedViewTabs from '../components/SavedViewTabs';
import { exportRowsToCsv, paginateRows, sortRows } from '../utils/crmTableUtils';

const SHIFT_SLOT_STYLE = {
  MORNING: 'bg-amber-50 text-amber-800 border-amber-200',
  AFTERNOON: 'bg-sky-50 text-sky-800 border-sky-200',
  EVENING: 'bg-indigo-50 text-indigo-800 border-indigo-200',
};

const INVENTORY_CAT_LABEL = {
  INGREDIENT: 'Nguyên liệu & Bao bì',
  EQUIPMENT: 'Thiết bị chuẩn hóa',
};

export default function PosAndSupplyPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const {
    stores,
    inventory,
    shiftLogs,
    customSavedViews = {},
    sellPosOrder,
    selectPosShift,
    reopenPosShift,
    closeShiftToMonthlyDraft,
    restockFromHolding,
    recordInventoryWastage,
    saveCustomView,
    deleteCustomView,
  } = useEcofWorkspace();

  const [view, setView] = useState('pos');
  const [search, setSearch] = useState('');
  const [menuCategory, setMenuCategory] = useState('ALL');
  const [shiftStoreFilter, setShiftStoreFilter] = useState('ALL');
  const [shiftSlotFilter, setShiftSlotFilter] = useState('ALL');
  const [shiftStaffFilter, setShiftStaffFilter] = useState('ALL');
  const [supplyCategory, setSupplyCategory] = useState('ALL');
  const [supplyStockFilter, setSupplyStockFilter] = useState('ALL');
  const [supplyUnitFilter, setSupplyUnitFilter] = useState('ALL');
  const [activeCustomId, setActiveCustomId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'closedAt', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);

  const rawActiveStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const activeStore = ensureStoreShifts(rawActiveStore);
  const activeSlot = activeStore.shiftsToday?.[activeStore.activeShiftKey || 'AFTERNOON'];

  const menuCategories = [...new Set(MENU_ITEMS.map((m) => m.category))];
  const filteredMenu = MENU_ITEMS.filter(
    (m) =>
      (menuCategory === 'ALL' || m.category === menuCategory) &&
      (!search.trim() || `${m.name} ${m.category}`.toLowerCase().includes(search.toLowerCase())),
  );

  const shiftStores = [...new Set(shiftLogs.map((s) => s.storeCode))];
  const shiftStaffs = [...new Set(shiftLogs.map((s) => s.staffName))];
  const filteredShifts = shiftLogs.filter((sh) => {
    const q = search.trim().toLowerCase();
    const matchSearch = !q || `${sh.storeCode} ${sh.staffName} ${sh.shiftName}`.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (shiftStoreFilter !== 'ALL' && sh.storeCode !== shiftStoreFilter) return false;
    if (shiftSlotFilter !== 'ALL' && sh.shiftSlot !== shiftSlotFilter) return false;
    if (shiftStaffFilter !== 'ALL' && sh.staffName !== shiftStaffFilter) return false;
    return true;
  });

  const supplyUnits = [...new Set(inventory.map((i) => i.unit))];
  const filteredInventory = inventory.filter((i) => {
    const low = i.stockQty <= i.minAlertQty;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || `${i.sku} ${i.name} ${i.catalogVersion}`.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (supplyCategory !== 'ALL' && i.category !== supplyCategory) return false;
    if (supplyStockFilter === 'LOW' && !low) return false;
    if (supplyStockFilter === 'OK' && low) return false;
    if (supplyUnitFilter !== 'ALL' && i.unit !== supplyUnitFilter) return false;
    return true;
  });

  const addItem = (item) => {
    setCart((prev) => {
      const found = prev.find((l) => l.item.id === item.id);
      if (found) return prev.map((l) => (l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { item, qty: 1 }];
    });
  };

  const updateItemQty = (itemId, delta) => {
    setCart((prev) =>
      prev
        .map((l) => (l.item.id === itemId ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0),
    );
  };

  const resetAllFilters = () => {
    setSearch('');
    setMenuCategory('ALL');
    setShiftStoreFilter('ALL');
    setShiftSlotFilter('ALL');
    setShiftStaffFilter('ALL');
    setSupplyCategory('ALL');
    setSupplyStockFilter('ALL');
    setSupplyUnitFilter('ALL');
    setActiveCustomId(null);
    setPage(1);
  };

  const toggleSort = (key) => {
    setSortConfig((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  };

  const sortedShifts = sortRows(filteredShifts, sortConfig);
  const pagedShifts = paginateRows(sortedShifts, page, pageSize);

  const sortedInventory = sortRows(filteredInventory, sortConfig);
  const pagedInventory = paginateRows(sortedInventory, page, pageSize);

  const handleExportCsv = () => {
    if (view === 'shifts') {
      exportRowsToCsv(
        'ecof-lich-su-chot-ca.csv',
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'Cửa hàng', accessor: 'storeCode' },
          { header: 'Khung ca', accessor: 'shiftName' },
          { header: 'Nhân sự chốt ca', accessor: 'staffName' },
          { header: 'Số ly', accessor: 'cups' },
          { header: 'Doanh thu P&L (VNĐ)', accessor: 'revenueVnd' },
          { header: 'Thời gian chốt', accessor: 'closedAt' },
        ],
        sortedShifts,
      );
      setToast({ ok: true, message: `Đã xuất ${sortedShifts.length} ca bán ra file CSV.` });
    } else if (view === 'supply') {
      exportRowsToCsv(
        'ecof-kho-bom-holding.csv',
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'SKU', accessor: 'sku' },
          { header: 'Tên nguyên liệu', accessor: 'name' },
          { header: 'Phân loại', accessor: (r) => INVENTORY_CAT_LABEL[r.category] || r.category },
          { header: 'Tồn kho', accessor: 'stockQty' },
          { header: 'Đơn vị', accessor: 'unit' },
          { header: 'Giá công khai (VNĐ)', accessor: 'packPriceVnd' },
          { header: 'Phiên bản giá', accessor: 'catalogVersion' },
        ],
        sortedInventory,
      );
      setToast({ ok: true, message: `Đã xuất ${sortedInventory.length} mã vật tư ra file CSV.` });
    }
  };

  const cartTotal = cart.reduce((s, l) => s + l.item.priceVnd * l.qty, 0);
  const cartCups = cart.reduce((s, l) => s + l.qty, 0);

  const views = [
    { key: 'pos', label: 'Quầy Bán POS Lite', count: MENU_ITEMS.length },
    { key: 'shifts', label: 'Lịch Sử Chốt Ca', count: shiftLogs.length },
    { key: 'supply', label: 'Kho BOM, Thiết Bị & Giá Công Khai', count: inventory.length },
  ];

  const activeFilters =
    view === 'pos'
      ? [
          {
            key: 'menuCategory',
            label: 'Nhóm món',
            value: menuCategory,
            onChange: setMenuCategory,
            options: [{ value: 'ALL', label: 'Tất cả' }, ...menuCategories.map((c) => ({ value: c, label: c }))],
          },
        ]
      : view === 'shifts'
        ? [
            {
              key: 'shiftStore',
              label: 'Cửa hàng',
              value: shiftStoreFilter,
              onChange: setShiftStoreFilter,
              options: [{ value: 'ALL', label: 'Tất cả' }, ...shiftStores.map((c) => ({ value: c, label: c }))],
            },
            {
              key: 'shiftSlot',
              label: 'Khung ca',
              value: shiftSlotFilter,
              onChange: setShiftSlotFilter,
              options: [
                { value: 'ALL', label: 'Cả 3 ca' },
                ...SHIFT_DEFINITIONS.map((d) => ({ value: d.key, label: `${d.label} (${d.timeRange})` })),
              ],
            },
            {
              key: 'shiftStaff',
              label: 'Nhân sự',
              value: shiftStaffFilter,
              onChange: setShiftStaffFilter,
              options: [{ value: 'ALL', label: 'Tất cả' }, ...shiftStaffs.map((st) => ({ value: st, label: st }))],
            },
          ]
        : [
            {
              key: 'supplyCategory',
              label: 'Phân loại',
              value: supplyCategory,
              onChange: setSupplyCategory,
              options: [
                { value: 'ALL', label: 'Tất cả' },
                { value: 'INGREDIENT', label: 'Nguyên liệu & Bao bì' },
                { value: 'EQUIPMENT', label: 'Thiết bị chuẩn hóa' },
              ],
            },
            {
              key: 'supplyStock',
              label: 'Tồn kho',
              value: supplyStockFilter,
              onChange: setSupplyStockFilter,
              options: [
                { value: 'ALL', label: 'Tất cả' },
                { value: 'LOW', label: 'Sắp hết (Cần nhập)' },
                { value: 'OK', label: 'Đủ định mức' },
              ],
            },
            {
              key: 'supplyUnit',
              label: 'Đơn vị',
              value: supplyUnitFilter,
              onChange: setSupplyUnitFilter,
              options: [{ value: 'ALL', label: 'Tất cả' }, ...supplyUnits.map((u) => ({ value: u, label: u }))],
            },
          ];

  const currentResultCount =
    view === 'pos' ? filteredMenu.length : view === 'shifts' ? filteredShifts.length : filteredInventory.length;
  const currentTotalCount =
    view === 'pos' ? MENU_ITEMS.length : view === 'shifts' ? shiftLogs.length : inventory.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">POS Lite & Chuỗi Cung Ứng Minh Bạch ({activeStore.code})</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Vận hành đủ 3 ca Sáng · Chiều · Tối mỗi ngày, tự trừ tồn kho theo BOM và nhập hàng theo bảng giá công khai Holding.
          </p>
        </div>
      </div>

      <SavedViewTabs
        views={views}
        activeView={view}
        onSelectView={(k) => {
          setView(k);
          setActiveCustomId(null);
          setPage(1);
          setSortConfig({ key: k === 'supply' ? 'stockQty' : 'closedAt', dir: k === 'supply' ? 'asc' : 'desc' });
        }}
        customViews={customSavedViews.pos || []}
        activeCustomViewId={activeCustomId}
        onApplyCustomView={(cv) => {
          const s = cv.snapshot || {};
          if (s.view) setView(s.view);
          setShiftStoreFilter(s.shiftStoreFilter || 'ALL');
          setShiftSlotFilter(s.shiftSlotFilter || 'ALL');
          setSupplyCategory(s.supplyCategory || 'ALL');
          setSupplyStockFilter(s.supplyStockFilter || 'ALL');
          setSearch(s.search || '');
          setActiveCustomId(cv.id);
          setPage(1);
        }}
        onSaveCustomView={(name) => {
          const res = saveCustomView('pos', name, { view, shiftStoreFilter, shiftSlotFilter, supplyCategory, supplyStockFilter, search });
          if (res.ok) setActiveCustomId(res.id);
          setToast(res);
        }}
        onDeleteCustomView={(id) => {
          deleteCustomView('pos', id);
          if (activeCustomId === id) setActiveCustomId(null);
        }}
        searchValue={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder={
          view === 'pos'
            ? 'Tìm tên đồ uống...'
            : view === 'shifts'
              ? 'Tìm mã xe, khung ca, nhân sự...'
              : 'Tìm mã SKU, tên nguyên liệu...'
        }
        filters={activeFilters}
        onExportCsv={view === 'pos' ? undefined : handleExportCsv}
        onResetFilters={resetAllFilters}
        resultCount={currentResultCount}
        totalCount={currentTotalCount}
      />

      {toast && (
        <div className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-rose-600" />}
          <span>{toast.message}</span>
        </div>
      )}

      {view === 'pos' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <PosThreeShiftPanel
              store={activeStore}
              onSelectShift={(shiftKey) => setToast(selectPosShift(activeStoreCode, shiftKey))}
              onReopenShift={(shiftKey) => setToast(reopenPosShift(activeStoreCode, shiftKey, activeProfile.fullName))}
              onSimulateShiftSales={(shiftKey) => setToast(sellPosOrder(activeStoreCode, [{ item: MENU_ITEMS[1], qty: 40 }], shiftKey))}
              onCloseShift={(shiftKey) => setToast(closeShiftToMonthlyDraft(activeStoreCode, activeProfile.fullName, shiftKey))}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {filteredMenu.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addItem(item)}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-sky-500 hover:bg-sky-50/30"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{item.category}</span>
                    <span>COGS ~35%</span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900">{item.name}</div>
                  <div className="num mt-1 text-base font-bold text-sky-700">{formatVnd(item.priceVnd)}</div>
                  <div className="mt-2 text-[11px] text-slate-500">
                    BOM: {item.bom.beans}g hạt · {item.bom.milk}ml sữa · 1 ly
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <ShoppingBag className="h-4 w-4 text-sky-600" /> Hóa Đơn Quầy ({cartCups} ly)
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Ghi nhận vào: <strong className="text-sky-700">{activeSlot?.label || 'Ca Chiều'} ({activeSlot?.timeRange || '11:30–17:00'})</strong>
                  </p>
                </div>
                {cart.length > 0 && (
                  <button type="button" onClick={() => setCart([])} className="text-xs font-semibold text-rose-600 hover:underline">
                    Xóa hết
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-400">Chọn đồ uống bên trái để tạo đơn bán nhanh.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {cart.map((l) => (
                    <div key={l.item.id} className="flex items-center justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-800">{l.item.name}</div>
                        <div className="num text-xs text-slate-500">{formatVnd(l.item.priceVnd * l.qty)}</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateItemQty(l.item.id, -1)}
                          aria-label={`Giảm ${l.item.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="num w-6 text-center text-xs font-bold text-slate-900">{l.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateItemQty(l.item.id, 1)}
                          aria-label={`Tăng ${l.item.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCart((prev) => prev.filter((x) => x.item.id !== l.item.id))}
                          aria-label={`Xóa ${l.item.name}`}
                          className="ml-0.5 rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>Tổng thanh toán</span>
                <span className="num text-lg text-sky-700">{formatVnd(cartTotal)}</span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => {
                  const res = sellPosOrder(activeStoreCode, cart, activeStore.activeShiftKey);
                  setToast(res);
                  if (res.ok) setCart([]);
                }}
                className="mt-3 w-full rounded-lg bg-[#0A1628] py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
              >
                Thanh Toán & Tự Trừ Kho BOM
              </button>
            </div>
          </div>
        </div>
      )}

      {view === 'shifts' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <SortableTh label="Cửa hàng" sortKey="storeCode" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Khung ca bán" sortKey="shiftSlot" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Nhân sự chốt ca" sortKey="staffName" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Số ly" sortKey="cups" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Doanh thu đã đẩy P&L" sortKey="revenueVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Thời gian chốt" sortKey="closedAt" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedShifts.items.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-xs text-slate-500">
                      Không tìm thấy ca bán phù hợp.{' '}
                      <button type="button" onClick={resetAllFilters} className="font-semibold text-sky-700 underline">
                        Xóa bộ lọc
                      </button>
                    </td>
                  </tr>
                ) : (
                  pagedShifts.items.map((sh, idx) => (
                    <tr key={sh.id} className="hover:bg-slate-50">
                      <td className="num px-3 py-3 text-center text-slate-400">{pagedShifts.startIndex + idx}</td>
                      <td className="px-4 py-3 font-mono font-bold text-sky-700">{sh.storeCode}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${SHIFT_SLOT_STYLE[sh.shiftSlot] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                          {sh.shiftName}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{sh.staffName}</td>
                      <td className="num px-4 py-3 text-right font-bold text-slate-900">{sh.cups} ly</td>
                      <td className="num px-4 py-3 text-right font-semibold text-emerald-700">{formatVnd(sh.revenueVnd)}</td>
                      <td className="num px-4 py-3 text-slate-500">{sh.closedAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <CrmTablePagination page={pagedShifts.page} pageSize={pagedShifts.pageSize} totalItems={pagedShifts.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </div>
      )}

      {view === 'supply' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 text-xs text-slate-600">
            <span>
              Mọi đơn nhập nguyên liệu & thiết bị từ ECOF Holding áp dụng đúng <strong>Bảng giá công khai niêm yết (Mục 9 & 12)</strong>.
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <SortableTh label="SKU" sortKey="sku" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Nguyên liệu / Bao bì" sortKey="name" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Phân loại" sortKey="category" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Tồn kho" sortKey="stockQty" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Ngưỡng tối thiểu" sortKey="minAlertQty" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Giá Holding công khai" sortKey="packPriceVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <th className="px-4 py-3">Phiên bản giá</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedInventory.items.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-4 py-8 text-center text-xs text-slate-500">
                      Không tìm thấy nguyên liệu/thiết bị khớp bộ lọc.{' '}
                      <button type="button" onClick={resetAllFilters} className="font-semibold text-sky-700 underline">
                        Xóa bộ lọc
                      </button>
                    </td>
                  </tr>
                ) : (
                  pagedInventory.items.map((inv, idx) => {
                    const low = inv.stockQty <= inv.minAlertQty;
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="num px-3 py-3 text-center text-slate-400">{pagedInventory.startIndex + idx}</td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{inv.sku}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{inv.name}</td>
                        <td className="px-3 py-3">
                          <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                            {INVENTORY_CAT_LABEL[inv.category] || inv.category}
                          </span>
                        </td>
                        <td className="num px-4 py-3 text-right font-bold">
                          <span className={low ? 'text-rose-600' : 'text-emerald-700'}>
                            {inv.stockQty.toLocaleString('vi-VN')} {inv.unit}
                          </span>
                        </td>
                        <td className="num px-4 py-3 text-right text-slate-500">{inv.minAlertQty.toLocaleString('vi-VN')} {inv.unit}</td>
                        <td className="num px-4 py-3 font-medium">{formatVnd(inv.packPriceVnd)} / {inv.packSize} {inv.unit}</td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">{inv.catalogVersion}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setToast(recordInventoryWastage(inv.id, inv.packSize, 'Hao hụt pha chế / Hết hạn ca', activeProfile.fullName))}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <MinusCircle className="h-3.5 w-3.5" /> Báo hao hụt
                            </button>
                            <button
                              type="button"
                              onClick={() => setToast(restockFromHolding(inv.id, 2, activeProfile.fullName))}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                            >
                              <PackagePlus className="h-3.5 w-3.5" /> Nhập +2 gói
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <CrmTablePagination page={pagedInventory.page} pageSize={pagedInventory.pageSize} totalItems={pagedInventory.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </div>
      )}
    </div>
  );
}
