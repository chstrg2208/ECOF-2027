import { useState } from 'react';
import { AlertCircle, CheckCircle2, Minus, MinusCircle, PackagePlus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { MENU_ITEMS } from '../data/ecofSeedData';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import SavedViewTabs from '../components/SavedViewTabs';

export default function PosAndSupplyPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, inventory, shiftLogs, sellPosOrder, closeShiftToMonthlyDraft, restockFromHolding, recordInventoryWastage } = useEcofWorkspace();

  const [view, setView] = useState('pos');
  const [supplyCategory, setSupplyCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const filteredInventory = inventory.filter(
    (i) =>
      (supplyCategory === 'ALL' || i.category === supplyCategory) &&
      (!search.trim() || `${i.sku} ${i.name}`.toLowerCase().includes(search.toLowerCase())),
  );
  const filteredShifts = shiftLogs.filter((sh) => !search.trim() || `${sh.storeCode} ${sh.staffName} ${sh.shiftName}`.toLowerCase().includes(search.toLowerCase()));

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

  const cartTotal = cart.reduce((s, l) => s + l.item.priceVnd * l.qty, 0);
  const cartCups = cart.reduce((s, l) => s + l.qty, 0);
  const breakEvenPct = Math.min(100, Math.round((activeStore.openShiftCups / 62) * 100));

  const views = [
    { key: 'pos', label: 'Quầy Bán POS Lite', count: MENU_ITEMS.length },
    { key: 'shifts', label: 'Lịch Sử Chốt Ca', count: shiftLogs.length },
    { key: 'supply', label: 'Kho BOM, Thiết Bị & Giá Công Khai', count: inventory.length },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">POS Lite & Chuỗi Cung Ứng Minh Bạch ({activeStore.code})</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Bán đơn tự trừ tồn kho theo định mức BOM, chốt ca đẩy doanh thu sang P&L và nhập hàng theo bảng giá công khai Holding.
          </p>
        </div>
      </div>

      <SavedViewTabs
        views={views}
        activeView={view}
        onSelectView={setView}
        searchValue={view === 'pos' ? null : search}
        onSearchChange={view === 'pos' ? null : setSearch}
        searchPlaceholder="Tìm mã SKU, tên nguyên liệu hoặc ca bán..."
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
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-slate-500">Doanh thu ca đang mở tại {activeStore.code}</div>
                  <div className="num mt-0.5 text-lg font-bold text-slate-900">
                    {activeStore.openShiftCups} ly · {formatVnd(activeStore.openShiftRevenueVnd)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setToast(sellPosOrder(activeStoreCode, [{ item: MENU_ITEMS[1], qty: 100 }]))}
                    className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                  >
                    + Giả lập ca 100 ly (2,2tr)
                  </button>
                  <button
                    type="button"
                    onClick={() => setToast(closeShiftToMonthlyDraft(activeStoreCode, activeProfile.fullName))}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    Chốt Ca Sang P&L Tháng
                  </button>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Tiến độ hòa vốn ngày (Mục tiêu 62 ly/ngày)</span>
                  <strong className="num text-slate-800">{activeStore.openShiftCups} / 62 ly ({breakEvenPct}%)</strong>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-sky-600 transition-all" style={{ width: `${breakEvenPct}%` }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {MENU_ITEMS.map((item) => (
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
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ShoppingBag className="h-4 w-4 text-sky-600" /> Hóa Đơn Quầy ({cartCups} ly)
                </h2>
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
                  const res = sellPosOrder(activeStoreCode, cart);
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
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Cửa hàng</th>
                <th className="px-4 py-3">Ca bán</th>
                <th className="px-4 py-3">Nhân sự chốt ca</th>
                <th className="px-4 py-3 text-right">Số ly</th>
                <th className="px-4 py-3 text-right">Doanh thu đã đẩy P&L</th>
                <th className="px-4 py-3">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredShifts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-xs text-slate-500">
                    Không tìm thấy ca bán phù hợp.{' '}
                    <button type="button" onClick={() => setSearch('')} className="font-semibold text-sky-700 underline">
                      Xóa bộ lọc
                    </button>
                  </td>
                </tr>
              ) : (
                filteredShifts.map((sh) => (
                  <tr key={sh.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-sky-700">{sh.storeCode}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{sh.shiftName}</td>
                    <td className="px-4 py-3 text-slate-700">{sh.staffName}</td>
                    <td className="px-4 py-3 text-right font-bold">{sh.cups} ly</td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700">{formatVnd(sh.revenueVnd)}</td>
                    <td className="px-4 py-3 text-slate-500">{sh.closedAt}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {view === 'supply' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 text-xs text-slate-600">
            <span>
              Mọi đơn nhập nguyên liệu & thiết bị từ ECOF Holding áp dụng đúng <strong>Bảng giá công khai niêm yết (Mục 9 & 12)</strong>.
            </span>
            <div className="inline-flex gap-1.5">
              {[
                ['ALL', `Tất cả (${inventory.length})`],
                ['INGREDIENT', `Nguyên liệu & Bao bì (${inventory.filter((i) => i.category === 'INGREDIENT').length})`],
                ['EQUIPMENT', `Thiết bị chuẩn hóa (${inventory.filter((i) => i.category === 'EQUIPMENT').length})`],
              ].map(([catKey, catLabel]) => (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setSupplyCategory(catKey)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    supplyCategory === catKey ? 'border-sky-600 bg-sky-50 text-sky-800' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {catLabel}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Nguyên liệu / Bao bì</th>
                  <th className="px-4 py-3 text-right">Tồn kho</th>
                  <th className="px-4 py-3 text-right">Ngưỡng tối thiểu</th>
                  <th className="px-4 py-3">Giá Holding công khai</th>
                  <th className="px-4 py-3">Phiên bản giá</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-xs text-slate-500">
                      Không tìm thấy nguyên liệu/thiết bị khớp bộ lọc.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          setSupplyCategory('ALL');
                        }}
                        className="font-semibold text-sky-700 underline"
                      >
                        Xóa bộ lọc
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((inv) => {
                    const low = inv.stockQty <= inv.minAlertQty;
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{inv.sku}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{inv.name}</td>
                        <td className="px-4 py-3 text-right font-bold">
                          <span className={low ? 'text-rose-600' : 'text-emerald-700'}>
                            {inv.stockQty.toLocaleString('vi-VN')} {inv.unit}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-500">{inv.minAlertQty.toLocaleString('vi-VN')} {inv.unit}</td>
                        <td className="px-4 py-3 font-medium">{formatVnd(inv.packPriceVnd)} / {inv.packSize} {inv.unit}</td>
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
        </div>
      )}
    </div>
  );
}
