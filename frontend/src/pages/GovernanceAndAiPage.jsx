import { useState } from 'react';
import { Bot, Check, Eye, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';

export default function GovernanceAndAiPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, inventory, approvals, auditLogs, decideApproval, restockFromHolding } = useEcofWorkspace();

  const [view, setView] = useState('pending');
  const [search, setSearch] = useState('');
  const [drawerTicket, setDrawerTicket] = useState(null);
  const [toast, setToast] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const lowStockItems = inventory.filter((i) => i.stockQty <= i.minAlertQty);
  const forecastedCups = Math.max(70, Math.round(activeStore.avgCupsPerDay * 1.12));

  const q = search.trim().toLowerCase();
  const filteredApprovals = approvals.filter((a) => {
    const matchText = !q || `${a.code} ${a.storeCode} ${a.title} ${a.makerName} ${a.evidenceRef}`.toLowerCase().includes(q);
    if (!matchText) return false;
    if (view === 'pending') return a.status === 'PENDING';
    if (view === 'approved') return a.status === 'APPROVED';
    return true;
  });

  const filteredLogs = auditLogs.filter((l) => !q || `${l.actor} ${l.action} ${l.evidenceRef}`.toLowerCase().includes(q));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Phê Duyệt Maker–Checker, Kiểm Toán & AI Business Advisor</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Mọi thay đổi vốn và chia lợi nhuận bắt buộc đính kèm chứng từ & người duyệt khác người tạo. AI chỉ tham mưu Read-Only (Mục 12).
        </p>
      </div>

      <SavedViewTabs
        views={[
          { key: 'pending', label: 'Chờ Phê Duyệt', count: approvals.filter((a) => a.status === 'PENDING').length },
          { key: 'all', label: 'Tất Cả Hồ Sơ', count: approvals.length },
          { key: 'approved', label: 'Đã Duyệt', count: approvals.filter((a) => a.status === 'APPROVED').length },
          { key: 'audit', label: 'Nhật Ký Kiểm Toán Hash', count: auditLogs.length },
          { key: 'ai', label: 'AI Business Advisor' },
        ]}
        activeView={view}
        onSelectView={setView}
        searchValue={view === 'ai' ? null : search}
        onSearchChange={view === 'ai' ? null : setSearch}
        searchPlaceholder="Tìm theo mã TK-2601, cửa hàng, Maker, chứng từ..."
      />

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      {(view === 'pending' || view === 'all' || view === 'approved') && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Mã & Cửa hàng</th>
                <th className="px-4 py-3">Nội dung đề xuất</th>
                <th className="px-4 py-3">Maker & Chứng từ</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Xử lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApprovals.map((item) => {
                const isSelf = item.makerKey === activeProfile.key;
                const isPending = item.status === 'PENDING';
                return (
                  <tr key={item.id} onClick={() => setDrawerTicket(item)} className="cursor-pointer hover:bg-sky-50/40">
                    <td className="px-4 py-3">
                      <div className="font-mono font-bold text-sky-700">{item.code}</div>
                      <div className="font-semibold text-slate-700">{item.storeCode}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{item.summary}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{item.makerName}</div>
                      <div className="font-mono text-[11px] text-slate-500">{item.evidenceRef}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          item.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : item.status === 'REJECTED' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      {isPending ? (
                        <div className="inline-flex flex-col items-end gap-1">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setToast(decideApproval(item.id, 'APPROVED', activeProfile))}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-500"
                            >
                              <Check className="h-3 w-3" /> Duyệt
                            </button>
                            <button
                              type="button"
                              onClick={() => setToast(decideApproval(item.id, 'REJECTED', activeProfile))}
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <X className="h-3 w-3" /> Từ chối
                            </button>
                          </div>
                          {isSelf && <span className="text-[10px] text-amber-700">Chặn tự duyệt (Maker == Checker)</span>}
                        </div>
                      ) : (
                        <button type="button" onClick={() => setDrawerTicket(item)} className="rounded p-1 text-slate-400 hover:text-sky-700">
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {view === 'audit' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Nhật Ký Kiểm Toán Bất Biến ({filteredLogs.length})
          </h2>
          <div className="space-y-2">
            {filteredLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs">
                <div>
                  <span className="font-mono text-slate-400">{log.timestamp}</span> · <strong>{log.actor}</strong>: {log.action}
                </div>
                <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700">{log.evidenceRef} | {log.hash}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'ai' && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Chốt chặn AI Read-Only (Mục 12):</strong> AI Business Advisor chỉ đọc dữ liệu POS/Kho để dự báo nhu cầu, gợi ý nhập kho và ca làm — không có quyền tự ý thay đổi tỷ lệ vốn hay phân phối lợi nhuận.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700">
                <Bot className="h-4 w-4" /> Dự báo nhu cầu tuần tới ({activeStore.code})
              </div>
              <div className="num mt-2 text-2xl font-bold text-slate-900">{forecastedCups} ly / ngày</div>
              <p className="mt-1 text-xs text-slate-600">Cao hơn mốc hòa vốn 62 ly/ngày (+{forecastedCups - 62} ly). Khung giờ cao điểm: 07:00–10:30.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-bold text-sky-700">Gợi ý xếp lịch ca làm việc</div>
              <div className="mt-2 text-2xl font-bold text-slate-900">2 Barista ca sáng</div>
              <p className="mt-1 text-xs text-slate-600">Giữ tổng quỹ lương trong mức {formatVnd(activeStore.laborCostVnd)}/tháng.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-bold text-sky-700">Đề xuất nhập kho ({lowStockItems.length} SKU thấp)</div>
              <div className="mt-2 space-y-2">
                {lowStockItems.length === 0 ? (
                  <p className="text-xs text-emerald-700">Tồn kho hiện tại an toàn cho 5 ngày tới.</p>
                ) : (
                  lowStockItems.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between text-xs">
                      <span>{inv.name} ({inv.stockQty} {inv.unit})</span>
                      <button
                        type="button"
                        onClick={() => setToast(restockFromHolding(inv.id, 1, `${activeProfile.fullName} (Theo AI)`))}
                        className="rounded bg-[#0A1628] px-2 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                      >
                        Nhập +1 gói
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <SlideOverDrawer
        open={Boolean(drawerTicket)}
        onClose={() => setDrawerTicket(null)}
        title={drawerTicket ? `${drawerTicket.code} — ${drawerTicket.title}` : ''}
        subtitle={drawerTicket ? `Cửa hàng ${drawerTicket.storeCode} · Tạo lúc ${drawerTicket.createdAt}` : ''}
        badge={drawerTicket?.status}
        entityKey={drawerTicket?.id || ''}
        summaryText={drawerTicket?.summary}
        fields={
          drawerTicket
            ? [
                { label: 'Loại hồ sơ', value: drawerTicket.requestType },
                { label: 'Người đề xuất (Maker)', value: drawerTicket.makerName },
                { label: 'Mã chứng từ đính kèm', value: drawerTicket.evidenceRef },
                { label: 'Người phê duyệt (Checker)', value: drawerTicket.checkerName || 'Chờ Holding Admin' },
              ]
            : []
        }
      />
    </div>
  );
}
