import { useState } from 'react';
import { Eye, Lock, Send, ShieldAlert, Unlock } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';

const HOLDER_BAR_COLORS = {
  HOLDING_COMPANY: 'bg-[#0A1628]',
  MANAGING_PARTNER: 'bg-sky-600',
  STORE_EMPLOYEE: 'bg-emerald-600',
  UNALLOCATED_TALENT_POOL: 'bg-amber-500',
};

export default function OwnershipWalletPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, capTables, ledgerEntries, submitApprovalProposal } = useEcofWorkspace();

  const [view, setView] = useState('captable');
  const [search, setSearch] = useState('');
  const [mechanism, setMechanism] = useState('DIRECT_INVESTMENT');
  const [pctAmount, setPctAmount] = useState(1);
  const [evidenceRef, setEvidenceRef] = useState('PAYOS-QR-20261130');
  const [toast, setToast] = useState(null);
  const [drawerItem, setDrawerItem] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const accounts = capTables[activeStoreCode] || [];
  const isAssociate = activeProfile.key === 'ASSOCIATE';

  const q = search.trim().toLowerCase();
  const filteredLedger = ledgerEntries.filter(
    (e) => !q || `${e.storeCode} ${e.mechanism} ${e.actor} ${e.evidenceRef}`.toLowerCase().includes(q),
  );

  const cashNeeded = Math.round((activeStore.currentValuationVnd * pctAmount) / 100);
  const myAcc = accounts.find((a) => a.userKey === activeProfile.key);

  const handleSubmitEquity = () => {
    if (isAssociate) {
      setToast({ ok: false, message: 'Cấp Associate hưởng lương độc lập, chưa đủ điều kiện mở Ví cổ phần.' });
      return;
    }
    const res = submitApprovalProposal({
      storeCode: activeStoreCode,
      requestType: mechanism === 'DIRECT_INVESTMENT' ? 'EQUITY_DIRECT_BUY' : 'EQUITY_GRANT',
      title: `${activeProfile.fullName} đề xuất ${mechanism} (+${pctAmount}%)`,
      summary: `Chuyển +${pctAmount}% Vested từ Holding sang ${activeProfile.fullName} • Giá trị ${formatVnd(cashNeeded)}`,
      makerProfile: activeProfile,
      evidenceRef,
      payload: { mechanism, targetUserKey: activeProfile.key, pctDelta: pctAmount, cashVnd: mechanism === 'SWEAT_EQUITY' ? 0 : cashNeeded },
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
      title: `Hồ sơ Nghỉ việc & Mua lại vốn — ${activeProfile.fullName}`,
      summary: `Mua lại ${myAcc.vestedPercentage}% Vested trị giá ${formatVnd(buybackValue)}; thu hồi ${myAcc.unvestedPercentage}% Unvested.`,
      makerProfile: activeProfile,
      evidenceRef: `BUYBACK-CONTRACT-${activeStore.code}`,
      payload: { targetUserKey: activeProfile.key, cashVnd: buybackValue },
    });
    setToast(res);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Cap-Table 60/20/15/5 & Sổ Cái Đồng Sở Hữu ({activeStore.code})</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Định giá cửa hàng: <strong className="num text-slate-900">{formatVnd(activeStore.currentValuationVnd)}</strong> · 1% cổ phần ={' '}
          <strong className="num text-sky-700">{formatVnd(activeStore.currentValuationVnd / 100)}</strong>
        </p>
      </div>

      <SavedViewTabs
        views={[
          { key: 'captable', label: 'Cap-Table Cửa Hàng', count: accounts.length },
          { key: 'ledger', label: 'Sổ Cái Giao Dịch', count: ledgerEntries.length },
          { key: 'accumulate', label: '5 Cơ Chế Tích Lũy Vốn' },
          { key: 'protection', label: 'Mua Lại Vốn & Pha Loãng (Mục 13)' },
        ]}
        activeView={view}
        onSelectView={setView}
        searchValue={view === 'ledger' ? search : null}
        onSearchChange={view === 'ledger' ? setSearch : null}
        searchPlaceholder="Tìm theo cửa hàng, cơ chế, nhân sự hoặc mã chứng từ..."
      />

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          <strong>Miễn trừ pháp lý (Mục 6):</strong> Employee Ownership Account là sổ theo dõi nội bộ; dữ liệu trên hệ thống không thay thế hồ sơ pháp lý chứng minh quyền sở hữu.
        </span>
      </div>

      {view === 'captable' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Phân bổ tỷ lệ Vested ({accounts.reduce((s, a) => s + a.vestedPercentage, 0).toFixed(2)}%)</span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">Bảo toàn tổng = 100.00%</span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  title={`${acc.holderLabel}: ${acc.vestedPercentage}%`}
                  className={`${HOLDER_BAR_COLORS[acc.holderType] || 'bg-slate-400'} transition-all`}
                  style={{ width: `${acc.vestedPercentage}%` }}
                />
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Chủ thể sở hữu</th>
                  <th className="px-4 py-3">Nhóm</th>
                  <th className="px-4 py-3 text-right">Đã Vest</th>
                  <th className="px-4 py-3 text-right">Chờ Vest</th>
                  <th className="px-4 py-3 text-right">Giá trị ước tính</th>
                  <th className="px-4 py-3 text-right">Lợi nhuận đã nhận</th>
                  <th className="px-4 py-3 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((acc) => (
                  <tr
                    key={acc.id}
                    onClick={() =>
                      setDrawerItem({
                        title: acc.holderLabel,
                        subtitle: `${activeStore.code} · ${acc.holderType}`,
                        badge: `${acc.vestedPercentage}% Vested`,
                        entityKey: activeStore.code,
                        fields: [
                          { label: 'Tỷ lệ đã xác lập (Vested)', value: `${acc.vestedPercentage}%` },
                          { label: 'Quyền chờ xác lập (Unvested)', value: `${acc.unvestedPercentage}%` },
                          { label: 'Giá trị vốn ước tính', value: formatVnd((activeStore.currentValuationVnd * acc.vestedPercentage) / 100) },
                          { label: 'Lợi nhuận đã chia lũy kế', value: formatVnd(acc.totalProfitReceivedVnd) },
                        ],
                      })
                    }
                    className="cursor-pointer hover:bg-sky-50/50"
                  >
                    <td className="px-5 py-3 font-semibold text-slate-900">{acc.holderLabel}</td>
                    <td className="px-4 py-3 text-slate-500">{acc.holderType}</td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-700">
                      <span className="inline-flex items-center gap-1"><Unlock className="h-3.5 w-3.5" /> {acc.vestedPercentage}%</span>
                    </td>
                    <td className="px-4 py-3 text-right text-amber-700">
                      <span className="inline-flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> {acc.unvestedPercentage}%</span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium">{formatVnd((activeStore.currentValuationVnd * acc.vestedPercentage) / 100)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatVnd(acc.totalProfitReceivedVnd)}</td>
                    <td className="px-4 py-3 text-right"><Eye className="ml-auto h-4 w-4 text-slate-400" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'ledger' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ngày</th>
                <th className="px-4 py-3">Cửa hàng</th>
                <th className="px-4 py-3">Cơ chế</th>
                <th className="px-4 py-3">Nhân sự</th>
                <th className="px-4 py-3 text-right">Biến động Vested</th>
                <th className="px-4 py-3 text-right">Giá trị tiền</th>
                <th className="px-4 py-3">Chứng từ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLedger.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{e.date}</td>
                  <td className="px-4 py-3 font-mono font-bold text-sky-700">{e.storeCode}</td>
                  <td className="px-4 py-3"><span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">{e.mechanism}</span></td>
                  <td className="px-4 py-3 font-medium text-slate-900">{e.actor}</td>
                  <td className={`px-4 py-3 text-right font-bold ${e.deltaVestedPct >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {e.deltaVestedPct >= 0 ? `+${e.deltaVestedPct}` : e.deltaVestedPct}%
                  </td>
                  <td className="px-4 py-3 text-right font-medium">{formatVnd(e.cashVnd)}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600">{e.evidenceRef}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {view === 'accumulate' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">Đề Xuất Tích Lũy Quyền Sở Hữu (Gửi Duyệt Maker–Checker)</h2>
          {isAssociate ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
              <strong>Tài khoản cấp Associate ({activeProfile.fullName}):</strong> Nhận đủ lương cứng <strong>{formatVnd(activeProfile.baseSalaryVnd)}</strong> độc lập, không bắt buộc góp vốn. Khi đạt chứng nhận lên <strong>Barista Partner</strong>, Ví cổ phần sẽ tự mở.
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="block text-sm">
                <span className="text-xs font-medium text-slate-600">Cơ chế tích lũy (Mục 6)</span>
                <select value={mechanism} onChange={(e) => setMechanism(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium">
                  <option value="DIRECT_INVESTMENT">Direct Investment — Tự nguyện mua vốn theo định giá</option>
                  <option value="PROFIT_REINVESTMENT">Profit Reinvestment — Tái đầu tư từ tiền lời (+Matching)</option>
                  <option value="SWEAT_EQUITY">Sweat Equity — Thưởng cổ phần theo đóng góp hiệu suất</option>
                </select>
              </label>
              <label className="block text-sm">
                <span className="text-xs font-medium text-slate-600">Tỷ lệ % đề xuất chuyển giao</span>
                <input type="number" min="0.5" max="5" step="0.5" value={pctAmount} onChange={(e) => setPctAmount(Number(e.target.value) || 0.5)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold" />
              </label>
              <label className="block text-sm">
                <span className="text-xs font-medium text-slate-600">Mã chứng từ / Giao dịch PayOS QR *</span>
                <input type="text" value={evidenceRef} onChange={(e) => setEvidenceRef(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs" />
              </label>
              <div className="flex items-end">
                <button type="button" onClick={handleSubmitEquity} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A1628] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800">
                  <Send className="h-3.5 w-3.5" /> Gửi Phê Duyệt ({mechanism === 'SWEAT_EQUITY' ? '0 đ' : formatVnd(cashNeeded)})
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'protection' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Mua Lại Vốn Khi Nghỉ Việc / Chuyển Xe (Good Leaver)</h2>
            <p className="mt-1 text-xs text-slate-600">
              Phần cổ phần đã xác lập (Vested) được định giá minh bạch để mua lại theo điều kiện thanh toán rõ ràng; phần Unvested xử lý theo thỏa thuận.
            </p>
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs">
              Tài khoản: <strong>{activeProfile.fullName}</strong> · Vested: <strong className="num">{myAcc?.vestedPercentage || 0}%</strong> (Giá trị:{' '}
              <strong className="num">{formatVnd(((myAcc?.vestedPercentage || 0) * activeStore.currentValuationVnd) / 100)}</strong>)
            </div>
            <button type="button" onClick={handleSubmitBuyback} className="mt-4 rounded-lg bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
              Tạo Hồ Sơ Mua Lại Vốn Gửi Duyệt
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Bổ Sung Vốn, Pha Loãng & Giải Quyết Tranh Chấp</h2>
            <p className="mt-1 text-xs text-slate-600">
              Mọi đợt gọi vốn mở rộng M2/M3 đều công khai nhu cầu vốn, quyền mua thêm tương ứng và mức pha loãng; đóng cửa/tranh chấp xuất trọn bộ Audit Log để kiểm tra độc lập.
            </p>
          </div>
        </div>
      )}

      <SlideOverDrawer
        open={Boolean(drawerItem)}
        onClose={() => setDrawerItem(null)}
        title={drawerItem?.title || ''}
        subtitle={drawerItem?.subtitle || ''}
        badge={drawerItem?.badge}
        entityKey={drawerItem?.entityKey || ''}
        fields={drawerItem?.fields || []}
      />
    </div>
  );
}
