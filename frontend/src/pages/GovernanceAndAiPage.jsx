import { useState } from 'react';
import { Check, Download, Eye, ShieldCheck, X } from 'lucide-react';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import AiAdvisorConsole from '../components/AiAdvisorConsole';
import { CrmTablePagination, SortableTh } from '../components/CrmTableControls';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';
import { exportRowsToCsv, paginateRows, sortRows } from '../utils/crmTableUtils';

const REQUEST_TYPE_LABELS = {
  PNL_CLOSING: 'Chốt sổ P&L',
  EQUITY_DIRECT_BUY: 'Mua vốn trực tiếp',
  EQUITY_GRANT: 'Cấp/Tái đầu tư cổ phần',
  VESTING_UNLOCK: 'Giải tỏa Vesting',
  CAPITAL_CALL: 'Gọi vốn bổ sung',
  LEAVER_BUYBACK: 'Mua lại vốn nghỉ việc',
  LEGAL_STAGE_UPGRADE: 'Chuyển đổi pháp nhân',
};

const APPROVAL_STATUS_LABELS = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
};

export default function GovernanceAndAiPage() {
  const { activeProfile, activeStoreCode } = useRoleDemo();
  const { stores, inventory, approvals, auditLogs, cellReplications, decideApproval, restockFromHolding, exportStoreAuditBundle } = useEcofWorkspace();

  const [view, setView] = useState('pending');
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [checkerFilter, setCheckerFilter] = useState('ALL');
  const [auditGroupFilter, setAuditGroupFilter] = useState('ALL');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', dir: 'desc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [drawerTicket, setDrawerTicket] = useState(null);
  const [toast, setToast] = useState(null);

  const activeStore = stores.find((s) => s.code === activeStoreCode) || stores[0];
  const approvalStores = [...new Set(approvals.map((a) => a.storeCode))];
  const approvalTypes = [...new Set(approvals.map((a) => a.requestType))];

  const q = search.trim().toLowerCase();
  const filteredApprovals = approvals.filter((a) => {
    const matchText = !q || `${a.code} ${a.storeCode} ${a.title} ${a.makerName} ${a.evidenceRef}`.toLowerCase().includes(q);
    if (!matchText) return false;
    if (view === 'pending' && a.status !== 'PENDING') return false;
    if (view === 'approved' && a.status !== 'APPROVED') return false;
    if (storeFilter !== 'ALL' && a.storeCode !== storeFilter) return false;
    if (typeFilter !== 'ALL' && a.requestType !== typeFilter) return false;
    if (checkerFilter === 'CAN_APPROVE' && a.makerKey === activeProfile.key) return false;
    if (checkerFilter === 'SELF_CREATED' && a.makerKey !== activeProfile.key) return false;
    return true;
  });

  const filteredLogs = auditLogs.filter((l) => {
    const matchText = !q || `${l.actor} ${l.action} ${l.evidenceRef}`.toLowerCase().includes(q);
    if (!matchText) return false;
    const text = `${l.action} ${l.evidenceRef}`.toUpperCase();
    if (auditGroupFilter === 'POS' && !text.includes('SHIFT') && !text.includes('POS') && !text.includes('HOLD') && !text.includes('WASTAGE')) return false;
    if (auditGroupFilter === 'PNL' && !text.includes('P&L') && !text.includes('PNL')) return false;
    if (auditGroupFilter === 'EQUITY' && !text.includes('CỔ PHẦN') && !text.includes('AUDIT') && !text.includes('TK-')) return false;
    if (auditGroupFilter === 'CELL' && !text.includes('NHÂN BẢN') && !text.includes('CELL') && !text.includes('THĂNG CẤP')) return false;
    return true;
  });

  const resetFilters = () => {
    setSearch('');
    setStoreFilter('ALL');
    setTypeFilter('ALL');
    setCheckerFilter('ALL');
    setAuditGroupFilter('ALL');
    setPage(1);
  };

  const toggleSort = (key) => {
    setSortConfig((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  };

  const isApprovalView = view === 'pending' || view === 'all' || view === 'approved';
  const sortedApprovals = sortRows(filteredApprovals, sortConfig);
  const pagedApprovals = paginateRows(sortedApprovals, page, pageSize);

  const handleExportCsv = () => {
    if (isApprovalView) {
      exportRowsToCsv(
        'ecof-phe-duyet-maker-checker.csv',
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'Mã hồ sơ', accessor: 'code' },
          { header: 'Cửa hàng', accessor: 'storeCode' },
          { header: 'Loại hồ sơ', accessor: (r) => REQUEST_TYPE_LABELS[r.requestType] || r.requestType },
          { header: 'Nội dung', accessor: 'title' },
          { header: 'Maker', accessor: 'makerName' },
          { header: 'Chứng từ', accessor: 'evidenceRef' },
          { header: 'Trạng thái', accessor: (r) => APPROVAL_STATUS_LABELS[r.status] || r.status },
        ],
        sortedApprovals,
      );
      setToast({ ok: true, message: `Đã xuất ${sortedApprovals.length} hồ sơ phê duyệt ra file CSV.` });
    } else if (view === 'audit') {
      exportRowsToCsv(
        'ecof-audit-log-hash.csv',
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'Thời gian', accessor: 'timestamp' },
          { header: 'Người thực hiện', accessor: 'actor' },
          { header: 'Hành động', accessor: 'action' },
          { header: 'Chứng từ', accessor: 'evidenceRef' },
          { header: 'SHA256', accessor: 'hash' },
        ],
        filteredLogs,
      );
      setToast({ ok: true, message: `Đã xuất ${filteredLogs.length} bản ghi Audit Log ra file CSV.` });
    }
  };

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
        filters={
          isApprovalView
            ? [
                {
                  key: 'storeFilter',
                  label: 'Cửa hàng',
                  value: storeFilter,
                  onChange: setStoreFilter,
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...approvalStores.map((c) => ({ value: c, label: c }))],
                },
                {
                  key: 'typeFilter',
                  label: 'Loại hồ sơ',
                  value: typeFilter,
                  onChange: setTypeFilter,
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    ...approvalTypes.map((t) => ({ value: t, label: REQUEST_TYPE_LABELS[t] || t })),
                  ],
                },
                {
                  key: 'checkerFilter',
                  label: 'Quyền duyệt',
                  value: checkerFilter,
                  onChange: setCheckerFilter,
                  options: [
                    { value: 'ALL', label: 'Tất cả' },
                    { value: 'CAN_APPROVE', label: 'Tôi có thể duyệt (Maker != tôi)' },
                    { value: 'SELF_CREATED', label: 'Do tôi tạo (Chặn tự duyệt)' },
                  ],
                },
              ]
            : view === 'audit'
              ? [
                  {
                    key: 'auditGroup',
                    label: 'Nghiệp vụ',
                    value: auditGroupFilter,
                    onChange: setAuditGroupFilter,
                    options: [
                      { value: 'ALL', label: 'Tất cả' },
                      { value: 'POS', label: 'POS & Chuỗi cung ứng' },
                      { value: 'PNL', label: 'Chốt P&L tháng' },
                      { value: 'EQUITY', label: 'Cổ phần & Hồ sơ duyệt' },
                      { value: 'CELL', label: 'Nhân bản & Academy' },
                    ],
                  },
                ]
              : []
        }
        onResetFilters={view === 'ai' ? undefined : resetFilters}
        onExportCsv={view === 'ai' ? undefined : handleExportCsv}
        resultCount={isApprovalView ? filteredApprovals.length : view === 'audit' ? filteredLogs.length : undefined}
        totalCount={isApprovalView ? approvals.length : view === 'audit' ? auditLogs.length : undefined}
        searchValue={view === 'ai' ? null : search}
        onSearchChange={view === 'ai' ? null : setSearch}
        searchPlaceholder="Tìm theo mã TK-2601, cửa hàng, Maker, chứng từ..."
      />

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      {isApprovalView && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <SortableTh label="Mã & Cửa hàng" sortKey="code" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Loại & Nội dung đề xuất" sortKey="requestType" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Maker & Chứng từ" sortKey="makerName" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Trạng thái" sortKey="status" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <th className="px-4 py-3 text-right">Xử lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedApprovals.items.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-xs text-slate-500">
                      Không có hồ sơ nào trong bộ lọc hiện tại.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          resetFilters();
                          setView('all');
                        }}
                        className="font-semibold text-sky-700 underline"
                      >
                        Xem tất cả hồ sơ
                      </button>
                    </td>
                  </tr>
                ) : (
                  pagedApprovals.items.map((item, idx) => {
                    const isSelf = item.makerKey === activeProfile.key;
                    const isPending = item.status === 'PENDING';
                    return (
                      <tr key={item.id} onClick={() => setDrawerTicket(item)} className="cursor-pointer hover:bg-sky-50/40">
                        <td className="num px-3 py-3 text-center text-slate-400">{pagedApprovals.startIndex + idx}</td>
                        <td className="px-4 py-3">
                          <div className="font-mono font-bold text-sky-700">{item.code}</div>
                          <div className="font-semibold text-slate-700">{item.storeCode}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 mb-1">
                            {REQUEST_TYPE_LABELS[item.requestType] || item.requestType}
                          </span>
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
                            {APPROVAL_STATUS_LABELS[item.status] || item.status}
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
                  })
                )}
              </tbody>
            </table>
          </div>
          <CrmTablePagination page={pagedApprovals.page} pageSize={pagedApprovals.pageSize} totalItems={pagedApprovals.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </div>
      )}

      {view === 'audit' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Nhật Ký Kiểm Toán Bất Biến ({filteredLogs.length})
            </h2>
            <button
              type="button"
              onClick={() => setToast(exportStoreAuditBundle(activeStore.code, activeProfile.fullName))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
            >
              <Download className="h-3.5 w-3.5" /> Tải Gói Kiểm Toán Độc Lập (.JSON)
            </button>
          </div>
          <div className="space-y-2">
            {filteredLogs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Không có nhật ký nào khớp từ khóa.{' '}
                <button type="button" onClick={() => setSearch('')} className="font-semibold text-sky-700 underline">
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              filteredLogs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="font-mono text-slate-400">{log.timestamp}</span> · <strong>{log.actor}</strong>: {log.action}
                  </div>
                  <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700">{log.evidenceRef} | {log.hash}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {view === 'ai' && (
        <AiAdvisorConsole
          activeStore={activeStore}
          stores={stores}
          inventory={inventory}
          cellReplications={cellReplications}
          activeProfile={activeProfile}
          onRestock={restockFromHolding}
          onToast={setToast}
        />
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
