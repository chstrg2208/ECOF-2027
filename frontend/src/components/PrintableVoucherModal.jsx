import { Printer, X } from 'lucide-react';
import useModalEscape from '../hooks/useModalEscape';
import { formatVnd } from '../services/ecofApi';

export default function PrintableVoucherModal({ open, onClose, mode, store, pnlResult, accounts, actorProfile }) {
  useModalEscape(open, onClose);
  if (!open || !store) return null;

  const isPnl = mode === 'pnl';
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 print:static print:bg-white print:p-0" onClick={onClose}>
      <div
        className="animate-panel-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl print:max-h-none print:border-0 print:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 print:hidden">
          <h2 className="text-base font-bold text-slate-900">
            {isPnl ? 'Phiếu Quyết Toán P&L & Phân Phối Lợi Nhuận' : 'Bản Xác Nhận Sổ Theo Dõi Quyền Sở Hữu'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" /> In / Xuất PDF
            </button>
            <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-4 text-xs text-slate-800">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <div className="text-sm font-bold text-slate-900">CHUỖI NHƯỢNG QUYỀN ĐỒNG SỞ HỮU ECOF OS</div>
              <div className="text-slate-600">Điểm bán: <strong>{store.code}</strong> — {store.name} ({store.district})</div>
            </div>
            <div className="text-right text-slate-500">
              <div>Ngày xuất: {todayStr}</div>
              <div>Người lập (Maker): {actorProfile?.fullName}</div>
            </div>
          </div>

          {isPnl && pnlResult ? (
            <div className="space-y-3">
              <table className="w-full border border-slate-200 text-left">
                <thead className="bg-slate-50 font-semibold text-slate-600">
                  <tr>
                    <th className="border-b border-slate-200 px-3 py-2">Khoản mục tài chính (Mục 8)</th>
                    <th className="border-b border-slate-200 px-3 py-2 text-right">Giá trị (VNĐ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr><td className="px-3 py-2 font-semibold">Doanh thu tháng</td><td className="num px-3 py-2 text-right font-semibold">{formatVnd(pnlResult.revenueVnd)}</td></tr>
                  <tr><td className="px-3 py-2">Nguyên liệu & bao bì (35%)</td><td className="num px-3 py-2 text-right">- {formatVnd(pnlResult.cogsVnd)}</td></tr>
                  <tr><td className="px-3 py-2 text-emerald-700">Lương nhân sự (Bảo vệ 100%)</td><td className="num px-3 py-2 text-right">- {formatVnd(pnlResult.laborCostVnd)}</td></tr>
                  <tr><td className="px-3 py-2">Chi phí vận hành cố định & mặt bằng</td><td className="num px-3 py-2 text-right">- {formatVnd(pnlResult.fixedOperatingCostVnd)}</td></tr>
                  <tr><td className="px-3 py-2">Phí hệ thống Holding (5%) + Thuế (20%)</td><td className="num px-3 py-2 text-right">- {formatVnd(pnlResult.systemFeeVnd + pnlResult.taxVnd)}</td></tr>
                  <tr className="bg-slate-50 font-bold"><td className="px-3 py-2">Lợi nhuận sau thuế</td><td className="num px-3 py-2 text-right">{formatVnd(pnlResult.netProfitAfterTaxVnd)}</td></tr>
                  <tr><td className="px-3 py-2">Trích Quỹ dự phòng cửa hàng (30%)</td><td className="num px-3 py-2 text-right font-semibold">{formatVnd(pnlResult.retainedReserveVnd)}</td></tr>
                  <tr className="bg-emerald-50 font-bold text-emerald-900"><td className="px-3 py-2">Tổng lợi nhuận chia cổ đông (70%)</td><td className="num px-3 py-2 text-right">{formatVnd(pnlResult.distributableProfitVnd)}</td></tr>
                </tbody>
              </table>
            </div>
          ) : (
            <table className="w-full border border-slate-200 text-left">
              <thead className="bg-slate-50 font-semibold text-slate-600">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2">Chủ thể đồng sở hữu</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-right">Đã Vest (%)</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-right">Chờ Vest (%)</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-right">Giá trị ước tính</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(accounts || []).map((acc) => (
                  <tr key={acc.id}>
                    <td className="px-3 py-2 font-medium">{acc.holderLabel}</td>
                    <td className="num px-3 py-2 text-right font-bold text-emerald-700">{acc.vestedPercentage}%</td>
                    <td className="num px-3 py-2 text-right text-amber-700">{acc.unvestedPercentage}%</td>
                    <td className="num px-3 py-2 text-right font-semibold">{formatVnd((store.currentValuationVnd * acc.vestedPercentage) / 100)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900">
            <strong>Ghi chú pháp lý (Mục 6):</strong> Employee Ownership Account là sổ theo dõi nội bộ; dữ liệu trên hệ thống không thay thế hồ sơ pháp lý chứng minh quyền sở hữu. Mọi thay đổi bắt buộc có phê duyệt Maker–Checker.
          </div>
        </div>
      </div>
    </div>
  );
}
