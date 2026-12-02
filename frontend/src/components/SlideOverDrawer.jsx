import { useEffect, useRef, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { useRoleDemo } from '../context/RoleDemoContext';
import {
  DrawerFilesTab,
  DrawerHistoryTab,
  DrawerNotesTab,
  DrawerTasksTab,
} from './SlideOverCollabTabs';

export default function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  badge,
  entityKey,
  fields = [],
  summaryText,
  storeEditable,
}) {
  const [tab, setTab] = useState('details');
  const [editingStore, setEditingStore] = useState(false);
  const [editForm, setEditForm] = useState({ managerName: '', district: '', avgCupsPerDay: 80 });
  const [feedback, setFeedback] = useState(null);

  const {
    stores,
    entityNotes,
    auditLogs,
    propertyHistory,
    opsTasks,
    entityFiles,
    addEntityNote,
    togglePinEntityNote,
    updateStoreInline,
    createOpsTask,
    updateOpsTaskStatus,
    addEntityDocument,
  } = useEcofWorkspace();
  const { activeProfile } = useRoleDemo();

  const liveStore = storeEditable
    ? stores.find((s) => s.code === storeEditable.code) || storeEditable
    : null;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setTab('details');
    setEditingStore(false);
    setFeedback(null);
  }, [open, entityKey]);

  useEffect(() => {
    if (!open || !liveStore) return;
    setEditForm({
      managerName: liveStore.managerName || '',
      district: liveStore.district || '',
      avgCupsPerDay: liveStore.avgCupsPerDay || 80,
    });
  }, [open, liveStore?.code]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  const notes = entityNotes?.[entityKey] || [];
  const propChanges = propertyHistory?.[entityKey] || [];
  const relatedLogs = (auditLogs || [])
    .filter((l) => !entityKey || l.action.includes(entityKey) || l.evidenceRef.includes(entityKey))
    .slice(0, 8);
  const relatedTasks = (opsTasks || []).filter(
    (t) => t.storeCode === entityKey || t.relatedEntityCode === entityKey,
  );
  const relatedFiles = (entityFiles || []).filter(
    (f) => f.storeCode === entityKey || f.storeCode === 'ALL_CHAIN',
  );

  const handleSaveInline = (e) => {
    e.preventDefault();
    if (!liveStore) return;
    const res = updateStoreInline(liveStore.code, editForm, activeProfile.fullName);
    setFeedback(res);
    if (res.ok) setEditingStore(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-drawer-in flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div className="min-w-0 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-bold text-slate-900">{title}</h2>
              {badge && (
                <span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">{badge}</span>
              )}
            </div>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chi tiết"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-6">
          {[
            ['details', 'Chi Tiết'],
            ['history', `Lịch Sử (${propChanges.length + relatedLogs.length})`],
            ['notes', `Ghi Chú (${notes.length})`],
            ['tasks', `Công Việc (${relatedTasks.length})`],
            ['files', `Chứng Từ (${relatedFiles.length})`],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
                tab === k ? 'border-sky-600 text-sky-700' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {feedback && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                feedback.ok
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {tab === 'details' && (
            <div className="space-y-4">
              {summaryText && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  {summaryText}
                </div>
              )}

              {liveStore && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">Cập nhật nhanh thông tin (Inline Edit)</span>
                    {!editingStore && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditForm({
                            managerName: liveStore.managerName,
                            district: liveStore.district,
                            avgCupsPerDay: liveStore.avgCupsPerDay,
                          });
                          setEditingStore(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                      >
                        <Pencil className="h-3 w-3" /> Chỉnh sửa
                      </button>
                    )}
                  </div>

                  {editingStore && (
                    <form onSubmit={handleSaveInline} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <label className="text-xs">
                        <span className="text-slate-500">Quản lý phụ trách</span>
                        <input
                          type="text"
                          value={editForm.managerName}
                          onChange={(e) => setEditForm((f) => ({ ...f, managerName: e.target.value }))}
                          className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                        />
                      </label>
                      <label className="text-xs">
                        <span className="text-slate-500">Khu vực / Quận</span>
                        <input
                          type="text"
                          value={editForm.district}
                          onChange={(e) => setEditForm((f) => ({ ...f, district: e.target.value }))}
                          className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium"
                        />
                      </label>
                      <label className="text-xs">
                        <span className="text-slate-500">Công suất TB (ly/ngày)</span>
                        <input
                          type="number"
                          min="10"
                          max="500"
                          value={editForm.avgCupsPerDay}
                          onChange={(e) => setEditForm((f) => ({ ...f, avgCupsPerDay: Number(e.target.value) }))}
                          className="num mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </label>
                      <div className="sm:col-span-3 flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingStore(false)}
                          className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Hủy
                        </button>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Check className="h-3.5 w-3.5" /> Lưu thay đổi
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {fields.map((f) => (
                  <div key={f.label} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
                    <dt className="text-xs font-medium text-slate-500">{f.label}</dt>
                    <dd className="text-right font-semibold text-slate-900">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {tab === 'history' && (
            <DrawerHistoryTab entityKey={entityKey} propChanges={propChanges} relatedLogs={relatedLogs} />
          )}

          {tab === 'notes' && (
            <DrawerNotesTab
              notes={notes}
              activeProfile={activeProfile}
              onAddNote={(txt) => {
                const res = addEntityNote(entityKey, txt, activeProfile.fullName);
                setFeedback(res);
                return res.ok;
              }}
              onTogglePin={(noteId) => {
                const res = togglePinEntityNote(entityKey, noteId);
                setFeedback(res);
              }}
            />
          )}

          {tab === 'tasks' && (
            <DrawerTasksTab
              entityKey={entityKey}
              tasks={relatedTasks}
              activeProfile={activeProfile}
              onCreateTask={(payload) => setFeedback(createOpsTask(payload, activeProfile.fullName))}
              onCycleStatus={(id, nextSt) => setFeedback(updateOpsTaskStatus(id, nextSt, activeProfile.fullName))}
            />
          )}

          {tab === 'files' && (
            <DrawerFilesTab
              entityKey={entityKey}
              files={relatedFiles}
              onAddFile={(payload) => setFeedback(addEntityDocument(payload, activeProfile.fullName))}
            />
          )}
        </div>
      </div>
    </div>
  );
}
