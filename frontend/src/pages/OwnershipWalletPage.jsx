import { useEffect, useState } from 'react';
import { Lock, ShieldAlert, Unlock } from 'lucide-react';
import { fetchCapTable, formatVnd, SEED_CAP_TABLE } from '../services/ecofApi';

const ACCUMULATION_MECHANISMS = [
  { name: 'Direct Investment', desc: 'Nhân viên tự nguyện mua thêm phần vốn theo định giá công khai.' },
  { name: 'Sweat Equity', desc: 'Thưởng quyền nhận vốn theo đóng góp hiệu suất; chuyển giao khi đủ điều kiện.' },
  { name: 'Profit Reinvestment', desc: 'Tự nguyện dùng khoản thưởng hoặc lợi nhuận đã nhận mua thêm vốn.' },
  { name: 'Matching Contribution', desc: 'Công ty hỗ trợ thêm khoản mua vốn theo chính sách & giới hạn công bố.' },
  { name: 'Vesting', desc: 'Quyền nhận vốn mở khóa dần từ Unvested sang Vested theo thời gian & KPI.' },
];

export default function OwnershipWalletPage() {
  const [capTable, setCapTable] = useState(SEED_CAP_TABLE);

  useEffect(() => {
    fetchCapTable(SEED_CAP_TABLE.storeId).then(({ data }) => {
      if (data?.accounts) setCapTable(data);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Sổ Vốn Cửa Hàng & Employee Ownership Account</h1>
        <p className="text-sm text-stone-500">
          {capTable.storeCode} — {capTable.storeName} • Định giá hiện tại:{' '}
          <strong className="text-stone-800">{formatVnd(capTable.currentValuationVnd)}</strong>
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          <strong>Lưu ý pháp lý (Mục 6):</strong> {capTable.legalDisclaimer}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
          <h2 className="text-sm font-bold">Cap-Table Mục Tiêu ({capTable.totalVestedPercentage}% Vested)</h2>
          <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
            Bảo toàn tổng = 100.0000%
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3">Chủ thể sở hữu</th>
                <th className="px-5 py-3">Nhóm</th>
                <th className="px-5 py-3">Đã Vest (Vested)</th>
                <th className="px-5 py-3">Chờ Vest (Unvested)</th>
                <th className="px-5 py-3">Giá trị ước tính</th>
                <th className="px-5 py-3">Lợi nhuận đã nhận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {capTable.accounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-stone-50">
                  <td className="px-5 py-3 font-medium">{acc.holderLabel}</td>
                  <td className="px-5 py-3 text-xs text-stone-500">{acc.holderType}</td>
                  <td className="px-5 py-3 font-bold text-emerald-700">
                    <span className="inline-flex items-center gap-1">
                      <Unlock className="h-3.5 w-3.5" /> {acc.vestedPercentage}%
                    </span>
                  </td>
                  <td className="px-5 py-3 text-amber-700">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5" /> {acc.unvestedPercentage}%
                    </span>
                  </td>
                  <td className="px-5 py-3 font-medium">{formatVnd(acc.estimatedValueVnd)}</td>
                  <td className="px-5 py-3 font-semibold text-stone-700">{formatVnd(acc.totalProfitReceivedVnd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-bold">5 Cơ Chế Tích Lũy Quyền Sở Hữu</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-5">
          {ACCUMULATION_MECHANISMS.map((m) => (
            <div key={m.name} className="rounded-lg border border-stone-100 bg-stone-50 p-3">
              <div className="text-xs font-bold text-amber-800">{m.name}</div>
              <p className="mt-1 text-xs text-stone-600">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
