import { CheckCircle2, Copy, QrCode, X } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';

function buildMatrixBits(seedText) {
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  const cells = [];
  for (let r = 0; r < 11; r += 1) {
    for (let c = 0; c < 11; c += 1) {
      const inFinder = (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
      const val = inFinder ? ((r === 1 && c === 1) || (r === 1 && c === 9) || (r === 9 && c === 1) || r === 0 || r === 2 || r === 8 || r === 10 || c === 0 || c === 2 || c === 8 || c === 10) : ((hash >> ((r * 11 + c) % 24)) & 1) === 1;
      cells.push({ r, c, on: val });
    }
  }
  return cells;
}

export default function VietQrPaymentModal({ open, onClose, storeCode, amountVnd, description, onConfirmed }) {
  if (!open) return null;

  const memo = description || `ECOF ${storeCode} GOPVON`;
  const txCode = `PAYOS-QR-${Date.now().toString().slice(-6)}`;
  const matrix = buildMatrixBits(`${storeCode}-${amountVnd}-${memo}`);

  const handleConfirm = () => {
    onConfirmed(txCode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div className="animate-panel-in w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <QrCode className="h-4 w-4 text-sky-700" />
            <h2 className="text-base font-bold text-slate-900">Cổng Thanh Toán VietQR / PayOS</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-4">
          <svg viewBox="0 0 110 110" className="h-44 w-44 rounded-lg border border-slate-200 bg-white p-2" aria-label="Mã VietQR nội bộ">
            {matrix.map((cell) =>
              cell.on ? <rect key={`${cell.r}-${cell.c}`} x={cell.c * 10} y={cell.r * 10} width="9" height="9" rx="1.5" fill="#0A1628" /> : null,
            )}
          </svg>
          <div className="num mt-3 text-xl font-bold text-sky-700">{formatVnd(amountVnd)}</div>
          <div className="mt-1 text-xs font-medium text-slate-600">Tài khoản: QUY DONG SO HUU ECOF ({storeCode})</div>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] text-slate-700">
            <span>{memo}</span>
            <Copy className="h-3 w-3 text-slate-400" />
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          Sau khi quét mã VietQR trên ứng dụng ngân hàng, webhook `/api/v1/payments/payos/webhook` sẽ tự đính kèm mã giao dịch vào hồ sơ chờ Checker duyệt.
        </p>

        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Đóng
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex flex-[2] items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" /> Xác Nhận Đã Thanh Toán (Webhook)
          </button>
        </div>
      </div>
    </div>
  );
}
