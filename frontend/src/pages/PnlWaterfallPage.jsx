import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Printer, RotateCcw, Send } from 'lucide-react';
import { calculatePnlFallback, formatVnd, simulatePnl } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { CrmTablePagination, SortableTh } from '../components/CrmTableControls';
import PrintableVoucherModal from '../components/PrintableVoucherModal';
import SavedViewTabs from '../components/SavedViewTabs';
import { exportRowsToCsv, paginateRows, sortRows } from '../utils/crmTableUtils';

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

const FORMAT_LABELS = { M1_CART: 'M1 Xe Cà Phê', M2_KIOSK: 'M2 Micro Kiosk', M3_STORE: 'M3 Community Store' };
const LEGAL_LABELS = { CO_OWNED_ENTITY: 'Pháp nhân đồng sở hữu', PROFIT_SHARING_PILOT: 'Thí điểm chia lợi nhuận' };

export default function PnlWaterfallPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, submitApprovalProposal } = useEcofWorkspace();

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const [view, setView] = useState('simulator');
  const [search, setSearch] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');
  const [legalFilter, setLegalFilter] = useState('ALL');
  const [breakEvenFilter, setBreakEvenFilter] = useState('ALL');
  const [managerFilter, setManagerFilter] = useState('ALL');
  const [sortConfig, setSortConfig] = useState({ key: 'accumulatedRevenueVnd', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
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

  const uniqueManagers = [...new Set(stores.map((s) => s.managerName))];

  const resetPortfolioFilters = () => {
    setSearch('');
    setFormatFilter('ALL');
    setLegalFilter('ALL');
    setBreakEvenFilter('ALL');
    setManagerFilter('ALL');
  };

  const filteredStores = stores.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchSearch = !q || `${s.code} ${s.name} ${s.managerName}`.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (formatFilter !== 'ALL' && s.storeFormat !== formatFilter) return false;
    if (legalFilter !== 'ALL' && s.legalStage !== legalFilter) return false;
    if (breakEvenFilter === 'ABOVE' && s.avgCupsPerDay < 62) return false;
    if (breakEvenFilter === 'BELOW' && s.avgCupsPerDay >= 62) return false;
    if (managerFilter !== 'ALL' && s.managerName !== managerFilter) return false;
    return true;
  });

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
        searchPlaceholder="Tìm cửa hàng trong bảng P&L..."
        filters={
          view === 'portfolio'
            ? [
                {
                  key: 'format',
                  label: 'Loại hình',
                  value: formatFilter,
                  onChange: setFormatFilter,
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    { value: 'M1_CART', label: 'M1 Xe Cà Phê' },
                    { value: 'M2_KIOSK', label: 'M2 Micro Kiosk' },
                    { value: 'M3_STORE', label: 'M3 Community Store' },
                  ],
                },
                {
                  key: 'legal',
                  label: 'Pháp lý',
                  value: legalFilter,
                  onChange: setLegalFilter,
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    { value: 'CO_OWNED_ENTITY', label: 'Đồng sở hữu' },
                    { value: 'PROFIT_SHARING_PILOT', label: 'Thí điểm P&L' },
                  ],
                },
                {
                  key: 'breakEven',
                  label: 'Hòa vốn',
                  value: breakEvenFilter,
                  onChange: setBreakEvenFilter,
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    { value: 'ABOVE', label: 'Vượt chuẩn (>=62 ly)' },
                    { value: 'BELOW', label: 'Dưới 62 ly (Bảo vệ lương)' },
                  ],
                },
                {
                  key: 'manager',
                  label: 'Quản lý',
                  value: managerFilter,
                  onChange: setManagerFilter,
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...uniqueManagers.map((m) => ({ value: m, label: m }))],
                },
              ]
            : []
        }
        onResetFilters={view === 'portfolio' ? () => { resetPortfolioFilters(); setPage(1); } : undefined}
        onExportCsv={
          view === 'portfolio'
            ? () => {
                exportRowsToCsv(
                  'ecof-pnl-12-cua-hang.csv',
                  [
                    { header: 'STT', accessor: (_, i) => i + 1 },
                    { header: 'Mã cửa hàng', accessor: 'code' },
                    { header: 'Tên cửa hàng', accessor: 'name' },
                    { header: 'Quản lý', accessor: 'managerName' },
                    { header: 'Mô hình', accessor: (r) => FORMAT_LABELS[r.storeFormat] || r.storeFormat },
                    { header: 'Ly/ngày', accessor: 'avgCupsPerDay' },
                    { header: 'Doanh thu lũy kế (VNĐ)', accessor: 'accumulatedRevenueVnd' },
                    { header: 'Lương cứng (VNĐ)', accessor: 'laborCostVnd' },
                    { header: 'Quỹ dự phòng (VNĐ)', accessor: 'reserveFundBalanceVnd' },
                  ],
                  sortRows(filteredStores, sortConfig),
                );
                setToast({ ok: true, message: `Đã xuất P&L của ${filteredStores.length} cửa hàng ra file CSV.` });
              }
            : undefined
        }
        resultCount={view === 'portfolio' ? filteredStores.length : undefined}
        totalCount={view === 'portfolio' ? stores.length : undefined}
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
        (() => {
          const sortedPortfolio = sortRows(filteredStores, sortConfig);
          const pagedPortfolio = paginateRows(sortedPortfolio, page, pageSize);
          const toggleSort = (key) => {
            setSortConfig((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
            setPage(1);
          };
          return (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <SortableTh label="Cửa hàng" sortKey="code" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Loại hình / Pháp lý" sortKey="storeFormat" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Ly/ngày" sortKey="avgCupsPerDay" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Doanh thu lũy kế" sortKey="accumulatedRevenueVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Lương cứng" sortKey="laborCostVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Quỹ dự phòng" sortKey="reserveFundBalanceVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedPortfolio.items.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-xs text-slate-500">
                      Không tìm thấy cửa hàng khớp bộ lọc.{' '}
                      <button type="button" onClick={resetPortfolioFilters} className="font-semibold text-sky-700 underline">
                        Xóa bộ lọc
                      </button>
                    </td>
                  </tr>
                ) : (
                  pagedPortfolio.items.map((s, idx) => (
                    <tr key={s.code} className="hover:bg-slate-50">
                      <td className="num px-3 py-3 text-center text-slate-400">{pagedPortfolio.startIndex + idx}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold text-sky-700">{s.code}</span> · <strong className="text-slate-900">{s.name}</strong>
                        <div className="text-[11px] text-slate-400">Quản lý: {s.managerName}</div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-medium text-slate-700">{FORMAT_LABELS[s.storeFormat]}</div>
                        <div className="text-[11px] text-slate-400">{LEGAL_LABELS[s.legalStage] || s.legalStage}</div>
                      </td>
                      <td className={`num px-4 py-3 text-right font-bold ${s.avgCupsPerDay < 62 ? 'text-rose-600' : 'text-slate-800'}`}>{s.avgCupsPerDay} ly</td>
                      <td className="num px-4 py-3 text-right font-semibold">{formatVnd(s.accumulatedRevenueVnd)}</td>
                      <td className="num px-4 py-3 text-right text-emerald-700">{formatVnd(s.laborCostVnd)}</td>
                      <td className="num px-4 py-3 text-right">{formatVnd(s.reserveFundBalanceVnd)}</td>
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
          <CrmTablePagination page={pagedPortfolio.page} pageSize={pagedPortfolio.pageSize} totalItems={pagedPortfolio.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </div>
          );
        })()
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
