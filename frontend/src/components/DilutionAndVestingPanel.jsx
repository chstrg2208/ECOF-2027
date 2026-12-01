import { useState } from 'react';
import { QrCode, Scale, Send, Unlock } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';

export default function DilutionAndVestingPanel({
  activeStore,
  activeProfile,
  accounts,
  myAcc,
  onSubmitProposal,
  onOpenQr,
  onNotify,
}) {
  const [addedCapitalVnd, setAddedCapitalVnd] = useState(90000000);
  const [participateProRata, setParticipateProRata] = useState(true);
  const [callEvidenceRef, setCallEvidenceRef] = useState(`CAPCALL-${activeStore.code}`);

  const currentVal = activeStore.currentValuationVnd || 60000000;
  const newVal = currentVal + (Number(addedCapitalVnd) || 0);
  const myPct = myAcc?.vestedPercentage || 0;
  const proRataCash = Math.round(((Number(addedCapitalVnd) || 0) * myPct) / 100);
  const afterPct = myPct <= 0 ? 0 : participateProRata ? myPct : Number(((myPct * currentVal) / newVal).toFixed(2));
  const unvestedAccounts = accounts.filter((a) => a.unvestedPercentage > 0);

  const handleVestingUnlock = (acc) => {
    const delta = Math.min(1, acc.unvestedPercentage);
    const res = onSubmitProposal({
      storeCode: activeStore.code,
      requestType: 'VESTING_UNLOCK',
      title: `Mở khóa Vesting (+${delta}%) — ${acc.holderLabel}`,
      summary: `Chuyển ${delta}% từ Unvested sang Vested sau kỳ đánh giá KPI & thâm niên minh bạch.`,
      makerProfile: activeProfile,
      evidenceRef: `VEST-UNLOCK-${activeStore.code}`,
      payload: { targetUserKey: acc.userKey || 'BARISTA_PARTNER', pctDelta: delta },
    });
    onNotify(res);
  };

  const handleSubmitCapitalCall = () => {
    const added = Number(addedCapitalVnd) || 0;
    if (added <= 0) {
      onNotify({ ok: false, message: 'Số vốn gọi thêm phải lớn hơn 0.' });
      return;
    }
    const nextAccounts = accounts.map((acc) => {
      if (acc.userKey === activeProfile.key && !participateProRata) {
        return { ...acc, vestedPercentage: afterPct };
      }
      if (acc.holderType === 'HOLDING_COMPANY' && !participateProRata && myAcc) {
        const diff = Number((myPct - afterPct).toFixed(4));
        return { ...acc, vestedPercentage: Number((acc.vestedPercentage + diff).toFixed(4)) };
      }
      return acc;
    });

    const res = onSubmitProposal({
      storeCode: activeStore.code,
      requestType: 'CAPITAL_CALL',
      title: `Gọi vốn nâng cấp ${activeStore.code} (+${formatVnd(added)})`,
      summary: participateProRata
        ? `${activeProfile.fullName} thực hiện quyền mua Pro-rata (${formatVnd(proRataCash)}) để giữ nguyên ${myPct}%`
        : `${activeProfile.fullName} không góp thêm, tỷ lệ điều chỉnh ${myPct}% -> ${afterPct}% (công khai chống pha loãng)`,
      makerProfile: activeProfile,
      evidenceRef: callEvidenceRef,
      payload: { addedCapitalVnd: added, deltaPct: Number((afterPct - myPct).toFixed(2)), nextAccounts },
    });
    onNotify(res);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Unlock className="h-4 w-4 text-emerald-600" /> Lịch Mở Khóa Vesting (Unvested → Vested)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Quyền nhận vốn đang chờ xác lập (Unvested) chỉ chuyển thành cổ phần nhận cổ tức (Vested) khi đủ mốc thời gian & KPI.
        </p>

        <div className="mt-4 space-y-2.5">
          {unvestedAccounts.length === 0 ? (
            <div className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
              Tất cả tài khoản tại {activeStore.code} đã mở khóa hết phần Unvested.
            </div>
          ) : (
            unvestedAccounts.map((acc) => (
              <div key={acc.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{acc.holderLabel}</div>
                  <div className="mt-0.5 text-slate-600">
                    Vested: <strong className="num text-emerald-700">{acc.vestedPercentage}%</strong> · Chờ mở khóa:{' '}
                    <strong className="num text-amber-700">{acc.unvestedPercentage}%</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleVestingUnlock(acc)}
                  className="rounded-lg bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Đề xuất mở +{Math.min(1, acc.unvestedPercentage)}%
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Scale className="h-4 w-4 text-sky-700" /> Gọi Thêm Vốn & Quyền Chống Pha Loãng (Mục 13)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Khi cửa hàng nâng cấp (ví dụ xe M1 60tr → Kiosk M2 150tr), cổ đông nội bộ có quyền ưu tiên góp theo tỷ lệ để giữ nguyên %.
        </p>

        <div className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="font-medium text-slate-600">Vốn gọi thêm ({formatVnd(addedCapitalVnd)})</span>
              <input
                type="number"
                step="10000000"
                min="10000000"
                value={addedCapitalVnd}
                onChange={(e) => setAddedCapitalVnd(Number(e.target.value) || 0)}
                className="num mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-bold text-slate-900"
              />
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Chứng từ giải ngân *</span>
              <div className="mt-1 flex gap-1.5">
                <input value={callEvidenceRef} onChange={(e) => setCallEvidenceRef(e.target.value)} className="w-full rounded-lg border border-slate-200 px-2.5 py-2 font-mono text-xs" />
                {participateProRata && proRataCash > 0 && (
                  <button
                    type="button"
                    onClick={() => onOpenQr(proRataCash, `ECOF ${activeStore.code} PRORATA`, (tx) => setCallEvidenceRef(tx))}
                    title="Tạo mã VietQR góp vốn Pro-rata"
                    className="shrink-0 rounded-lg border border-sky-200 bg-sky-50 px-2.5 text-sky-800 hover:bg-sky-100"
                  >
                    <QrCode className="h-4 w-4" />
                  </button>
                )}
              </div>
            </label>
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-800">
            <input type="checkbox" checked={participateProRata} onChange={(e) => setParticipateProRata(e.target.checked)} className="accent-sky-600" />
            Thực hiện quyền mua ưu tiên Pro-rata (Đóng {formatVnd(proRataCash)} để giữ nguyên {myPct}%)
          </label>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-100 bg-slate-50 p-3 text-center">
            <div>
              <div className="text-[11px] text-slate-500">Định giá mới</div>
              <div className="num font-bold text-slate-900">{formatVnd(newVal)}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Tỷ lệ của bạn</div>
              <div className="num font-bold text-sky-700">{myPct}% → {afterPct}%</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Số tiền Pro-rata</div>
              <div className="num font-bold text-emerald-700">{participateProRata ? formatVnd(proRataCash) : '0 đ'}</div>
            </div>
          </div>

          <button type="button" onClick={handleSubmitCapitalCall} className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0A1628] py-2 font-semibold text-white hover:bg-slate-800">
            <Send className="h-3.5 w-3.5" /> Gửi Đề Xuất Gọi Vốn Lên Maker–Checker
          </button>
        </div>
      </div>
    </div>
  );
}
