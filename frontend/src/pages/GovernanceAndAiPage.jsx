import { useState } from 'react';
import { Bot, Check, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';

export default function GovernanceAndAiPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, inventory, approvals, auditLogs, decideApproval, restockFromHolding } = useEcofWorkspace();

  const [tab, setTab] = useState('governance');
  const [toast, setToast] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const lowStockItems = inventory.filter((i) => i.stockQty <= i.minAlertQty * 1.6);
  const forecastedCups = Math.max(70, Math.round((activeStore.accumulatedCups / 26) * 1.12));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Luồng 5: Trung Tâm Phê Duyệt Maker–Checker & AI Advisor (Mục 12)</h1>
          <p className="text-sm text-stone-500">
            Người đề xuất không thể tự duyệt; mọi thay đổi vốn và chia lời lưu Audit Log bất biến. AI chỉ tham mưu Read-Only.
          </p>
        </div>
        <div className="flex rounded-lg border border-stone-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('governance')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${tab === 'governance' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
          >
            Phê Duyệt & Audit Log
          </button>
          <button
            type="button"
            onClick={() => setTab('ai')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${tab === 'ai' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
          >
            AI Business Advisor
          </button>
        </div>
      </div>

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      {tab === 'governance' ? (
        <div className="space-y-5">
          <div className="space-y-3">
            {approvals.map((item) => {
              const isSelfMaker = item.makerKey === activeProfile.key;
              const isPending = item.status === 'PENDING';
              return (
                <div key={item.id} className="rounded-xl border border-stone-200 bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-stone-900 px-2 py-0.5 text-[10px] font-bold text-amber-400">{item.storeCode}</span>
                        <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700">{item.requestType}</span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            item.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.status === 'REJECTED'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-stone-900">{item.title}</h3>
                      <p className="mt-1 text-xs text-stone-600">{item.summary}</p>
                      <div className="mt-2 text-xs text-stone-500">
                        Maker: <strong>{item.makerName}</strong> • Chứng từ: <span className="font-mono text-stone-800">{item.evidenceRef}</span> • {item.createdAt}
                      </div>
                    </div>

                    {isPending && (
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setToast(decideApproval(item.id, 'APPROVED', activeProfile))}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
                          >
                            <Check className="h-3.5 w-3.5" /> Phê Duyệt & Ghi Sổ
                          </button>
                          <button
                            type="button"
                            onClick={() => setToast(decideApproval(item.id, 'REJECTED', activeProfile))}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <X className="h-3.5 w-3.5" /> Từ Chối
                          </button>
                        </div>
                        {isSelfMaker && (
                          <span className="text-[11px] font-medium text-amber-700">
                            Bạn chính là Maker — hãy đổi sang vai Holding Admin ở thanh trên để kiểm tra nút Phê duyệt.
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Nhật Ký Kiểm Toán Bất Biến (Immutable Audit Log)
            </h2>
            <div className="mt-3 space-y-2">
              {auditLogs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-stone-50 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="font-mono text-stone-400">{log.timestamp}</span> • <strong>{log.actor}</strong>: {log.action}
                  </div>
                  <span className="rounded bg-stone-200 px-2 py-0.5 font-mono text-[10px] text-stone-700">
                    {log.evidenceRef} | {log.hash}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Chốt chặn AI Read-Only (Mục 12):</strong> AI Business Advisor chỉ đọc dữ liệu POS/Kho để dự báo nhu cầu, đề xuất nhập hàng và lịch ca — tuyệt đối không tự ghi sổ cổ phần hay chia lợi nhuận.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-700">
                <Bot className="h-4 w-4" /> Dự báo Nhu cầu Tuần Tới ({activeStore.code})
              </div>
              <div className="mt-2 text-2xl font-bold">{forecastedCups} ly / ngày</div>
              <p className="mt-1 text-xs text-stone-600">
                Cao hơn mốc hòa vốn (62 ly/ngày) +{forecastedCups - 62} ly. Dự kiến doanh thu tăng ~12% vào khung giờ sáng 07:00–10:30.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-bold uppercase text-amber-700">Đề Xuất Lịch Làm Việc</div>
              <div className="mt-2 text-2xl font-bold">2 Barista ca sáng</div>
              <p className="mt-1 text-xs text-stone-600">
                Khuyến nghị bố trí 2 nhân sự khung 06:30–10:30 và 1 nhân sự ca chiều để giữ chi phí nhân sự trong ngưỡng {formatVnd(activeStore.laborCostVnd)}/tháng.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-bold uppercase text-amber-700">Đề Xuất Nhập Kho Nguyên Liệu</div>
              <div className="mt-2 space-y-2">
                {lowStockItems.length === 0 ? (
                  <p className="text-xs text-emerald-700">Kho hiện tại đủ đáp ứng 5 ngày bán tiếp theo.</p>
                ) : (
                  lowStockItems.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between text-xs">
                      <span>{inv.name} (còn {inv.stockQty} {inv.unit})</span>
                      <button
                        type="button"
                        onClick={() => setToast(restockFromHolding(inv.id, 1, `${activeProfile.fullName} (Theo gợi ý AI)`))}
                        className="rounded bg-amber-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-amber-500"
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
    </div>
  );
}
