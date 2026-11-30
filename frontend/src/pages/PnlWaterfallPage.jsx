import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { calculatePnlFallback, formatVnd, simulatePnl } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';

const DEFAULT_PARAMS = {
  cupsPerDay: 100,
  pricePerCupVnd: 22000,
  operatingDays: 26,
  cogsRate: 0.35,
  laborCostVnd: 12000000,
  fixedOperatingCostVnd: 9000000,
  systemFeeRate: 0.05,
  taxRate: 0.2,
  reserveRate: 0.3,
  holdingPct: 60,
  managingPartnerPct: 20,
  employeePoolPct: 15,
  unallocatedPoolPct: 5,
};

export default function PnlWaterfallPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, submitApprovalProposal } = useEcofWorkspace();

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const [result, setResult] = useState(() => calculatePnlFallback(DEFAULT_PARAMS));
  const [apiSource, setApiSource] = useState('offline-calc');
  const [evidenceRef, setEvidenceRef] = useState(`BANK-STMT-${activeStoreCode}-1126`);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let cancelled = false;
    simulatePnl(params).then(({ data, source }) => {
      if (!cancelled) {
        setResult(data);
        setApiSource(source);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [params]);

  const handleLoadStoreRevenue = () => {
    const derivedCups = Math.max(20, Math.round(activeStore.accumulatedCups / 26));
    setParams({
      ...DEFAULT_PARAMS,
      cupsPerDay: derivedCups,
      laborCostVnd: activeStore.laborCostVnd,
      fixedOperatingCostVnd: activeStore.fixedOperatingCostVnd,
    });
    setToast({ ok: true, message: `Đã nạp doanh thu lũy kế từ POS ${activeStore.code} (${activeStore.accumulatedCups} ly/tháng).` });
  };

  const handleSubmitClosing = () => {
    const res = submitApprovalProposal({
      storeCode: activeStoreCode,
      requestType: 'PNL_CLOSING',
      title: `Chốt P&L Tháng — ${activeStore.code} (${params.cupsPerDay} ly/ngày)`,
      summary: result.profitable
        ? `Lãi sau thuế ${formatVnd(result.netProfitAfterTaxVnd)} • Giữ 30% (${formatVnd(result.retainedReserveVnd)}) • Chia 70% (${formatVnd(result.distributableProfitVnd)})`
        : `Lỗ tháng (${formatVnd(result.netProfitAfterTaxVnd)}) • Chia lợi nhuận = 0đ • Lương ${formatVnd(result.laborCostVnd)} giữ nguyên 100%`,
      makerProfile: activeProfile,
      evidenceRef,
      payload: {
        reserveAddVnd: result.retainedReserveVnd,
        distributableVnd: result.distributableProfitVnd,
      },
    });
    setToast(res);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold">Luồng 2: Chốt Sổ P&L & Thác Phân Phối 30% / 70% ({activeStore.code})</h1>
          <p className="text-sm text-stone-500">
            Lấy doanh thu từ các ca POS đã chốt, tính điểm hòa vốn (62 ly/ngày), bảo vệ lương khi lỗ và gửi Holding phê duyệt chia lời.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-stone-200 px-2.5 py-1 text-xs font-medium text-stone-700">Engine: {apiSource}</span>
          <button
            type="button"
            onClick={handleLoadStoreRevenue}
            className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
          >
            Nạp Dữ Liệu Thật Từ POS ({activeStore.accumulatedCups} ly)
          </button>
          <button
            type="button"
            onClick={() => setParams(DEFAULT_PARAMS)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-stone-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Chuẩn 100 ly
          </button>
        </div>
      </div>

      {toast && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {toast.message}
        </div>
      )}

      <div
        className={`flex items-start gap-3 rounded-xl border p-4 ${
          result.profitable ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'
        }`}
      >
        {result.profitable ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        ) : (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        )}
        <div className="text-sm">
          <div className="font-bold">{result.policyMessage}</div>
          <div className="mt-0.5 text-xs opacity-90">
            Điểm hòa vốn: <strong>{result.breakEvenCupsPerDay} ly/ngày</strong> • Lương nhân sự trả nguyên vẹn: <strong>{formatVnd(result.laborCostVnd)}</strong>.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Tham số vận hành & Gửi duyệt</h2>
          <div>
            <div className="flex justify-between text-sm font-medium">
              <span>Sản lượng bán (ly/ngày)</span>
              <span className="font-bold text-amber-700">{params.cupsPerDay} ly</span>
            </div>
            <input
              type="range"
              min="20"
              max="200"
              value={params.cupsPerDay}
              onChange={(e) => setParams({ ...params, cupsPerDay: Number(e.target.value) })}
              className="mt-2 w-full accent-amber-600"
            />
            <div className="mt-1 flex justify-between text-[11px] text-stone-400">
              <span>20 ly (Thử nghiệm lỗ)</span>
              <span>Hòa vốn: {result.breakEvenCupsPerDay} ly</span>
              <span>200 ly</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <label className="block">
              <span className="text-xs text-stone-500">Giá bán/ly (đ)</span>
              <input
                type="number"
                step="1000"
                value={params.pricePerCupVnd}
                onChange={(e) => setParams({ ...params, pricePerCupVnd: Number(e.target.value) || 0 })}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 font-medium"
              />
            </label>
            <label className="block">
              <span className="text-xs text-stone-500">Số ngày/tháng</span>
              <input
                type="number"
                min="1"
                max="31"
                value={params.operatingDays}
                onChange={(e) => setParams({ ...params, operatingDays: Number(e.target.value) || 1 })}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 font-medium"
              />
            </label>
          </div>

          <div className="border-t border-stone-100 pt-3">
            <label className="block text-xs font-medium text-stone-600">
              Mã chứng từ / Sao kê ngân hàng đính kèm *
              <input
                type="text"
                value={evidenceRef}
                onChange={(e) => setEvidenceRef(e.target.value)}
                className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-mono"
              />
            </label>
            <button
              type="button"
              onClick={handleSubmitClosing}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-stone-800"
            >
              <Send className="h-3.5 w-3.5" /> Gửi Chốt P&L Sang Trung Tâm Phê Duyệt
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Bảng P&L Tháng</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between font-semibold">
              <dt>Doanh thu tháng</dt>
              <dd>{formatVnd(result.revenueVnd)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Nguyên liệu & bao bì (35%)</dt>
              <dd>- {formatVnd(result.cogsVnd)}</dd>
            </div>
            <div className="flex justify-between text-emerald-700">
              <dt>Lương nhân sự (Bảo vệ 100%)</dt>
              <dd>- {formatVnd(result.laborCostVnd)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Mặt bằng, điện nước, khấu hao</dt>
              <dd>- {formatVnd(result.fixedOperatingCostVnd)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Phí hệ thống (5%)</dt>
              <dd>- {formatVnd(result.systemFeeVnd)}</dd>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2 font-bold">
              <dt>Lợi nhuận trước thuế</dt>
              <dd>{formatVnd(result.profitBeforeTaxVnd)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Thuế ước tính (20%)</dt>
              <dd>- {formatVnd(result.taxVnd)}</dd>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-2 text-base font-bold text-amber-700">
              <dt>Lợi nhuận sau thuế</dt>
              <dd>{formatVnd(result.netProfitAfterTaxVnd)}</dd>
            </div>
          </dl>
        </div>

        <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">Thác Chia Lợi Nhuận (30% / 70%)</h2>
          <div className="rounded-lg bg-stone-100 p-3 text-sm">
            <div className="text-xs text-stone-500">Giữ lại Tái đầu tư & Dự phòng (30%)</div>
            <div className="text-lg font-bold text-stone-800">{formatVnd(result.retainedReserveVnd)}</div>
          </div>
          <div className="rounded-lg bg-amber-50 p-3 text-sm">
            <div className="text-xs text-amber-800">Lợi nhuận Có thể Phân phối (70%)</div>
            <div className="text-lg font-bold text-amber-800">{formatVnd(result.distributableProfitVnd)}</div>
          </div>
          <div className="space-y-1.5 pt-1 text-xs">
            <div className="flex justify-between">
              <span>• Công ty mẹ (60%):</span>
              <strong>{formatVnd(result.holdingPayoutVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>• Đối tác quản lý (20%):</span>
              <strong>{formatVnd(result.managingPartnerPayoutVnd)}</strong>
            </div>
            <div className="flex justify-between text-emerald-700">
              <span>• Nhân viên cửa hàng (15%):</span>
              <strong>{formatVnd(result.employeePoolPayoutVnd)}</strong>
            </div>
            <div className="flex justify-between text-stone-500">
              <span>• Quỹ nhân tài chưa phân bổ (5%):</span>
              <strong>{formatVnd(result.unallocatedPoolPayoutVnd)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
