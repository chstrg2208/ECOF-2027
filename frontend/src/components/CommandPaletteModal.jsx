import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, ClipboardCheck, FileCheck2, Search, Users, X } from 'lucide-react';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { useRoleDemo } from '../context/RoleDemoContext';

export default function CommandPaletteModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { setActiveStoreCode } = useRoleDemo();
  const { stores, staffAcademy, approvals, opsTasks = [] } = useEcofWorkspace();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedStores = stores
    .filter((s) => !q || `${s.code} ${s.name} ${s.district} ${s.managerName}`.toLowerCase().includes(q))
    .slice(0, 5);
  const matchedStaff = staffAcademy
    .filter((p) => !q || `${p.fullName} ${p.storeCode} ${p.tierCode}`.toLowerCase().includes(q))
    .slice(0, 4);
  const matchedApprovals = approvals
    .filter((a) => !q || `${a.code} ${a.title} ${a.storeCode} ${a.evidenceRef}`.toLowerCase().includes(q))
    .slice(0, 4);
  const matchedTasks = opsTasks
    .filter((t) => !q || `${t.code} ${t.title} ${t.storeCode} ${t.assigneeName}`.toLowerCase().includes(q))
    .slice(0, 4);

  const goStore = (code) => {
    setActiveStoreCode(code);
    onClose();
    navigate('/pos-supply');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 pt-20 backdrop-blur-[2px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm kiếm nhanh toàn hệ thống ECOF CRM"
        className="animate-panel-in w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm cửa hàng (M1-HCM-001), nhân sự (Minh), mã hồ sơ (TK-2601)..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[420px] space-y-4 overflow-y-auto p-4 text-sm">
          {matchedStores.length === 0 && matchedStaff.length === 0 && matchedApprovals.length === 0 && matchedTasks.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Không tìm thấy cửa hàng, nhân sự hoặc hồ sơ khớp với <strong className="text-slate-800">"{query}"</strong>.{' '}
              <button type="button" onClick={() => setQuery('')} className="font-semibold text-sky-700 underline">
                Xóa từ khóa
              </button>
            </div>
          )}
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-500">
              <Building2 className="h-3.5 w-3.5" /> Cửa Hàng ({matchedStores.length})
            </div>
            {matchedStores.map((s) => (
              <button
                key={s.code}
                type="button"
                onClick={() => goStore(s.code)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-100"
              >
                <span>
                  <strong className="font-mono text-xs text-sky-700">{s.code}</strong>{' '}
                  <span className="font-medium text-slate-800">{s.name}</span>{' '}
                  <span className="text-xs text-slate-500">· {s.district}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            ))}
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-500">
              <Users className="h-3.5 w-3.5" /> Nhân Sự & Đối Tác ({matchedStaff.length})
            </div>
            {matchedStaff.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/academy-cell');
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-100"
              >
                <span>
                  <span className="font-medium text-slate-800">{p.fullName}</span>{' '}
                  <span className="text-xs text-slate-500">· {p.storeCode} · {p.tierCode}</span>
                </span>
                <span className="text-xs font-semibold text-emerald-700">{p.equityPct}% vốn</span>
              </button>
            ))}
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-500">
              <FileCheck2 className="h-3.5 w-3.5" /> Hồ Sơ Phê Duyệt Maker–Checker ({matchedApprovals.length})
            </div>
            {matchedApprovals.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/governance-ai');
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-100"
              >
                <span className="truncate pr-3">
                  <strong className="font-mono text-xs text-slate-700">{a.code}</strong>{' '}
                  <span className="text-slate-800">{a.title}</span>
                </span>
                <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {a.status}
                </span>
              </button>
            ))}
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-500">
              <ClipboardCheck className="h-3.5 w-3.5" /> Công Việc Vận Hành ({matchedTasks.length})
            </div>
            {matchedTasks.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/tasks-docs');
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-slate-100"
              >
                <span className="truncate pr-3">
                  <strong className="font-mono text-xs text-sky-700">{t.code}</strong>{' '}
                  <span className="text-slate-800">{t.title}</span>
                </span>
                <span className="num shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                  {t.dueDate}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
