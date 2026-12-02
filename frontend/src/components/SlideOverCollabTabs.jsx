import { useState } from 'react';
import { CheckCircle2, Clock, FileText, FolderPlus, History, Pin, Plus, Send } from 'lucide-react';

const VALIDITY_STYLE = {
  VALID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  EXPIRING_SOON: 'bg-amber-50 text-amber-800 border-amber-200',
  PERMANENT: 'bg-slate-100 text-slate-700 border-slate-200',
};

const VALIDITY_LABEL = {
  VALID: 'Còn hạn',
  EXPIRING_SOON: 'Sắp hết hạn',
  PERMANENT: 'Vĩnh viễn',
};

const TASK_STATUS_LABEL = {
  NOT_STARTED: 'Chưa làm',
  IN_PROGRESS: 'Đang xử lý',
  COMPLETED: 'Hoàn thành',
};

const NEXT_TASK_STATUS = {
  NOT_STARTED: 'IN_PROGRESS',
  IN_PROGRESS: 'COMPLETED',
  COMPLETED: 'NOT_STARTED',
};

export function DrawerHistoryTab({ entityKey, propChanges = [], relatedLogs = [] }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <History className="h-3.5 w-3.5 text-sky-600" /> Lịch sử sửa trường dữ liệu ({propChanges.length})
        </h3>
        {propChanges.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            Chưa có thay đổi trường dữ liệu nào cho {entityKey}. Bấm biểu tượng Chỉnh sửa ở tab Chi tiết để thử sửa trực tiếp.
          </div>
        ) : (
          <div className="space-y-2">
            {propChanges.map((ch) => (
              <div key={ch.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="font-semibold text-slate-800">{ch.fieldLabel}</span>
                  <span className="num text-[11px]">{ch.time}</span>
                </div>
                <div className="mt-1 text-slate-700">
                  <span className="line-through text-slate-400">{ch.oldValue}</span>{' '}
                  <span className="mx-1 text-slate-400">-&gt;</span>{' '}
                  <strong className="text-emerald-700">{ch.newValue}</strong>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">Người sửa: {ch.actor}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <Clock className="h-3.5 w-3.5 text-slate-500" /> Dòng hoạt động & Audit Hash ({relatedLogs.length})
        </h3>
        {relatedLogs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
            Chưa có nhật ký kiểm toán riêng cho mã {entityKey}.
          </div>
        ) : (
          <div className="space-y-2">
            {relatedLogs.map((log) => (
              <div key={log.id} className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="num">{log.timestamp}</span>
                  <span className="font-mono text-[11px] text-slate-500">{log.evidenceRef}</span>
                </div>
                <div className="mt-1 font-medium text-slate-800">{log.action}</div>
                <div className="mt-0.5 text-[11px] text-slate-500">Thực hiện: {log.actor}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DrawerNotesTab({ notes = [], activeProfile, onAddNote, onTogglePin }) {
  const [noteInput, setNoteInput] = useState('');
  const sortedNotes = [...notes].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  const submit = (e) => {
    e.preventDefault();
    if (onAddNote(noteInput)) setNoteInput('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <textarea
          rows={2}
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
          placeholder="Thêm ghi chú vận hành, bàn giao ca hoặc đối chiếu chứng từ..."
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
        {sortedNotes.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">Chưa có ghi chú nào trên hồ sơ này.</p>
        ) : (
          sortedNotes.map((n) => (
            <div
              key={n.id}
              className={`rounded-lg border p-3.5 text-xs ${
                n.pinned ? 'border-amber-200 bg-amber-50/40' : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-slate-500">
                <strong className="text-slate-800">{n.author}</strong>
                <div className="flex items-center gap-2">
                  <span className="num text-[11px]">{n.time}</span>
                  <button
                    type="button"
                    onClick={() => onTogglePin(n.id)}
                    title={n.pinned ? 'Bỏ ghim ghi chú' : 'Ghim lên đầu'}
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                      n.pinned
                        ? 'border-amber-300 bg-amber-100 text-amber-800'
                        : 'border-slate-200 bg-slate-50 text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Pin className="h-3 w-3" />
                    {n.pinned ? 'Đã ghim' : 'Ghim'}
                  </button>
                </div>
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-700">{n.text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function DrawerTasksTab({ entityKey, tasks = [], activeProfile, onCreateTask, onCycleStatus }) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('2026-12-08');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateTask({ title: title.trim(), dueDate, storeCode: entityKey.startsWith('M') ? entityKey : 'M1-HCM-001', relatedEntityCode: entityKey });
    setTitle('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Giao việc mới gắn hồ sơ ${entityKey}...`}
            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="num rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" /> Giao việc
          </button>
        </div>
        <div className="text-[11px] text-slate-500">Người giao: {activeProfile.fullName}</div>
      </form>

      <div className="space-y-2">
        {tasks.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">Chưa có công việc nào gắn mã {entityKey}.</p>
        ) : (
          tasks.map((t) => (
            <div key={t.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sky-700">{t.code}</span>
                  <span className="num text-[11px] text-slate-500">Hạn: {t.dueDate}</span>
                </div>
                <div className="mt-1 font-semibold text-slate-900">{t.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-500">Phụ trách: {t.assigneeName}</div>
              </div>
              <button
                type="button"
                onClick={() => onCycleStatus(t.id, NEXT_TASK_STATUS[t.status] || 'IN_PROGRESS')}
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                  t.status === 'COMPLETED'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : t.status === 'IN_PROGRESS'
                      ? 'border-sky-200 bg-sky-50 text-sky-700'
                      : 'border-slate-200 bg-slate-100 text-slate-700'
                }`}
              >
                <CheckCircle2 className="h-3 w-3" />
                {TASK_STATUS_LABEL[t.status] || t.status}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function DrawerFilesTab({ entityKey, files = [], onAddFile }) {
  const [fileName, setFileName] = useState('');
  const [category, setCategory] = useState('PNL_STATEMENT');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!fileName.trim()) return;
    onAddFile({ fileName: fileName.trim(), category, storeCode: entityKey.startsWith('M') ? entityKey : 'M1-HCM-001' });
    setFileName('');
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-wrap gap-2">
        <input
          type="text"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          placeholder="Tên chứng từ PDF (VD: BienBan_PhatSinh_T12.pdf)"
          className="flex-1 min-w-[180px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs"
        >
          <option value="PNL_STATEMENT">Sao kê P&L</option>
          <option value="LEGAL_CONTRACT">Hợp đồng Pháp lý</option>
          <option value="LICENSE_ATTP">Giấy phép VSATTP</option>
          <option value="EQUITY_CERT">Xác nhận Cổ phần</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
        >
          <FolderPlus className="h-3.5 w-3.5" /> Đính kèm
        </button>
      </form>

      <div className="space-y-2">
        {files.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-400">Chưa có chứng từ nào gắn cho {entityKey}.</p>
        ) : (
          files.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sky-700">{doc.code}</span>
                  <span className="truncate font-semibold text-slate-900">{doc.fileName}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {doc.uploadedBy} · {doc.uploadedAt} · Hết hạn: {doc.expiryDate}
                </div>
              </div>
              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${VALIDITY_STYLE[doc.validityStatus] || VALIDITY_STYLE.VALID}`}>
                {VALIDITY_LABEL[doc.validityStatus] || doc.validityStatus}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
