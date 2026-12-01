import { Building2, TrendingUp } from 'lucide-react';
import { CHAIN_STRATEGIC_METRICS } from '../data/ecofSeedData';
import { formatVnd } from '../services/ecofApi';

const ROADMAP_PHASES = [
  { phase: 'Tháng 1–6 (GĐ 1)', target: 3, title: 'Kiểm chứng Unit Economics', desc: 'Tối ưu 62 ly/ngày, chuẩn hóa xe M1 60 triệu và BOM kho.' },
  { phase: 'Tháng 7–12 (GĐ 2)', target: 10, title: 'Thử nghiệm Đồng sở hữu', desc: 'Vận hành quỹ dự phòng 30%, chia 70% và Academy 8 năng lực.' },
  { phase: 'Tháng 13–24 (GĐ 3)', target: 30, title: 'Nhân bản tế bào nội bộ', desc: 'Tách tế bào khi có kế nhiệm 8/8, nâng cấp M2 Kiosk & M3 Store.' },
  { phase: 'Tháng 25–36 (GĐ 4)', target: 100, title: 'Mở rộng theo cụm (Area)', desc: 'Phát triển cụm 100 điểm bán do Area Partner điều hành.' },
];

export default function StrategicKpiAndHoldingPanel({ stores, staffAcademy }) {
  const profitableCount = stores.filter((s) => s.avgCupsPerDay >= 62).length;
  const aboveBreakEvenPct = Math.round((profitableCount / Math.max(1, stores.length)) * 100);
  const partnerRatePct = Math.round((staffAcademy.filter((st) => st.equityPct > 0).length / Math.max(1, staffAcademy.length)) * 100);
  const totalRevenue = stores.reduce((sum, s) => sum + s.accumulatedRevenueVnd, 0);
  const totalSystemFee = Math.round(totalRevenue * 0.05);
  const estimatedSupplyMargin = Math.round(totalRevenue * 0.35 * 0.14);
  const estimatedHoldingDividend = Math.round(
    stores.reduce((sum, s) => {
      const estNetProfit = Math.max(0, s.accumulatedRevenueVnd - s.accumulatedRevenueVnd * 0.4 - s.laborCostVnd - s.fixedOperatingCostVnd) * 0.8;
      return sum + estNetProfit * 0.7 * 0.6;
    }, 0),
  );

  const strategicKpis = [
    ['1. Tỷ lệ nghỉ việc nhân sự', `${CHAIN_STRATEGIC_METRICS.turnoverRatePct}%`, `Thấp hơn nhiều mức ngành (${CHAIN_STRATEGIC_METRICS.industryTurnoverPct}%)`],
    ['2. Mức độ gắn kết đội ngũ', CHAIN_STRATEGIC_METRICS.engagementScore, 'Khảo sát nội bộ quý hiện tại'],
    ['3. Quản lý thăng tiến nội bộ', `${CHAIN_STRATEGIC_METRICS.internalPromoRatePct}%`, 'Từ Barista lên Store Managing Partner'],
    ['4. Nhân viên đồng sở hữu', `${partnerRatePct}%`, `${staffAcademy.filter((s) => s.equityPct > 0).length}/${staffAcademy.length} nhân sự nắm cổ phần`],
    ['5. Cửa hàng đạt lợi nhuận', `${aboveBreakEvenPct}%`, `${profitableCount}/${stores.length} điểm vượt mốc 62 ly/ngày`],
    ['6. Tỷ lệ khách quay lại', `${CHAIN_STRATEGIC_METRICS.repeatCustomerRatePct}%`, 'Khách quen tại điểm bán M1–M3'],
    ['7. Tồn tại sau 12–24 tháng', `${CHAIN_STRATEGIC_METRICS.survivalRate24mPct}%`, 'Chưa ghi nhận điểm bán đóng cửa'],
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <TrendingUp className="h-4 w-4 text-sky-700" /> Bộ 7 KPI Trọng Tâm Toàn Chuỗi (Mục 14)
            </h2>
          </div>
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-slate-100">
              {strategicKpis.map(([label, metric, note]) => (
                <tr key={label} className="hover:bg-slate-50/70">
                  <td className="px-5 py-2.5 font-semibold text-slate-800">{label}</td>
                  <td className="num px-3 py-2.5 text-right font-bold text-sky-700">{metric}</td>
                  <td className="px-5 py-2.5 text-slate-500">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Building2 className="h-4 w-4 text-emerald-700" /> Minh Bạch Nguồn Thu Công Ty Mẹ (Mục 9)
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            ECOF Holding thu từ 3 dòng minh bạch theo bảng giá niêm yết công khai, bảo vệ lợi ích cổ đông tại điểm bán:
          </p>
          <dl className="mt-4 space-y-2.5 text-xs">
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2.5">
              <dt className="font-medium text-slate-700">1. Phí thương hiệu & hệ thống (5% DT)</dt>
              <dd className="num font-bold text-slate-900">{formatVnd(totalSystemFee)}</dd>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2.5">
              <dt className="font-medium text-slate-700">2. Biên cung ứng nguyên liệu & thiết bị công khai</dt>
              <dd className="num font-bold text-slate-900">{formatVnd(estimatedSupplyMargin)}</dd>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2.5">
              <dt className="font-medium text-slate-700">3. Cổ tức từ phần vốn sở hữu 60% Holding</dt>
              <dd className="num font-bold text-emerald-700">{formatVnd(estimatedHoldingDividend)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-sm font-bold text-slate-900">
              <dt>Tổng nguồn thu Holding tháng ước tính</dt>
              <dd className="num text-sky-700">{formatVnd(totalSystemFee + estimatedSupplyMargin + estimatedHoldingDividend)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {ROADMAP_PHASES.map((item) => {
          const pct = Math.min(100, Math.round((stores.length / item.target) * 100));
          return (
            <div key={item.phase} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs font-bold text-sky-700">
                <span>{item.phase}</span>
                <span className="num">{Math.min(stores.length, item.target)} / {item.target} xe</span>
              </div>
              <div className="mt-1.5 text-sm font-bold text-slate-900">{item.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
