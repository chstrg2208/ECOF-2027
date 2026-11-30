import { useState } from 'react';
import { AlertCircle, CheckCircle2, PackagePlus, ShoppingBag, Trash2 } from 'lucide-react';
import { MENU_ITEMS } from '../data/ecofSeedData';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';

export default function PosAndSupplyPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, inventory, sellPosOrder, closeShiftToMonthlyDraft, restockFromHolding } = useEcofWorkspace();

  const [tab, setTab] = useState('pos');
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];

  const notify = (res) => setToast(res);

  const addItem = (item) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.item.id === item.id);
      if (existing) return prev.map((l) => (l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { item, qty: 1 }];
    });
  };

  const cartTotal = cart.reduce((s, l) => s + l.item.priceVnd * l.qty, 0);
  const cartCups = cart.reduce((s, l) => s + l.qty, 0);

  const handleCheckout = () => {
    const res = sellPosOrder(activeStoreCode, cart);
    notify(res);
    if (res.ok) setCart([]);
  };

  const handleQuick100Shift = () => {
    const milkCoffee = MENU_ITEMS[1];
    const res = sellPosOrder(activeStoreCode, [{ item: milkCoffee, qty: 100 }]);
    notify(res);
  };

  const breakEvenProgress = Math.min(100, Math.round((activeStore.openShiftCups / 62) * 100));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Luồng 1: POS Lite Quầy Xe & Kho Cung Ứng Holding ({activeStore.code})</h1>
          <p className="text-sm text-stone-500">
            Bán từng ly tự trừ tồn kho theo BOM, chốt ca đẩy doanh thu sang P&L tháng, và nhập hàng theo giá công khai Holding (Mục 9).
          </p>
        </div>
        <div className="flex rounded-lg border border-stone-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('pos')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${tab === 'pos' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
          >
            POS Bán Hàng & Chốt Ca
          </button>
          <button
            type="button"
            onClick={() => setTab('supply')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${tab === 'supply' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
          >
            Kho BOM & Giá Nhập Holding
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {toast.ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-rose-600" />}
          <span>{toast.message}</span>
        </div>
      )}

      {tab === 'pos' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-stone-500">Doanh thu ca đang mở (chưa chốt)</div>
                  <div className="text-lg font-bold text-amber-700">
                    {activeStore.openShiftCups} ly • {formatVnd(activeStore.openShiftRevenueVnd)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleQuick100Shift}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    + Giả lập bán nhanh 100 ly (2,2tr)
                  </button>
                  <button
                    type="button"
                    onClick={() => notify(closeShiftToMonthlyDraft(activeStoreCode, activeProfile.fullName))}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    Chốt Ca Đẩy Sang P&L Tháng
                  </button>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-stone-500">
                  <span>Tiến độ hòa vốn trong ngày (Mục tiêu 62 ly/ngày)</span>
                  <strong>{activeStore.openShiftCups} / 62 ly ({breakEvenProgress}%)</strong>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-stone-100">
                  <div className="h-full bg-amber-600 transition-all" style={{ width: `${breakEvenProgress}%` }} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {MENU_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addItem(item)}
                  className="rounded-xl border border-stone-200 bg-white p-4 text-left transition hover:border-amber-500 hover:shadow-xs"
                >
                  <div className="text-sm font-bold text-stone-900">{item.name}</div>
                  <div className="mt-1 text-base font-bold text-amber-700">{formatVnd(item.priceVnd)}</div>
                  <div className="mt-2 text-[11px] text-stone-500">
                    Định mức: {item.bom.beans}g hạt • {item.bom.milk}ml sữa • 1 ly
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5">
            <div>
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  <ShoppingBag className="h-4 w-4 text-amber-600" /> Hóa Đơn Đang Tạo ({cartCups} ly)
                </h2>
                {cart.length > 0 && (
                  <button type="button" onClick={() => setCart([])} className="text-xs text-rose-600 hover:underline">
                    Xóa hết
                  </button>
                )}
              </div>

              {cart.length === 0 ? (
                <p className="py-10 text-center text-xs text-stone-400">Chạm vào món bên trái để thêm vào đơn.</p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {cart.map((l) => (
                    <div key={l.item.id} className="flex items-center justify-between text-sm">
                      <div>
                        <div className="font-medium">{l.item.name}</div>
                        <div className="text-xs text-stone-500">
                          {l.qty} × {formatVnd(l.item.priceVnd)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCart((prev) => prev.filter((x) => x.item.id !== l.item.id))}
                        className="text-stone-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-stone-200 pt-4">
              <div className="flex justify-between text-sm font-bold">
                <span>Tổng thanh toán</span>
                <span className="text-lg text-amber-700">{formatVnd(cartTotal)}</span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={handleCheckout}
                className="mt-3 w-full rounded-lg bg-stone-900 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-40"
              >
                Thu Tiền & Tự Trừ Kho BOM
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-bold">Bảng Tồn Kho & Giá Cung Ứng Nội Bộ Công Khai (Mục 9)</h2>
              <p className="text-xs text-stone-500">
                Công bố phiên bản giá niêm yết công khai giữa ECOF Holding và Cửa hàng đồng sở hữu nhằm bảo vệ lợi nhuận cổ đông nhân viên.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3">Nguyên liệu / Bao bì</th>
                  <th className="px-5 py-3">Tồn kho hiện tại</th>
                  <th className="px-5 py-3">Giá Holding công khai</th>
                  <th className="px-5 py-3">Phiên bản giá</th>
                  <th className="px-5 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {inventory.map((inv) => {
                  const low = inv.stockQty <= inv.minAlertQty;
                  return (
                    <tr key={inv.id}>
                      <td className="px-5 py-3 font-medium">{inv.name}</td>
                      <td className="px-5 py-3">
                        <span className={`font-bold ${low ? 'text-rose-600' : 'text-emerald-700'}`}>
                          {inv.stockQty.toLocaleString('vi-VN')} {inv.unit}
                        </span>
                        {low && <span className="ml-2 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">Sắp hết</span>}
                      </td>
                      <td className="px-5 py-3">
                        {formatVnd(inv.packPriceVnd)} / {inv.packSize} {inv.unit}
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded bg-stone-100 px-2 py-0.5 text-xs font-mono text-stone-700">{inv.catalogVersion}</span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => notify(restockFromHolding(inv.id, 2, activeProfile.fullName))}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
                        >
                          <PackagePlus className="h-3.5 w-3.5" /> Nhập +2 gói
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
