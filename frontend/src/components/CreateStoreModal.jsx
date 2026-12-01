import { useEffect, useState } from 'react';
import { Building2, X } from 'lucide-react';
import useModalEscape from '../hooks/useModalEscape';
import { formatVnd } from '../services/ecofApi';

const FORMAT_CAPITAL = { M1_CART: 60000000, M2_KIOSK: 150000000, M3_STORE: 450000000 };

export default function CreateStoreModal({ open, onClose, actorProfile, existingCount = 12, onCreateStore }) {
  const [code, setCode] = useState('M1-HCM-013');
  const [name, setName] = useState('Xe Cà Phê ECOF Hai Bà Trưng');
  const [district, setDistrict] = useState('Quận 3, TP.HCM');
  const [storeFormat, setStoreFormat] = useState('M1_CART');
  const [legalStage, setLegalStage] = useState('CO_OWNED_ENTITY');
  const [managerName, setManagerName] = useState('Nguyễn Hoàng Nam');
  const [investedCapitalVnd, setInvestedCapitalVnd] = useState(60000000);
  const [error, setError] = useState('');

  useModalEscape(open, () => onClose());

  useEffect(() => {
    if (open) {
      const nextNum = String(existingCount + 1).padStart(3, '0');
      const prefix = storeFormat === 'M2_KIOSK' ? 'M2' : storeFormat === 'M3_STORE' ? 'M3' : 'M1';
      setCode(`${prefix}-HCM-${nextNum}`);
      setError('');
    }
  }, [open, existingCount, storeFormat]);

  if (!open) return null;

  const handleFormatChange = (fmt) => {
    setStoreFormat(fmt);
    setInvestedCapitalVnd(FORMAT_CAPITAL[fmt] || 60000000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onCreateStore(
      { code, name, district, storeFormat, legalStage, managerName, investedCapitalVnd },
      actorProfile,
    );
    if (!res.ok) {
      setError(res.message);
      return;
    }
    setError('');
    onClose(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => onClose()}>
      <div className="animate-panel-in w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-sky-700" />
            <h2 className="text-base font-bold text-slate-900">Khởi Tạo Điểm Bán Mới (ECOF Store)</h2>
          </div>
          <button type="button" onClick={() => onClose()} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="font-medium text-slate-600">Mã cửa hàng *</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono font-bold text-slate-900" required />
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Quận / Khu vực *</span>
              <input value={district} onChange={(e) => setDistrict(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" required />
            </label>
          </div>

          <label className="block">
            <span className="font-medium text-slate-600">Tên điểm bán *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" required />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="font-medium text-slate-600">Loại hình (Mục 4)</span>
              <select value={storeFormat} onChange={(e) => handleFormatChange(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-900">
                <option value="M1_CART">M1 — Mobile Coffee Cart (60tr)</option>
                <option value="M2_KIOSK">M2 — Micro Coffee Kiosk (150tr)</option>
                <option value="M3_STORE">M3 — Community Store (450tr)</option>
              </select>
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Trạng thái pháp lý (Mục 5)</span>
              <select value={legalStage} onChange={(e) => setLegalStage(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-900">
                <option value="CO_OWNED_ENTITY">CO_OWNED_ENTITY (60/20/15/5)</option>
                <option value="PROFIT_SHARING_PILOT">PROFIT_SHARING_PILOT (Thí điểm)</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="font-medium text-slate-600">Managing Partner phụ trách</span>
              <input value={managerName} onChange={(e) => setManagerName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" />
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Vốn đầu tư ({formatVnd(investedCapitalVnd)})</span>
              <input type="number" step="5000000" min="30000000" value={investedCapitalVnd} onChange={(e) => setInvestedCapitalVnd(Number(e.target.value) || 0)} className="num mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-bold text-slate-900" />
            </label>
          </div>

          {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">{error}</div>}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <button type="button" onClick={() => onClose()} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
              Hủy
            </button>
            <button type="submit" className="rounded-lg bg-[#0A1628] px-4 py-2 font-semibold text-white hover:bg-slate-800">
              Tạo Điểm Bán & Cap-Table 100%
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
