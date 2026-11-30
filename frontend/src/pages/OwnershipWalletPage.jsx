import { useState } from 'react';
import { Lock, Send, ShieldAlert, Unlock } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';

export default function OwnershipWalletPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, capTables, ledgerEntries, submitApprovalProposal } = useEcofWorkspace();

  const [tab, setTab] = useState('captable');
  const [mechanism, setMechanism] = useState('DIRECT_INVESTMENT');
  const [pctAmount, setPctAmount] = useState(1);
  const [evidenceRef, setEvidenceRef] = useState('PAYOS-QR-20261130');
  const [toast, setToast] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const accounts = capTables[activeStoreCode] || [];
  const storeLedger = ledgerEntries.filter((e) => e.storeCode === activeStoreCode);
  const isAssociate = activeProfile.key === 'ASSOCIATE';

  const cashNeeded = Math.round((activeStore.currentValuationVnd * pctAmount) / 100);
  const myAcc = accounts.find((a) => a.userKey === activeProfile.key);

  const handleSubmitEquity = () => {
    if (isAssociate) {
      setToast({ ok: false, message: 'Cấp Associate hưởng lương độc lập, chưa đủ điều kiện mở Ví cổ phần (cần lên Barista Partner).' });
      return;
    }
    const matchingNote = mechanism === 'PROFIT_REINVESTMENT' ? ' (+Matching đối ứng theo chính sách)' : '';
    const res = submitApprovalProposal({
      storeCode: activeStoreCode,
      requestType: mechanism === 'DIRECT_INVESTMENT' ? 'EQUITY_DIRECT_BUY' : 'EQUITY_GRANT',
      title: `${activeProfile.fullName} đề xuất ${mechanism} (+${pctAmount}%)${matchingNote}`,
      summary: `Chuyển +${pctAmount}% Vested từ Holding sang ${activeProfile.fullName} • Giá trị ${formatVnd(cashNeeded)}`,
      makerProfile: activeProfile,
      evidenceRef,
      payload: {
        mechanism,
        targetUserKey: activeProfile.key,
        pctDelta: pctAmount,
        cashVnd: mechanism === 'SWEAT_EQUITY' ? 0 : cashNeeded,
      },
    });
    setToast(res);
  };

  const handleSubmitBuyback = () => {
    if (!myAcc || myAcc.vestedPercentage <= 0) {
      setToast({ ok: false, message: 'Tài khoản hiện tại chưa có cổ phần Vested để tạo hồ sơ mua lại.' });
      return;
    }
    const buybackValue = Math.round((activeStore.currentValuationVnd * myAcc.vestedPercentage) / 100);
    const res = submitApprovalProposal({
      storeCode: activeStoreCode,
      requestType: 'LEAVER_BUYBACK',
      title: `Hồ sơ Nghỉ việc & Mua lại vốn (Good Leaver) — ${activeProfile.fullName}`,
      summary: `Mua lại ${myAcc.vestedPercentage}% Vested trị giá ${formatVnd(buybackValue)}; thu hồi ${myAcc.unvestedPercentage}% Unvested về Pool.`,
      makerProfile: activeProfile,
      evidenceRef: `BUYBACK-CONTRACT-${activeStore.code}`,
      payload: { targetUserKey: activeProfile.key, cashVnd: buybackValue },
    });
    setToast(res);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Luồng 3: Cap-Table 60/20/15/5 & Ví Cổ Phần ({activeStore.code})</h1>
          <p className="text-sm text-stone-500">
            Định giá cửa hàng: <strong>{formatVnd(activeStore.currentValuationVnd)}</strong> • 1% cổ phần ={' '}
            <strong>{formatVnd(activeStore.currentValuationVnd / 100)}</strong>
          </p>
        </div>
        <div className="flex rounded-lg border border-stone-200 bg-white p-1">
          {[
            ['captable', 'Cap-Table & Sổ Cái'],
            ['accumulate', '5 Cơ Chế Tích Lũy Vốn'],
            ['protection', 'Nghỉ Việc / Bảo Vệ Vốn (Mục 13)'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold ${tab === k ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          <strong>Miễn trừ pháp lý (Mục 6):</strong> Employee Ownership Account là sổ theo dõi nội bộ; mọi giao dịch đều gửi qua Trung tâm Phê duyệt Maker–Checker kèm hợp đồng mới có hiệu lực ghi sổ.
        </span>
      </div>

      {tab === 'captable' && (
        <div className="space-y-5">
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3">
              <h2 className="text-sm font-bold">Cơ cấu Vốn Hiện Tại (Tổng Vested = {accounts.reduce((s, a) => s + a.vestedPercentage, 0).toFixed(2)}%)</h2>
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">Bảo toàn 100%</span>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500">
                <tr>
                  <th className="px-5 py-3">Chủ thể</th>
                  <th className="px-5 py-3">Đã Vest</th>
                  <th className="px-5 py-3">Chờ Vest</th>
                  <th className="px-5 py-3">Giá trị ước tính</th>
                  <th className="px-5 py-3">Lợi nhuận đã nhận</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="px-5 py-3 font-medium">{acc.holderLabel}</td>
                    <td className="px-5 py-3 font-bold text-emerald-700">
                      <span className="inline-flex items-center gap-1"><Unlock className="h-3.5 w-3.5" /> {acc.vestedPercentage}%</span>
                    </td>
                    <td className="px-5 py-3 text-amber-700">
                      <span className="inline-flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> {acc.unvestedPercentage}%</span>
                    </td>
                    <td className="px-5 py-3">{formatVnd((activeStore.currentValuationVnd * acc.vestedPercentage) / 100)}</td>
                    <td className="px-5 py-3 font-semibold">{formatVnd(acc.totalProfitReceivedVnd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-sm font-bold">Lịch Sử Sổ Cái Cổ Phần Append-Only</h2>
            <div className="mt-3 space-y-2">
              {storeLedger.map((entry) => (
                <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-100 bg-stone-50 px-4 py-2.5 text-xs">
                  <div>
                    <span className="rounded bg-stone-900 px-2 py-0.5 font-mono text-[10px] text-amber-400">{entry.mechanism}</span>
                    <strong className="ml-2 text-stone-800">{entry.actor}</strong>
                    <span className="ml-2 text-stone-500">• Chứng từ: {entry.evidenceRef}</span>
                  </div>
                  <div className="font-semibold text-emerald-700">
                    Vested: {entry.deltaVestedPct >= 0 ? `+${entry.deltaVestedPct}` : entry.deltaVestedPct}% • {formatVnd(entry.cashVnd)} ({entry.date})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'accumulate' && (
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-base font-bold">Tạo Đề Xuất Góp Vốn / Tích Lũy Quyền Sở Hữu</h2>
          {isAssociate ? (
            <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-5 text-sm text-stone-700">
              <strong>Tài khoản đang ở cấp Associate ({activeProfile.fullName}):</strong> Theo Mục 1 & Mục 7, bạn nhận đủ lương cứng <strong>{formatVnd(activeProfile.baseSalaryVnd)}</strong> độc lập và <strong>không bắt buộc góp vốn</strong>. Khi thi đạt chứng nhận lên <strong>Barista Partner</strong>, Ví cổ phần sẽ tự động mở khóa.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block text-sm">
                <span className="text-xs font-medium text-stone-600">Chọn cơ chế tích lũy (Mục 6)</span>
                <select
                  value={mechanism}
                  onChange={(e) => setMechanism(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                >
                  <option value="DIRECT_INVESTMENT">Direct Investment — Tự nguyện mua thêm vốn theo định giá</option>
                  <option value="PROFIT_REINVESTMENT">Profit Reinvestment — Lấy tiền lời mua tiếp (+Matching)</option>
                  <option value="SWEAT_EQUITY">Sweat Equity — Đề xuất thưởng cổ phần theo hiệu suất</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-xs font-medium text-stone-600">Tỷ lệ % đề xuất chuyển giao</span>
                <input
                  type="number"
                  min="0.5"
                  max="5"
                  step="0.5"
                  value={pctAmount}
                  onChange={(e) => setPctAmount(Number(e.target.value) || 0.5)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block text-sm">
                <span className="text-xs font-medium text-stone-600">Mã chứng từ / Giao dịch PayOS QR *</span>
                <input
                  type="text"
                  value={evidenceRef}
                  onChange={(e) => setEvidenceRef(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm font-mono"
                />
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleSubmitEquity}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-500"
                >
                  <Send className="h-4 w-4" /> Gửi Duyệt ({mechanism === 'SWEAT_EQUITY' ? '0đ' : formatVnd(cashNeeded)})
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'protection' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-base font-bold">1. Nghỉ việc / Chuyển cửa hàng (Buyback Minh Bạch — Mục 13)</h2>
            <p className="mt-1 text-xs text-stone-600">
              Khi nhân viên nghỉ việc hợp lệ, phần Vested được công ty mua lại theo đúng định giá công khai tại thời điểm thanh lý; phần Unvested thu hồi về Pool theo thỏa thuận.
            </p>
            <div className="mt-4 rounded-lg bg-stone-50 p-3 text-xs">
              Tài khoản: <strong>{activeProfile.fullName}</strong> • Đang nắm <strong>{myAcc?.vestedPercentage || 0}% Vested</strong> (Ước tính{' '}
              <strong>{formatVnd(((myAcc?.vestedPercentage || 0) * activeStore.currentValuationVnd) / 100)}</strong>)
            </div>
            <button
              type="button"
              onClick={handleSubmitBuyback}
              className="mt-4 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              Tạo Hồ Sơ Mua Lại Vốn Gửi Duyệt
            </button>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-base font-bold">2. Quy tắc Gọi Thêm Vốn & Chống Pha Loãng</h2>
            <p className="mt-1 text-xs text-stone-600">
              Khi cửa hàng cần nâng cấp thành M2/M3: hệ thống công khai nhu cầu vốn, mở quyền mua thêm ưu tiên theo tỷ lệ đang giữ và công bố rõ tỷ lệ pha loãng nếu không góp thêm.
            </p>
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
              <strong>Bảo vệ tranh chấp:</strong> Mọi điều chỉnh định giá hoặc đóng cửa hàng đều xuất trọn bộ Audit Log & Chứng từ cho kiểm tra độc lập.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
