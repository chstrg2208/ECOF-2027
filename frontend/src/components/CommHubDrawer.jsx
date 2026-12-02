import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckSquare, Hash, MessageSquare, Send, X } from 'lucide-react';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { useRoleDemo } from '../context/RoleDemoContext';

const CHANNELS = [
  { key: 'dieu-hanh-chuoi', label: 'Điều hành Chuỗi' },
  { key: 'chot-so-pnl-kho', label: 'Chốt sổ P&L & Kho' },
  { key: 'nhan-ban-academy', label: 'Nhân bản & Academy' },
];

export default function CommHubDrawer({ open, onClose }) {
  const [channel, setChannel] = useState('dieu-hanh-chuoi');
  const [draft, setDraft] = useState('');
  const [toast, setToast] = useState(null);
  const { commMessages = [], sendCommMessage, convertCommMessageToTask } = useEcofWorkspace();
  const { activeProfile, activeStoreCode, setActiveStoreCode } = useRoleDemo();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const channelMessages = commMessages.filter((m) => m.channel === channel);

  const handleSend = (e) => {
    e.preventDefault();
    const res = sendCommMessage({ channel, text: draft }, activeProfile);
    setToast(res);
    if (res.ok) setDraft('');
  };

  const renderMessageWithMentions = (text) => {
    const parts = String(text).split(/(@(?:M\d-HCM-\d+|TK-\d+))/gi);
    return parts.map((part, i) => {
      if (/^@M\d-HCM-\d+$/i.test(part)) {
        const code = part.slice(1).toUpperCase();
        return (
          <button
            key={`${part}-${i}`}
            type="button"
            onClick={() => {
              setActiveStoreCode(code);
              onClose();
              navigate('/dashboard');
            }}
            className="mx-0.5 inline-flex items-center rounded bg-sky-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-sky-700 hover:bg-sky-100"
          >
            {part}
          </button>
        );
      }
      if (/^@TK-\d+$/i.test(part)) {
        return (
          <button
            key={`${part}-${i}`}
            type="button"
            onClick={() => {
              onClose();
              navigate('/governance-ai');
            }}
            className="mx-0.5 inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-amber-800 hover:bg-amber-100"
          >
            {part}
          </button>
        );
      }
      return <span key={`${i}`}>{part}</span>;
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="CommHub Điều hành Nội bộ"
        className="animate-drawer-in flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-sky-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">CommHub Điều Hành & Giao Việc Nhanh</h2>
              <p className="text-[11px] text-slate-500">Gắn thẻ @M1-HCM-001 hoặc @TK-2601 và chuyển thành Task 1 chạm</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng CommHub"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-4 py-2">
          {CHANNELS.map((ch) => (
            <button
              key={ch.key}
              type="button"
              onClick={() => setChannel(ch.key)}
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                channel === ch.key ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Hash className="h-3 w-3" /> {ch.label}
            </button>
          ))}
        </div>

        {toast && (
          <div
            className={`mx-4 mt-3 rounded-lg border px-3 py-2 text-xs font-medium ${
              toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {toast.message}
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {channelMessages.map((msg) => (
            <div key={msg.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <strong className="text-slate-900">{msg.authorName}</strong>
                  <span className="ml-1.5 text-[11px] text-slate-500">· {msg.authorRole}</span>
                </div>
                <span className="num text-[11px] text-slate-400">{msg.time}</span>
              </div>

              <p className="leading-relaxed text-slate-700">{renderMessageWithMentions(msg.text)}</p>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200/70 pt-2">
                {msg.convertedTaskCode ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/tasks-docs');
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <CheckSquare className="h-3 w-3" /> Đã tạo {msg.convertedTaskCode} <ArrowRight className="h-3 w-3" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setToast(convertCommMessageToTask(msg.id, activeProfile))}
                    className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-50"
                  >
                    <CheckSquare className="h-3 w-3" /> Chuyển thành Task
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="border-t border-slate-200 bg-slate-50 p-4 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setDraft((d) => `${d}${d ? ' ' : ''}@${activeStoreCode} `)}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-700 hover:bg-sky-50"
            >
              + @{activeStoreCode}
            </button>
            <button
              type="button"
              onClick={() => setDraft((d) => `${d}${d ? ' ' : ''}@TK-2601 `)}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-800 hover:bg-amber-50"
            >
              + @TK-2601
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Nhắn trong #${channel} (gắn @M1-HCM-001 nếu cần)...`}
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Send className="h-3.5 w-3.5" /> Gửi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
