import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Printer, RotateCcw, Send } from 'lucide-react';
import { calculatePnlFallback, formatVnd, simulatePnl } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import PrintableVoucherModal from '../components/PrintableVoucherModal';
import SavedViewTabs from '../components/SavedViewTabs';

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
  const [view, setView] = useState('simulator');
  const [search, setSearch] = useState('');
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const [result, setResult] = useState(() => calculatePnlFallback(DEFAULT_PARAMS));
  const [apiSource, setApiSource] = useState('offline-calc');
  const [evidenceRef, setEvidenceRef] = useState(`BANK-STMT-${activeStoreCode}-1126`);
  const [printOpen, setPrintOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setEvidenceRef(`BANK-STMT-${activeStoreCode}-1126`);
  }, [activeStoreCode]);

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

  const loadStoreToPnl = (storeObj) => {
    setParams({
      ...DEFAULT_PARAMS,
      cupsPerDay: Math.max(20, Math.round(storeObj.accumulatedCups / 26)),
      laborCostVnd: storeObj.laborCostVnd,
      fixedOperatingCostVnd: storeObj.fixedOperatingCostVnd,
    });
    setView('simulator');
    setToast({ ok: true, message: `Đã nạp số liệu thật của ${storeObj.code} (${storeObj.avgCupsPerDay} ly/ngày) vào bảng chốt P&L.` });
  };

  const handleSubmitClosing = () => {
    const res = submitApprovalProposal({
      storeCode: activeStoreCode,
      requestType: 'PNL_CLOSING',
      title: `Chốt P&L Tháng — ${activeStore.code} (${params.cupsPerDay} ly/ngày)`,
      summary: result.profitable
        ? `Lãi sau thuế ${formatVnd(result.netProfitAfterTaxVnd)} • Giữ 30% (${formatVnd(result.retainedReserveVnd)}) • Chia 70% (${formatVnd(result.distributableProfitVnd)})`
        : `Lỗ tháng (${formatVnd(result.netProfitAfterTaxVnd)}) • Chia cổ tức 0đ • Lương ${formatVnd(result.laborCostVnd)} bảo vệ 100%`,
      makerProfile: activeProfile,
      evidenceRef,
      payload: { reserveAddVnd: result.retainedReserveVnd, distributableVnd: result.distributableProfitVnd },
    });
    setToast(res);
  };

  const filteredStores = stores.filter((s) => !search.trim() || `${s.code} ${s.name} ${s.managerName}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Chốt Sổ P&L & Thác Phân Phối Lợi Nhuận ({activeStore.code})</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Tính điểm hòa vốn (~62 ly/ngày), bảo vệ 100% lương nhân sự khi thua lỗ và trích quỹ dự phòng 30% trước khi chia 70%.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">Engine: {apiSource}</span>
          <button
            type="button"
            onClick={() => loadStoreToPnl(activeStore)}
            className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
          >
            Nạp Dữ Liệu {activeStore.code}
          </button>
          <button
            type="button"
            onClick={() => setParams(DEFAULT_PARAMS)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Chuẩn 100 ly
          </button>
          <button
            type="button"
            onClick={() => setPrintOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" /> Xuất Phiếu PDF
          </button>
        </div>
      </div>

      <SavedViewTabs
        views={[
          { key: 'simulator', label: 'Mô Phỏng & Chốt Sổ Tháng' },
          { key: 'portfolio', label: 'Bảng P&L 12 Cửa Hàng Toàn Chuỗi', count: stores.length },
        ]}
        activeView={view}
        onSelectView={setView}
        searchValue={view === 'portfolio' ? search : null}
        onSearchChange={view === 'portfolio' ? setSearch : null}
        searchPlaceholder="Tìm cửa hàng trong bảng P&L toàn chuỗi..."
      />

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      {view === 'simulator' ? (
        <div className="space-y-5">
          <div className={`flex items-start gap-3 rounded-xl border p-4 ${result.profitable ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
            {result.profitable ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />}
            <div className="text-sm">
              <div className="font-bold">{result.policyMessage}</div>
              <div className="mt-0.5 text-xs opacity-90">
                Điểm hòa vốn: <strong className="num">{result.breakEvenCupsPerDay} ly/ngày</strong> · Chi phí lương nhân sự trả đủ:{' '}
                <strong className="num">{formatVnd(result.laborCostVnd)}</strong>.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-slate-900">Tham số vận hành & Đề xuất chốt kỳ</h2>
              <div>
                <div className="flex justify-between text-sm font-medium">
                  <span>Sản lượng bán (ly/ngày)</span>
                  <span className="num font-bold text-sky-700">{params.cupsPerDay} ly</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="200"
                  value={params.cupsPerDay}
                  onChange={(e) => setParams({ ...params, cupsPerDay: Number(e.target.value) })}
                  className="mt-2 w-full accent-sky-600"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-400">
                  <span>20 ly (Lỗ)</span>
                  <span>Hòa vốn: {result.breakEvenCupsPerDay} ly</span>
                  <span>200 ly</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <label className="block">
                  <span className="text-xs text-slate-500">Giá bán/ly (đ)</span>
                  <input
                    type="number"
                    step="1000"
                    value={params.pricePerCupVnd}
                    onChange={(e) => setParams({ ...params, pricePerCupVnd: Number(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-500">Ngày hoạt động/tháng</span>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={params.operatingDays}
                    onChange={(e) => setParams({ ...params, operatingDays: Number(e.target.value) || 1 })}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
                  />
                </label>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <label className="block text-xs font-medium text-slate-600">
                  Mã chứng từ sao kê ngân hàng *
                  <input
                    type="text"
                    value={evidenceRef}
                    onChange={(e) => setEvidenceRef(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleSubmitClosing}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A1628] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Send className="h-3.5 w-3.5" /> Gửi Chốt P&L Sang Phê Duyệt
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-slate-900">Báo Cáo Lãi Lỗ (P&L Tháng)</h2>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between font-semibold text-slate-900"><dt>Doanh thu tháng</dt><dd className="num">{formatVnd(result.revenueVnd)}</dd></div>
                <div className="flex justify-between text-slate-600"><dt>Nguyên liệu & bao bì (35%)</dt><dd className="num">- {formatVnd(result.cogsVnd)}</dd></div>
                <div className="flex justify-between font-medium text-emerald-700"><dt>Lương nhân sự (Bảo vệ 100%)</dt><dd className="num">- {formatVnd(result.laborCostVnd)}</dd></div>
                <div className="flex justify-between text-slate-600"><dt>Mặt bằng, điện nước, khấu hao</dt><dd className="num">- {formatVnd(result.fixedOperatingCostVnd)}</dd></div>
                <div className="flex justify-between text-slate-600"><dt>Phí hệ thống (5%)</dt><dd className="num">- {formatVnd(result.systemFeeVnd)}</dd></div>
                <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900"><dt>Lợi nhuận trước thuế</dt><dd className="num">{formatVnd(result.profitBeforeTaxVnd)}</dd></div>
                <div className="flex justify-between text-slate-600"><dt>Thuế ước tính (20%)</dt><dd className="num">- {formatVnd(result.taxVnd)}</dd></div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-sky-700"><dt>Lợi nhuận sau thuế</dt><dd className="num">{formatVnd(result.netProfitAfterTaxVnd)}</dd></div>
              </dl>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-bold text-slate-900">Thác Phân Phối (30% / 70%)</h2>
              <div className="rounded-lg bg-slate-100 p-3">
                <div className="text-xs text-slate-500">Giữ lại Tái đầu tư & Dự phòng (30%)</div>
                <div className="num text-lg font-bold text-slate-900">{formatVnd(result.retainedReserveVnd)}</div>
              </div>
              <div className="rounded-lg bg-sky-50 p-3">
                <div className="text-xs text-sky-800">Lợi nhuận Có thể Phân phối (70%)</div>
                <div className="num text-lg font-bold text-sky-800">{formatVnd(result.distributableProfitVnd)}</div>
              </div>
              <div className="space-y-1.5 pt-1 text-xs">
                <div className="flex justify-between"><span>Công ty mẹ (60%):</span><strong className="num">{formatVnd(result.holdingPayoutVnd)}</strong></div>
                <div className="flex justify-between"><span>Đối tác quản lý (20%):</span><strong className="num">{formatVnd(result.managingPartnerPayoutVnd)}</strong></div>
                <div className="flex justify-between text-emerald-700"><span>Nhân viên cửa hàng (15%):</span><strong className="num">{formatVnd(result.employeePoolPayoutVnd)}</strong></div>
                <div className="flex justify-between rounded bg-emerald-50 px-2 py-1 font-semibold text-emerald-900">
                  <span>Tổng đội ngũ cửa hàng (35%):</span>
                  <strong className="num">{formatVnd(result.managingPartnerPayoutVnd + result.employeePoolPayoutVnd)}</strong>
                </div>
                <div className="flex justify-between text-slate-500"><span>Quỹ nhân tài chưa phân bổ (5%):</span><strong className="num">{formatVnd(result.unallocatedPoolPayoutVnd)}</strong></div>
              </div>
              <p className="border-t border-slate-100 pt-2 text-[11px] leading-relaxed text-slate-500">
                Lưu ý (Mục 8): Mô phỏng minh họa, không phải dự báo; chưa tính đầy đủ VAT, vốn lưu động, biến động nhu cầu và nghĩa vụ thuế thực tế. Không cam kết lợi nhuận hoặc hoàn vốn.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Cửa hàng</th>
                <th className="px-4 py-3 text-right">Ly/ngày</th>
                <th className="px-4 py-3 text-right">Doanh thu lũy kế</th>
                <th className="px-4 py-3 text-right">Lương cứng</th>
                <th className="px-4 py-3 text-right">Quỹ dự phòng</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStores.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-xs text-slate-500">
                    Không tìm thấy cửa hàng khớp từ khóa.{' '}
                    <button type="button" onClick={() => setSearch('')} className="font-semibold text-sky-700 underline">
                      Xóa bộ lọc
                    </button>
                  </td>
                </tr>
              ) : (
                filteredStores.map((s) => (
                  <tr key={s.code} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <span className="font-mono font-bold text-sky-700">{s.code}</span> · <strong className="text-slate-900">{s.name}</strong>
                    </td>
                    <td className={`px-4 py-3 text-right font-bold ${s.avgCupsPerDay < 62 ? 'text-rose-600' : 'text-slate-800'}`}>{s.avgCupsPerDay}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatVnd(s.accumulatedRevenueVnd)}</td>
                    <td className="px-4 py-3 text-right text-emerald-700">{formatVnd(s.laborCostVnd)}</td>
                    <td className="px-4 py-3 text-right">{formatVnd(s.reserveFundBalanceVnd)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => loadStoreToPnl(s)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                      >
                        Nạp chốt sổ
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <PrintableVoucherModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        mode="pnl"
        store={activeStore}
        pnlResult={result}
        actorProfile={activeProfile}
      />
    </div>
  );
}
