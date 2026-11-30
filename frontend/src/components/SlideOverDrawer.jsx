import { useEffect, useState } from 'react';
import { Clock, FileText, Pin, Send, X } from 'lucide-react';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { useRoleDemo } from '../context/RoleDemoContext';

export default function SlideOverDrawer({ open, onClose, title, subtitle, badge, entityKey, fields = [], summaryText }) {
  const [tab, setTab] = useState('details');
  const [noteInput, setNoteInput] = useState('');
  const { entityNotes, auditLogs, addEntityNote } = useEcofWorkspace();
  const { activeProfile } = useRoleDemo();

  useEffect(() => {
    if (!open) return undefined;
    setTab('details');
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, entityKey]);

  if (!open) return null;

  const notes = entityNotes[entityKey] || [];
  const relatedLogs = auditLogs.filter((l) => !entityKey || l.action.includes(entityKey) || l.evidenceRef.includes(entityKey)).slice(0, 8);

  const handleAddNote = (e) => {
    e.preventDefault();
    const res = addEntityNote(entityKey, noteInput, activeProfile.fullName);
    if (res.ok) setNoteInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-drawer-in flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl"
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

        <div className="flex border-b border-slate-200 bg-slate-50/70 px-6">
          {[
            ['details', 'Chi Tiết Hồ Sơ'],
            ['activity', `Dòng Hoạt Động (${relatedLogs.length})`],
            ['notes', `Ghi Chú & Chứng Từ (${notes.length})`],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
                tab === k ? 'border-sky-600 text-sky-700' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'details' && (
            <div className="space-y-4">
              {summaryText && (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                  {summaryText}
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

          {tab === 'activity' && (
            <div className="space-y-3">
              {relatedLogs.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  Chưa có nhật ký kiểm toán riêng cho mã hồ sơ {entityKey}. Mọi thay đổi được ghi tại Nhật ký toàn chuỗi.
                </div>
              ) : (
                relatedLogs.map((log) => (
                  <div key={log.id} className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {log.timestamp}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">{log.evidenceRef}</span>
                    </div>
                    <div className="mt-1.5 font-medium text-slate-800">{log.action}</div>
                    <div className="mt-1 text-slate-500">Thực hiện: {log.actor}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'notes' && (
            <div className="space-y-4">
              <form onSubmit={handleAddNote} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Thêm ghi chú vận hành, đối chiếu chứng từ..."
                  className="w-full resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <FileText className="h-3.5 w-3.5" /> Ghi dưới tên: {activeProfile.fullName}
                  </span>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    <Send className="h-3 w-3" /> Lưu Note
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {notes.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-400">Chưa có ghi chú nào trên hồ sơ này.</p>
                ) : (
                  notes.map((n) => (
                    <div key={n.id} className="rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                      <div className="flex items-center justify-between text-slate-500">
                        <strong className="text-slate-800">{n.author}</strong>
                        <span className="inline-flex items-center gap-1">
                          {n.pinned && <Pin className="h-3 w-3 text-amber-600" />} {n.time}
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-slate-700">{n.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
