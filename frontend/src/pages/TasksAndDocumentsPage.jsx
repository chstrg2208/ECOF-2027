import { useState } from 'react';
import { CalendarClock, CheckCircle2, Columns3, FileText, FolderPlus, LayoutGrid, List, Plus, ShieldAlert } from 'lucide-react';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { useRoleDemo } from '../context/RoleDemoContext';
import { CrmTablePagination, SortableTh } from '../components/CrmTableControls';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';
import { exportRowsToCsv, paginateRows, sortRows } from '../utils/crmTableUtils';

const PRIORITY_BADGE = {
  URGENT: 'bg-rose-50 text-rose-700 border-rose-200',
  HIGH: 'bg-amber-50 text-amber-800 border-amber-200',
  MEDIUM: 'bg-sky-50 text-sky-700 border-sky-200',
  LOW: 'bg-slate-100 text-slate-600 border-slate-200',
};

const PRIORITY_LABEL = { URGENT: 'Khẩn cấp', HIGH: 'Cao', MEDIUM: 'Trung bình', LOW: 'Thấp' };
const TASK_STATUS_LABEL = { NOT_STARTED: 'Chưa làm', IN_PROGRESS: 'Đang xử lý', COMPLETED: 'Hoàn thành' };
const NEXT_TASK_STATUS = { NOT_STARTED: 'IN_PROGRESS', IN_PROGRESS: 'COMPLETED', COMPLETED: 'NOT_STARTED' };
const TASK_TYPE_LABEL = {
  PNL_CLOSE: 'Chốt sổ P&L',
  FINANCE_AUDIT: 'Kiểm tra Quỹ & Phí',
  INVENTORY: 'Kiểm kê Kho BOM',
  COMPLIANCE: 'Pháp lý & ATTP',
  STORE_OPS: 'Vận hành cửa hàng',
  CELL_REPLICATION: 'Nhân bản tế bào',
  EQUITY_OPS: 'Vốn & Maker-Checker',
  ACADEMY: 'Đào tạo Academy',
};

const DOC_CAT_LABEL = {
  LEGAL_CONTRACT: 'Hợp đồng Đồng sở hữu / Pilot',
  PNL_STATEMENT: 'Sao kê chốt P&L',
  EQUITY_CERT: 'Xác nhận Ví cổ phần',
  LICENSE_ATTP: 'Giấy phép VSATTP',
  SUPPLY_CATALOG: 'Bảng giá công khai Holding',
};

const VALIDITY_STYLE = {
  VALID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  EXPIRING_SOON: 'bg-amber-50 text-amber-800 border-amber-200',
  PERMANENT: 'bg-slate-100 text-slate-700 border-slate-200',
};

const VALIDITY_LABEL = { VALID: 'Còn hạn', EXPIRING_SOON: 'Sắp hết hạn', PERMANENT: 'Vĩnh viễn' };

export default function TasksAndDocumentsPage() {
  const { activeProfile } = useRoleDemo();
  const {
    stores,
    opsTasks = [],
    entityFiles = [],
    customSavedViews = {},
    createOpsTask,
    updateOpsTaskStatus,
    addEntityDocument,
    saveCustomView,
    deleteCustomView,
  } = useEcofWorkspace();

  const [view, setView] = useState('tasks-all');
  const [viewMode, setViewMode] = useState('list');
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [docCatFilter, setDocCatFilter] = useState('ALL');
  const [docValidityFilter, setDocValidityFilter] = useState('ALL');
  const [activeCustomId, setActiveCustomId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'dueDate', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', storeCode: 'M1-HCM-001', priority: 'HIGH', taskType: 'STORE_OPS', dueDate: '2026-12-10' });
  const [docForm, setDocForm] = useState({ fileName: '', storeCode: 'M1-HCM-001', category: 'LEGAL_CONTRACT', expiryDate: '2027-12-31' });
  const [drawerTask, setDrawerTask] = useState(null);
  const [toast, setToast] = useState(null);

  const isDocTab = view === 'doc-library';
  const q = search.trim().toLowerCase();

  const filteredTasks = opsTasks.filter((t) => {
    const matchSearch = !q || `${t.code} ${t.title} ${t.assigneeName} ${t.storeCode} ${t.relatedEntityCode || ''}`.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (view === 'tasks-urgent' && !((t.priority === 'URGENT' || t.priority === 'HIGH') && t.status !== 'COMPLETED')) return false;
    if (storeFilter !== 'ALL' && t.storeCode !== storeFilter) return false;
    if (typeFilter !== 'ALL' && t.taskType !== typeFilter) return false;
    if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
    if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
    return true;
  });

  const filteredDocs = entityFiles.filter((d) => {
    const matchSearch = !q || `${d.code} ${d.fileName} ${d.storeCode} ${d.uploadedBy}`.toLowerCase().includes(q);
    if (!matchSearch) return false;
    if (storeFilter !== 'ALL' && d.storeCode !== storeFilter) return false;
    if (docCatFilter !== 'ALL' && d.category !== docCatFilter) return false;
    if (docValidityFilter !== 'ALL' && d.validityStatus !== docValidityFilter) return false;
    return true;
  });

  const toggleSort = (key) => {
    setSortConfig((prev) => (prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));
    setPage(1);
  };

  const sortedTasks = sortRows(filteredTasks, sortConfig);
  const pagedTasks = paginateRows(sortedTasks, page, pageSize);

  const sortedDocs = sortRows(filteredDocs, sortConfig);
  const pagedDocs = paginateRows(sortedDocs, page, pageSize);

  const resetAll = () => {
    setSearch('');
    setStoreFilter('ALL');
    setTypeFilter('ALL');
    setPriorityFilter('ALL');
    setStatusFilter('ALL');
    setDocCatFilter('ALL');
    setDocValidityFilter('ALL');
    setActiveCustomId(null);
    setPage(1);
  };

  const handleExport = () => {
    if (isDocTab) {
      exportRowsToCsv(
        'ecof-thu-vien-chung-tu.csv',
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'Mã chứng từ', accessor: 'code' },
          { header: 'Tên tệp', accessor: 'fileName' },
          { header: 'Phân loại', accessor: (r) => DOC_CAT_LABEL[r.category] || r.category },
          { header: 'Cửa hàng', accessor: 'storeCode' },
          { header: 'Hiệu lực', accessor: (r) => VALIDITY_LABEL[r.validityStatus] || r.validityStatus },
          { header: 'Hạn hiệu lực', accessor: 'expiryDate' },
        ],
        sortedDocs,
      );
      setToast({ ok: true, message: `Đã xuất ${sortedDocs.length} chứng từ ra file CSV.` });
    } else {
      exportRowsToCsv(
        'ecof-cong-viec-van-hanh.csv',
        [
          { header: 'STT', accessor: (_, i) => i + 1 },
          { header: 'Mã việc', accessor: 'code' },
          { header: 'Công việc', accessor: 'title' },
          { header: 'Cửa hàng', accessor: 'storeCode' },
          { header: 'Ưu tiên', accessor: (r) => PRIORITY_LABEL[r.priority] || r.priority },
          { header: 'Trạng thái', accessor: (r) => TASK_STATUS_LABEL[r.status] || r.status },
          { header: 'Hạn chót', accessor: 'dueDate' },
          { header: 'Phụ trách', accessor: 'assigneeName' },
        ],
        sortedTasks,
      );
      setToast({ ok: true, message: `Đã xuất ${sortedTasks.length} công việc ra file CSV.` });
    }
  };

  const handleSubmitCreate = (e) => {
    e.preventDefault();
    const res = isDocTab
      ? addEntityDocument(docForm, activeProfile.fullName)
      : createOpsTask(taskForm, activeProfile.fullName);
    setToast(res);
    if (res.ok) {
      setShowCreateForm(false);
      setTaskForm((f) => ({ ...f, title: '' }));
      setDocForm((d) => ({ ...d, fileName: '' }));
    }
  };

  const pageCustomViews = customSavedViews['tasks-docs'] || [];
  const storeCodes = [...new Set(stores.map((s) => s.code))];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Công Việc Vận Hành, Nhắc Hạn SLA & Thư Viện Chứng Từ</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Theo dõi lịch chốt P&L ngày 05, kiểm tra quỹ 30% ngày 15, hạn giấy phép VSATTP và toàn bộ hồ sơ pháp lý chuỗi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((s) => !s)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          {isDocTab ? <FolderPlus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {isDocTab ? '+ Lưu Chứng Từ Mới' : '+ Giao Việc Mới'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-2.5 text-xs text-sky-900">
        <CalendarClock className="h-4 w-4 shrink-0 text-sky-700" />
        <span>
          <strong>Quy tắc nhắc việc tự động:</strong> Ngày <strong>05</strong> hàng tháng nhắc nộp sao kê chốt P&L; Ngày <strong>15</strong> đối soát phí 5% & Quỹ dự phòng 30%; trước <strong>15 ngày</strong> cảnh báo gia hạn VSATTP.
        </span>
      </div>

      {showCreateForm && (
        <form onSubmit={handleSubmitCreate} className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 gap-3 md:grid-cols-5">
          {isDocTab ? (
            <>
              <input
                type="text"
                value={docForm.fileName}
                onChange={(e) => setDocForm((d) => ({ ...d, fileName: e.target.value }))}
                placeholder="Tên tệp PDF (VD: HopDong_Xe13.pdf)"
                className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <select value={docForm.storeCode} onChange={(e) => setDocForm((d) => ({ ...d, storeCode: e.target.value }))} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs">
                <option value="ALL_CHAIN">Toàn chuỗi ECOF</option>
                {storeCodes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={docForm.category} onChange={(e) => setDocForm((d) => ({ ...d, category: e.target.value }))} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs">
                {Object.entries(DOC_CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button type="submit" className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Lưu Chứng Từ</button>
            </>
          ) : (
            <>
              <input
                type="text"
                value={taskForm.title}
                onChange={(e) => setTaskForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Nội dung công việc cần giao..."
                className="md:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-xs"
              />
              <select value={taskForm.storeCode} onChange={(e) => setTaskForm((f) => ({ ...f, storeCode: e.target.value }))} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs">
                {storeCodes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={taskForm.priority} onChange={(e) => setTaskForm((f) => ({ ...f, priority: e.target.value }))} className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs">
                {Object.entries(PRIORITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <button type="submit" className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700">Tạo Công Việc</button>
            </>
          )}
        </form>
      )}

      <SavedViewTabs
        views={[
          { key: 'tasks-all', label: 'Tất Cả Công Việc', count: opsTasks.length },
          {
            key: 'tasks-urgent',
            label: 'Cần Xử Lý Gấp (SLA)',
            count: opsTasks.filter((t) => (t.priority === 'URGENT' || t.priority === 'HIGH') && t.status !== 'COMPLETED').length,
          },
          { key: 'doc-library', label: 'Thư Viện Hợp Đồng & Giấy Phép', count: entityFiles.length },
        ]}
        activeView={view}
        onSelectView={(k) => {
          setView(k);
          setActiveCustomId(null);
          setViewMode('list');
          setPage(1);
        }}
        customViews={pageCustomViews}
        activeCustomViewId={activeCustomId}
        onApplyCustomView={(cv) => {
          const s = cv.snapshot || {};
          if (s.view) setView(s.view);
          setStoreFilter(s.storeFilter || 'ALL');
          setPriorityFilter(s.priorityFilter || 'ALL');
          setStatusFilter(s.statusFilter || 'ALL');
          setSearch(s.search || '');
          setActiveCustomId(cv.id);
          setPage(1);
        }}
        onSaveCustomView={(name) => {
          const res = saveCustomView('tasks-docs', name, { view, storeFilter, priorityFilter, statusFilter, search });
          if (res.ok) setActiveCustomId(res.id);
          setToast(res);
        }}
        onDeleteCustomView={(id) => {
          deleteCustomView('tasks-docs', id);
          if (activeCustomId === id) setActiveCustomId(null);
        }}
        viewModes={
          isDocTab
            ? [
                { key: 'list', label: 'Danh sách', icon: List },
                { key: 'grid', label: 'Thư mục thẻ', icon: LayoutGrid },
              ]
            : [
                { key: 'list', label: 'Danh sách', icon: List },
                { key: 'kanban', label: 'Kanban Việc', icon: Columns3 },
              ]
        }
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        filters={
          isDocTab
            ? [
                {
                  key: 'store',
                  label: 'Cửa hàng',
                  value: storeFilter,
                  onChange: (v) => { setStoreFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, { value: 'ALL_CHAIN', label: 'Toàn chuỗi ECOF' }, ...storeCodes.map((c) => ({ value: c, label: c }))],
                },
                {
                  key: 'docCat',
                  label: 'Phân loại',
                  value: docCatFilter,
                  onChange: (v) => { setDocCatFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...Object.entries(DOC_CAT_LABEL).map(([k, v]) => ({ value: k, label: v }))],
                },
                {
                  key: 'validity',
                  label: 'Hiệu lực',
                  value: docValidityFilter,
                  onChange: (v) => { setDocValidityFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...Object.entries(VALIDITY_LABEL).map(([k, v]) => ({ value: k, label: v }))],
                },
              ]
            : [
                {
                  key: 'store',
                  label: 'Cửa hàng',
                  value: storeFilter,
                  onChange: (v) => { setStoreFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...storeCodes.map((c) => ({ value: c, label: c }))],
                },
                {
                  key: 'taskType',
                  label: 'Nghiệp vụ',
                  value: typeFilter,
                  onChange: (v) => { setTypeFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...Object.entries(TASK_TYPE_LABEL).map(([k, v]) => ({ value: k, label: v }))],
                },
                {
                  key: 'priority',
                  label: 'Ưu tiên',
                  value: priorityFilter,
                  onChange: (v) => { setPriorityFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...Object.entries(PRIORITY_LABEL).map(([k, v]) => ({ value: k, label: v }))],
                },
                {
                  key: 'status',
                  label: 'Trạng thái',
                  value: statusFilter,
                  onChange: (v) => { setStatusFilter(v); setPage(1); },
                  options: [{ value: 'ALL', label: 'Tất cả' }, ...Object.entries(TASK_STATUS_LABEL).map(([k, v]) => ({ value: k, label: v }))],
                },
              ]
        }
        onExportCsv={handleExport}
        onResetFilters={resetAll}
        resultCount={isDocTab ? filteredDocs.length : filteredTasks.length}
        totalCount={isDocTab ? entityFiles.length : opsTasks.length}
        searchValue={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder={isDocTab ? 'Tìm mã DOC, tên hợp đồng, giấy phép...' : 'Tìm mã TSK, nội dung việc, người phụ trách...'}
      />

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      {!isDocTab && viewMode === 'list' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <SortableTh label="Mã & Việc" sortKey="code" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Cửa hàng" sortKey="storeCode" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Ưu tiên" sortKey="priority" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Hạn chót" sortKey="dueDate" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Phụ trách" sortKey="assigneeName" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Trạng thái" sortKey="status" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3 text-right" align="right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedTasks.items.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-xs text-slate-500">
                      Không có công việc khớp bộ lọc.{' '}
                      <button type="button" onClick={resetAll} className="font-semibold text-sky-700 underline">Xóa bộ lọc</button>
                    </td>
                  </tr>
                ) : (
                  pagedTasks.items.map((t, idx) => (
                    <tr key={t.id} onClick={() => setDrawerTask(t)} className="cursor-pointer hover:bg-sky-50/40">
                      <td className="num px-3 py-3 text-center text-slate-400">{pagedTasks.startIndex + idx}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sky-700">{t.code}</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">{TASK_TYPE_LABEL[t.taskType] || t.taskType}</span>
                        </div>
                        <div className="mt-0.5 font-semibold text-slate-900">{t.title}</div>
                        <div className="text-[11px] text-slate-400">{t.autoRuleLabel}</div>
                      </td>
                      <td className="px-3 py-3 font-mono font-semibold text-slate-700">{t.storeCode}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_BADGE[t.priority]}`}>
                          {PRIORITY_LABEL[t.priority] || t.priority}
                        </span>
                      </td>
                      <td className="num px-3 py-3 font-medium text-slate-700">{t.dueDate}</td>
                      <td className="px-3 py-3 text-slate-800">{t.assigneeName}</td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setToast(updateOpsTaskStatus(t.id, NEXT_TASK_STATUS[t.status] || 'IN_PROGRESS', activeProfile.fullName))}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                            t.status === 'COMPLETED' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : t.status === 'IN_PROGRESS' ? 'border-sky-200 bg-sky-50 text-sky-700' : 'border-slate-200 bg-slate-100 text-slate-700'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" /> {TASK_STATUS_LABEL[t.status] || t.status}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <CrmTablePagination page={pagedTasks.page} pageSize={pagedTasks.pageSize} totalItems={pagedTasks.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </div>
      )}

      {!isDocTab && viewMode === 'kanban' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'].map((colKey) => {
            const items = sortedTasks.filter((t) => t.status === colKey);
            return (
              <div key={colKey} className="rounded-xl border border-slate-200 bg-[#EEF2F6] p-3 space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-slate-700">{TASK_STATUS_LABEL[colKey]}</span>
                  <span className="num rounded bg-white px-2 py-0.5 text-[11px] font-bold text-slate-700">{items.length}</span>
                </div>
                {items.map((t) => (
                  <div key={t.id} onClick={() => setDrawerTask(t)} className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3 space-y-1.5 hover:border-sky-300">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-sky-700">{t.code} · {t.storeCode}</span>
                      <span className={`rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${PRIORITY_BADGE[t.priority]}`}>{PRIORITY_LABEL[t.priority]}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-900">{t.title}</div>
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span>{t.assigneeName}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setToast(updateOpsTaskStatus(t.id, NEXT_TASK_STATUS[t.status] || 'IN_PROGRESS', activeProfile.fullName));
                        }}
                        className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-semibold text-sky-700 hover:bg-sky-50"
                      >
                        Chuyển bước
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {isDocTab && viewMode === 'list' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="w-10 px-3 py-3 text-center">#</th>
                  <SortableTh label="Mã & Tên tệp" sortKey="code" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3" />
                  <SortableTh label="Phân loại" sortKey="category" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Phạm vi" sortKey="storeCode" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Hạn hiệu lực" sortKey="expiryDate" sortConfig={sortConfig} onSort={toggleSort} className="px-3 py-3" />
                  <SortableTh label="Trạng thái" sortKey="validityStatus" sortConfig={sortConfig} onSort={toggleSort} className="px-4 py-3 text-right" align="right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedDocs.items.map((doc, idx) => (
                  <tr key={doc.id} className="hover:bg-slate-50">
                    <td className="num px-3 py-3 text-center text-slate-400">{pagedDocs.startIndex + idx}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-sky-600" />
                        <span className="font-mono font-bold text-sky-700">{doc.code}</span>
                        <span className="font-semibold text-slate-900">{doc.fileName}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">Tải lên bởi {doc.uploadedBy} ({doc.uploadedAt}) · {doc.sizeLabel}</div>
                    </td>
                    <td className="px-3 py-3 text-slate-700">{DOC_CAT_LABEL[doc.category] || doc.category}</td>
                    <td className="px-3 py-3 font-mono font-semibold text-slate-700">{doc.storeCode}</td>
                    <td className="num px-3 py-3 text-slate-600">{doc.expiryDate}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${VALIDITY_STYLE[doc.validityStatus]}`}>
                        {doc.validityStatus === 'EXPIRING_SOON' && <ShieldAlert className="h-3 w-3" />}
                        {VALIDITY_LABEL[doc.validityStatus] || doc.validityStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <CrmTablePagination page={pagedDocs.page} pageSize={pagedDocs.pageSize} totalItems={pagedDocs.totalItems} onPageChange={setPage} onPageSizeChange={setPageSize} />
        </div>
      )}

      {isDocTab && viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-sky-700">{doc.code} · {doc.storeCode}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${VALIDITY_STYLE[doc.validityStatus]}`}>{VALIDITY_LABEL[doc.validityStatus]}</span>
              </div>
              <div className="text-xs font-bold text-slate-900 break-all">{doc.fileName}</div>
              <div className="text-[11px] text-slate-500">{DOC_CAT_LABEL[doc.category]} · Hết hạn: {doc.expiryDate}</div>
            </div>
          ))}
        </div>
      )}

      <SlideOverDrawer
        open={Boolean(drawerTask)}
        onClose={() => setDrawerTask(null)}
        title={drawerTask ? `${drawerTask.code} · ${drawerTask.storeCode}` : ''}
        subtitle={drawerTask ? `${drawerTask.autoRuleLabel} · Hạn ${drawerTask.dueDate}` : ''}
        badge={drawerTask ? TASK_STATUS_LABEL[drawerTask.status] : ''}
        entityKey={drawerTask?.storeCode}
        summaryText={drawerTask?.title}
        fields={
          drawerTask
            ? [
                { label: 'Mã công việc', value: drawerTask.code },
                { label: 'Điểm bán liên quan', value: drawerTask.storeCode },
                { label: 'Mức độ ưu tiên', value: PRIORITY_LABEL[drawerTask.priority] || drawerTask.priority },
                { label: 'Người phụ trách', value: drawerTask.assigneeName },
                { label: 'Hạn hoàn thành', value: drawerTask.dueDate },
              ]
            : []
        }
      />
    </div>
  );
}
