import { useState } from 'react';
import { Download, Eye, Lock, Printer, QrCode, Scale, Send, ShieldAlert, Unlock } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { CrmTablePagination, SortableTh } from '../components/CrmTableControls';
import DilutionAndVestingPanel from '../components/DilutionAndVestingPanel';
import PrintableVoucherModal from '../components/PrintableVoucherModal';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';
import VietQrPaymentModal from '../components/VietQrPaymentModal';
import { exportRowsToCsv, paginateRows, sortRows } from '../utils/crmTableUtils';

const HOLDER_BAR_COLORS = {
  HOLDING_COMPANY: 'bg-[#0A1628]',
  MANAGING_PARTNER: 'bg-sky-600',
  STORE_EMPLOYEE: 'bg-emerald-600',
  UNALLOCATED_TALENT_POOL: 'bg-amber-500',
};

const HOLDER_TYPE_LABELS = {
  HOLDING_COMPANY: 'Công ty mẹ (Holding)',
  MANAGING_PARTNER: 'Đối tác quản lý (MP)',
  STORE_EMPLOYEE: 'Nhân sự cửa hàng',
  UNALLOCATED_TALENT_POOL: 'Quỹ nhân tài kế cận',
};

const HOLDER_BADGE_COLORS = {
  HOLDING_COMPANY: 'bg-slate-100 text-slate-800 border-slate-200',
  MANAGING_PARTNER: 'bg-sky-50 text-sky-800 border-sky-200',
  STORE_EMPLOYEE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  UNALLOCATED_TALENT_POOL: 'bg-amber-50 text-amber-800 border-amber-200',
};

const MECHANISM_LABELS = {
  DIRECT_INVESTMENT: 'Mua vốn trực tiếp',
  PROFIT_REINVESTMENT: 'Tái đầu tư lợi nhuận',
  MATCHING_CONTRIBUTION: 'Đối ứng công ty',
  SWEAT_EQUITY: 'Thưởng đóng góp',
  VESTING_UNLOCK: 'Giải tỏa Vesting',
  CAPITAL_CALL: 'Góp vốn bổ sung',
  GOOD_LEAVER_BUYBACK: 'Mua lại Good Leaver',
  LEGAL_ENTITY_CONVERSION: 'Chuyển đổi pháp nhân',
};

export default function OwnershipWalletPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, capTables, ledgerEntries, customSavedViews = {}, submitApprovalProposal, exportStoreAuditBundle, saveCustomView, deleteCustomView } = useEcofWorkspace();

  const [view, setView] = useState('captable');
  const [search, setSearch] = useState('');
  const [holderGroupFilter, setHolderGroupFilter] = useState('ALL');
  const [vestingFilter, setVestingFilter] = useState('ALL');
  const [ledgerStoreFilter, setLedgerStoreFilter] = useState('ALL');
  const [ledgerMechFilter, setLedgerMechFilter] = useState('ALL');
  const [ledgerSignFilter, setLedgerSignFilter] = useState('ALL');
  const [activeCustomId, setActiveCustomId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'vestedPercentage', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [mechanism, setMechanism] = useState('DIRECT_INVESTMENT');
  const [pctAmount, setPctAmount] = useState(1);
  const [withMatching, setWithMatching] = useState(false);
  const [evidenceRef, setEvidenceRef] = useState('PAYOS-QR-20261130');
  const [toast, setToast] = useState(null);
  const [drawerItem, setDrawerItem] = useState(null);
  const [printOpen, setPrintOpen] = useState(false);
  const [qrConfig, setQrConfig] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const accounts = capTables[activeStoreCode] || [];
  const isAssociate = activeProfile.key === 'ASSOCIATE';

  const q = search.trim().toLowerCase();
  const filteredAccounts = accounts.filter((acc) => {
    const matchSearch =
      !q || `${acc.holderLabel} ${HOLDER_TYPE_LABELS[acc.holderType] || acc.holderType}`.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (holderGroupFilter !== 'ALL' && acc.holderType !== holderGroupFilter) return false;
    if (vestingFilter === 'FULL' && acc.unvestedPercentage > 0) return false;
    if (vestingFilter === 'UNVESTED' && acc.unvestedPercentage <= 0) return false;
    return true;
  });

  const ledgerStores = [...new Set(ledgerEntries.map((l) => l.storeCode))];
  const ledgerMechs = [...new Set(ledgerEntries.map((l) => l.mechanism))];
  const filteredLedger = ledgerEntries.filter((e) => {
    const matchSearch = !q || `${e.storeCode} ${e.mechanism} ${e.actor} ${e.evidenceRef}`.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (ledgerStoreFilter !== 'ALL' && e.storeCode !== ledgerStoreFilter) return false;
    if (ledgerMechFilter !== 'ALL' && e.mechanism !== ledgerMechFilter) return false;
    if (ledgerSignFilter === 'POS' && e.deltaVestedPct <= 0) return false;
    if (ledgerSignFilter === 'NEG' && e.deltaVestedPct >= 0) return false;
    return true;
  });

  const resetFilters = () => {
    setSearch('');
    setHolderGroupFilter('ALL');
    setVestingFilter('ALL');
    setLedgerStoreFilter('ALL');
    setLedgerMechFilter('ALL');
    setLedgerSignFilter('ALL');
    setActiveCustomId(null);
    setPage(1);
  };

  const toggleSort = (key) => {
    setSortConfig((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  };

  const sortedAccounts = sortRows(filteredAccounts, sortConfig);
  const sortedLedger = sortRows(filteredLedger, sortConfig);
  const pagedLedger = paginateRows(sortedLedger, page, pageSize);

  const handleExportCsv = () => {
    if (view === 'captable') {
      exportRowsToCsv(
        `ecof-captable-${activeStore.code}.csv`,
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'Chủ thể sở hữu', accessor: 'holderLabel' },
          { header: 'Nhóm cổ đông', accessor: (r) => HOLDER_TYPE_LABELS[r.holderType] || r.holderType },
          { header: 'Đã Vest (%)', accessor: 'vestedPercentage' },
          { header: 'Chờ Vest (%)', accessor: 'unvestedPercentage' },
          { header: 'Giá trị ước tính (VNĐ)', accessor: (r) => Math.round((activeStore.currentValuationVnd * r.vestedPercentage) / 100) },
          { header: 'Lợi nhuận đã nhận (VNĐ)', accessor: 'totalProfitReceivedVnd' },
        ],
        sortedAccounts,
      );
      setToast({ ok: true, message: `Đã xuất Cap-Table ${activeStore.code} ra file CSV.` });
    } else if (view === 'ledger') {
      exportRowsToCsv(
        'ecof-so-cai-giao-dich.csv',
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'Ngày', accessor: 'date' },
          { header: 'Cửa hàng', accessor: 'storeCode' },
          { header: 'Cơ chế', accessor: (r) => MECHANISM_LABELS[r.mechanism] || r.mechanism },
          { header: 'Nhân sự', accessor: 'actor' },
          { header: 'Biến động Vested (%)', accessor: 'deltaVestedPct' },
          { header: 'Giá trị tiền (VNĐ)', accessor: 'cashVnd' },
          { header: 'Chứng từ', accessor: 'evidenceRef' },
        ],
        sortedLedger,
      );
      setToast({ ok: true, message: `Đã xuất ${sortedLedger.length} bút toán sổ cái ra file CSV.` });
    }
  };

  const cashNeeded = Math.round((activeStore.currentValuationVnd * pctAmount) / 100);
  const matchingPctDelta = mechanism === 'PROFIT_REINVESTMENT' && withMatching ? Number((pctAmount * 0.25).toFixed(2)) : 0;
  const matchingCashVnd = Math.round((activeStore.currentValuationVnd * matchingPctDelta) / 100);
  const myAcc = accounts.find((a) => a.userKey === activeProfile.key);

  const handleSubmitEquity = () => {
    if (isAssociate) {
      setToast({ ok: false, message: 'Cấp Associate hưởng lương độc lập, chưa đủ điều kiện mở Ví cổ phần.' });
      return;
    }
    const res = submitApprovalProposal({
      storeCode: activeStoreCode,
      requestType: mechanism === 'DIRECT_INVESTMENT' ? 'EQUITY_DIRECT_BUY' : 'EQUITY_GRANT',
      title: `${activeProfile.fullName} đề xuất ${mechanism} (+${pctAmount}%${matchingPctDelta > 0 ? ` + ${matchingPctDelta}% Matching` : ''})`,
      summary: `Chuyển +${(pctAmount + matchingPctDelta).toFixed(2)}% Vested từ Holding sang ${activeProfile.fullName} • Giá trị ${formatVnd(cashNeeded)}`,
      makerProfile: activeProfile,
      evidenceRef,
      payload: {
        mechanism,
        targetUserKey: activeProfile.key,
        pctDelta: pctAmount,
        cashVnd: mechanism === 'SWEAT_EQUITY' ? 0 : cashNeeded,
        matchingPctDelta,
        matchingCashVnd,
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Cap-Table 60/20/15/5 & Sổ Cái Đồng Sở Hữu ({activeStore.code})</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Định giá cửa hàng: <strong className="num text-slate-900">{formatVnd(activeStore.currentValuationVnd)}</strong> · 1% cổ phần ={' '}
            <strong className="num text-sky-700">{formatVnd(activeStore.currentValuationVnd / 100)}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPrintOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Printer className="h-3.5 w-3.5" /> Xuất Xác Nhận Vốn PDF
        </button>
      </div>

      <SavedViewTabs
        views={[
          { key: 'captable', label: 'Cap-Table Cửa Hàng', count: accounts.length },
          { key: 'ledger', label: 'Sổ Cái Giao Dịch', count: ledgerEntries.length },
          { key: 'accumulate', label: '5 Cơ Chế Tích Lũy Vốn' },
          { key: 'protection', label: 'Vesting, Mua Lại & Chống Pha Loãng' },
        ]}
        activeView={view}
        onSelectView={(k) => {
          setView(k);
          setActiveCustomId(null);
          setPage(1);
          setSortConfig({ key: k === 'ledger' ? 'date' : 'vestedPercentage', dir: 'desc' });
        }}
        customViews={customSavedViews.ownership || []}
        activeCustomViewId={activeCustomId}
        onApplyCustomView={(cv) => {
          const s = cv.snapshot || {};
          if (s.view) setView(s.view);
          setLedgerStoreFilter(s.ledgerStoreFilter || 'ALL');
          setLedgerMechFilter(s.ledgerMechFilter || 'ALL');
          setHolderGroupFilter(s.holderGroupFilter || 'ALL');
          setSearch(s.search || '');
          setActiveCustomId(cv.id);
          setPage(1);
        }}
        onSaveCustomView={
          view === 'captable' || view === 'ledger'
            ? (name) => {
                const res = saveCustomView('ownership', name, { view, ledgerStoreFilter, ledgerMechFilter, holderGroupFilter, search });
                if (res.ok) setActiveCustomId(res.id);
                setToast(res);
              }
            : undefined
        }
        onDeleteCustomView={(id) => {
          deleteCustomView('ownership', id);
          if (activeCustomId === id) setActiveCustomId(null);
        }}
        onExportCsv={view === 'captable' || view === 'ledger' ? handleExportCsv : undefined}
        searchValue={view === 'captable' || view === 'ledger' ? search : null}
        onSearchChange={view === 'captable' || view === 'ledger' ? setSearch : null}
        searchPlaceholder={
          view === 'captable'
            ? 'Tìm tên cổ đông hoặc nhóm sở hữu...'
            : 'Tìm cửa hàng, cơ chế, nhân sự hoặc chứng từ...'
        }
        filters={
          view === 'captable'
            ? [
                {
                  key: 'holderGroup',
                  label: 'Nhóm cổ đông',
                  value: holderGroupFilter,
                  onChange: setHolderGroupFilter,
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    ...Object.entries(HOLDER_TYPE_LABELS).map(([k, v]) => ({ value: k, label: v })),
                  ],
                },
                {
                  key: 'vestingStatus',
                  label: 'Vesting',
                  value: vestingFilter,
                  onChange: setVestingFilter,
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    { value: 'FULL', label: 'Đã Vest hoàn toàn' },
                    { value: 'UNVESTED', label: 'Còn cổ phần chờ Vest' },
                  ],
                },
              ]
            : view === 'ledger'
              ? [
                  {
                    key: 'ledgerStore',
                    label: 'Cửa hàng',
                    value: ledgerStoreFilter,
                    onChange: setLedgerStoreFilter,
                    options: [{ value: 'ALL', label: 'Tất cả' }, ...ledgerStores.map((c) => ({ value: c, label: c }))],
                  },
                  {
                    key: 'ledgerMech',
                    label: 'Cơ chế',
                    value: ledgerMechFilter,
                    onChange: setLedgerMechFilter,
                    options: [
                      { value: 'ALL', label: 'Tất cả' },
                      ...ledgerMechs.map((m) => ({ value: m, label: MECHANISM_LABELS[m] || m })),
                    ],
                  },
                  {
                    key: 'ledgerSign',
                    label: 'Biến động',
                    value: ledgerSignFilter,
                    onChange: setLedgerSignFilter,
                    options: [
                      { value: 'ALL', label: 'Tất cả' },
                      { value: 'POS', label: 'Tăng cổ phần (+)' },
                      { value: 'NEG', label: 'Giảm / Thu hồi (-)' },
                    ],
                  },
                ]
              : []
        }
        onResetFilters={view === 'captable' || view === 'ledger' ? resetFilters : undefined}
        resultCount={
          view === 'captable'
            ? filteredAccounts.length
            : view === 'ledger'
              ? filteredLedger.length
              : undefined
        }
        totalCount={
          view === 'captable' ? accounts.length : view === 'ledger' ? ledgerEntries.length : undefined
        }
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
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="w-10 px-3 py-3 text-center">#</th>
                    <SortableTh label="Chủ thể sở hữu" sortKey="holderLabel" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                    <SortableTh label="Nhóm cổ đông" sortKey="holderType" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                    <SortableTh label="Đã Vest" sortKey="vestedPercentage" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                    <SortableTh label="Chờ Vest" sortKey="unvestedPercentage" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                    <th className="px-4 py-3 text-right">Giá trị ước tính</th>
                    <SortableTh label="Lợi nhuận đã nhận" sortKey="totalProfitReceivedVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                    <th className="px-4 py-3 text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sortedAccounts.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="px-4 py-8 text-center text-xs text-slate-500">
                        Không có cổ đông khớp bộ lọc hiện tại.{' '}
                        <button type="button" onClick={resetFilters} className="font-semibold text-sky-700 underline">
                          Xóa bộ lọc
                        </button>
                      </td>
                    </tr>
                  ) : (
                    sortedAccounts.map((acc, idx) => (
                      <tr
                        key={acc.id}
                        onClick={() =>
                          setDrawerItem({
                            title: acc.holderLabel,
                            subtitle: `${activeStore.code} · ${HOLDER_TYPE_LABELS[acc.holderType] || acc.holderType}`,
                            badge: `${acc.vestedPercentage}% Vested`,
                            entityKey: activeStore.code,
                            fields: [
                              { label: 'Nhóm cổ đông', value: HOLDER_TYPE_LABELS[acc.holderType] || acc.holderType },
                              { label: 'Tỷ lệ đã xác lập (Vested)', value: `${acc.vestedPercentage}%` },
                              { label: 'Quyền chờ xác lập (Unvested)', value: `${acc.unvestedPercentage}%` },
                              { label: 'Giá trị vốn ước tính', value: formatVnd((activeStore.currentValuationVnd * acc.vestedPercentage) / 100) },
                              { label: 'Lợi nhuận đã chia lũy kế', value: formatVnd(acc.totalProfitReceivedVnd) },
                            ],
                          })
                        }
                        className="cursor-pointer hover:bg-sky-50/50"
                      >
                        <td className="num px-3 py-3 text-center text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900">{acc.holderLabel}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${HOLDER_BADGE_COLORS[acc.holderType] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                            {HOLDER_TYPE_LABELS[acc.holderType] || acc.holderType}
                          </span>
                        </td>
                        <td className="num px-4 py-3 text-right font-bold text-emerald-700">
                          <span className="inline-flex items-center gap-1"><Unlock className="h-3.5 w-3.5" /> {acc.vestedPercentage}%</span>
                        </td>
                        <td className="num px-4 py-3 text-right text-amber-700">
                          <span className="inline-flex items-center gap-1"><Lock className="h-3.5 w-3.5" /> {acc.unvestedPercentage}%</span>
                        </td>
                        <td className="num px-4 py-3 text-right font-medium">{formatVnd((activeStore.currentValuationVnd * acc.vestedPercentage) / 100)}</td>
                        <td className="num px-4 py-3 text-right font-semibold text-slate-900">{formatVnd(acc.totalProfitReceivedVnd)}</td>
                        <td className="px-4 py-3 text-right"><Eye className="ml-auto h-4 w-4 text-slate-400" /></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {view === 'ledger' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <SortableTh label="Ngày" sortKey="date" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Cửa hàng" sortKey="storeCode" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Cơ chế ghi nhận" sortKey="mechanism" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Nhân sự" sortKey="actor" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Biến động Vested" sortKey="deltaVestedPct" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <SortableTh label="Giá trị tiền" sortKey="cashVnd" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" align="right" />
                  <th className="px-4 py-3">Chứng từ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedLedger.items.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-xs text-slate-500">
                      Không có bút toán khớp bộ lọc.{' '}
                      <button type="button" onClick={resetFilters} className="font-semibold text-sky-700 underline">
                        Xóa bộ lọc
                      </button>
                    </td>
                  </tr>
                ) : (
                  pagedLedger.items.map((e, idx) => (
                    <tr key={e.id} className="hover:bg-slate-50">
                      <td className="num px-3 py-3 text-center text-slate-400">{pagedLedger.startIndex + idx}</td>
                      <td className="num px-4 py-3 text-slate-500">{e.date}</td>
                      <td className="px-4 py-3 font-mono font-bold text-sky-700">{e.storeCode}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
                          {MECHANISM_LABELS[e.mechanism] || e.mechanism}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{e.actor}</td>
                      <td className={`num px-4 py-3 text-right font-bold ${e.deltaVestedPct >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {e.deltaVestedPct >= 0 ? `+${e.deltaVestedPct}` : e.deltaVestedPct}%
                      </td>
                      <td className="num px-4 py-3 text-right font-medium">{formatVnd(e.cashVnd)}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600">{e.evidenceRef}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <CrmTablePagination page={pagedLedger.page} pageSize={pagedLedger.pageSize} totalItems={pagedLedger.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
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
                <div className="mt-1 flex gap-2">
                  <input type="text" value={evidenceRef} onChange={(e) => setEvidenceRef(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs" />
                  {mechanism !== 'SWEAT_EQUITY' && (
                    <button
                      type="button"
                      onClick={() =>
                        setQrConfig({
                          amountVnd: cashNeeded,
                          description: `ECOF ${activeStore.code} ${activeProfile.key} ${pctAmount}PCT`,
                          onConfirmed: (tx) => setEvidenceRef(tx),
                        })
                      }
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                    >
                      <QrCode className="h-3.5 w-3.5" /> Tạo Mã VietQR
                    </button>
                  )}
                </div>
              </label>
              <div className="flex flex-col justify-end gap-2">
                {mechanism === 'PROFIT_REINVESTMENT' && (
                  <label className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-medium text-emerald-900">
                    <input type="checkbox" checked={withMatching} onChange={(e) => setWithMatching(e.target.checked)} className="accent-emerald-600" />
                    Áp dụng chính sách Matching công ty đối ứng +25% (+{(pctAmount * 0.25).toFixed(2)}%)
                  </label>
                )}
                <button type="button" onClick={handleSubmitEquity} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A1628] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800">
                  <Send className="h-3.5 w-3.5" /> Gửi Phê Duyệt ({mechanism === 'SWEAT_EQUITY' ? '0 đ' : formatVnd(cashNeeded)})
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'protection' && (
        <div className="space-y-4">
          <DilutionAndVestingPanel
            activeStore={activeStore}
            activeProfile={activeProfile}
            accounts={accounts}
            myAcc={myAcc}
            onSubmitProposal={submitApprovalProposal}
            onOpenQr={(amountVnd, description, onConfirmed) => setQrConfig({ amountVnd, description, onConfirmed })}
            onNotify={setToast}
          />
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Mua Lại Vốn Khi Nghỉ Việc / Chuyển Xe (Good Leaver)</h2>
            <p className="mt-1 text-xs text-slate-600">
              Phần cổ phần đã xác lập (Vested) được định giá minh bạch để mua lại theo điều kiện thanh toán rõ ràng; phần Unvested xử lý theo thỏa thuận.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 text-xs">
              <span>
                Tài khoản: <strong>{activeProfile.fullName}</strong> · Vested: <strong className="num">{myAcc?.vestedPercentage || 0}%</strong> (Giá trị:{' '}
                <strong className="num">{formatVnd(((myAcc?.vestedPercentage || 0) * activeStore.currentValuationVnd) / 100)}</strong>)
              </span>
              <button type="button" onClick={handleSubmitBuyback} className="rounded-lg bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                Tạo Hồ Sơ Mua Lại Vốn Gửi Duyệt
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Scale className="h-4 w-4 text-sky-700" /> Chuyển Đổi Pháp Lý 2 Giai Đoạn (Mục 13)
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Không đánh đồng thưởng lợi nhuận với sở hữu vốn. Giai đoạn 1 thử nghiệm chia sẻ lợi nhuận tại điểm bán công ty mẹ; khi đạt chuẩn mới chuyển sang pháp nhân đồng sở hữu 60/20/15/5.
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                <span>
                  Trạng thái <strong>{activeStore.code}</strong>:{' '}
                  <strong className={activeStore.legalStage === 'CO_OWNED_ENTITY' ? 'text-emerald-700' : 'text-sky-700'}>
                    {activeStore.legalStage === 'CO_OWNED_ENTITY' ? 'CO_OWNED_ENTITY (Pháp nhân Đồng sở hữu)' : 'PROFIT_SHARING_PILOT (Thí điểm chia lời)'}
                  </strong>
                </span>
                {activeStore.legalStage === 'PROFIT_SHARING_PILOT' && (
                  <button
                    type="button"
                    onClick={() =>
                      setToast(
                        submitApprovalProposal({
                          storeCode: activeStore.code,
                          requestType: 'LEGAL_STAGE_UPGRADE',
                          title: `Chuyển đổi pháp lý ${activeStore.code} sang Đồng sở hữu (60/20/15/5)`,
                          summary: `Nâng cấp từ PROFIT_SHARING_PILOT lên CO_OWNED_ENTITY kèm hợp đồng nhượng quyền nội bộ.`,
                          makerProfile: activeProfile,
                          evidenceRef: `LEGAL-UPG-${activeStore.code}`,
                          payload: { nextStage: 'CO_OWNED_ENTITY' },
                        }),
                      )
                    }
                    className="rounded-lg bg-[#0A1628] px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
                  >
                    Đề xuất lên Đồng sở hữu
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-base font-bold text-slate-900">Đóng Cửa / Tranh Chấp & Kiểm Tra Độc Lập (Mục 13)</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Khi đóng cửa hoặc phát sinh tranh chấp, toàn bộ Cap-Table, bút toán Append-Only và chứng từ SHA-256 được đóng gói xuất ra cho kiểm toán viên độc lập đối soát.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setToast(exportStoreAuditBundle(activeStore.code, activeProfile.fullName))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                >
                  <Download className="h-3.5 w-3.5" /> Xuất Gói Kiểm Toán Độc Lập (.JSON)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setToast(
                      submitApprovalProposal({
                        storeCode: activeStore.code,
                        requestType: 'DISPUTE_AUDIT',
                        title: `Yêu cầu kiểm tra độc lập & đối soát tài sản — ${activeStore.code}`,
                        summary: `Kích hoạt rà soát độc lập công nợ, quỹ dự phòng ${formatVnd(activeStore.reserveFundBalanceVnd)} và quyền lợi cổ đông.`,
                        makerProfile: activeProfile,
                        evidenceRef: `INDEP-AUDIT-${activeStore.code}`,
                        payload: {},
                      }),
                    )
                  }
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Lập Hồ Sơ Đối Soát Độc Lập
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <VietQrPaymentModal
        open={Boolean(qrConfig)}
        onClose={() => setQrConfig(null)}
        storeCode={activeStore.code}
        amountVnd={qrConfig?.amountVnd || 0}
        description={qrConfig?.description || ''}
        onConfirmed={(tx) => {
          if (qrConfig?.onConfirmed) qrConfig.onConfirmed(tx);
          setToast({ ok: true, message: `Đã nhận webhook PayOS xác thực mã giao dịch ${tx}.` });
        }}
      />

      <PrintableVoucherModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        mode="equity"
        store={activeStore}
        accounts={accounts}
        actorProfile={activeProfile}
      />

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
