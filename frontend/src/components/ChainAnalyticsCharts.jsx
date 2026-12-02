import { useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, Clock } from 'lucide-react';
import { SHIFT_DEFINITIONS } from '../data/ecofSeedData';
import { formatVnd } from '../services/ecofApi';
import { ensureStoreShifts } from '../context/ecofWorkspaceActions';

const FORMAT_LABELS = {
  M1_CART: 'M1 Xe Cà Phê',
  M2_KIOSK: 'M2 Micro Kiosk',
  M3_STORE: 'M3 Community Store',
};

const SHIFT_BAR_STYLE = {
  MORNING: { bar: 'bg-amber-400', label: 'Ca Sáng (06:30–11:30)' },
  AFTERNOON: { bar: 'bg-sky-600', label: 'Ca Chiều (11:30–17:00)' },
  EVENING: { bar: 'bg-indigo-600', label: 'Ca Tối (17:00–22:00)' },
};

export default function ChainAnalyticsCharts({ stores = [], onSelectStore }) {
  const [collapsed, setCollapsed] = useState(false);

  const normalizedStores = stores.map((s) => ensureStoreShifts(s));
  const maxCups = Math.max(180, ...normalizedStores.map((s) => s.avgCupsPerDay || 0));
  const breakEvenPct = Math.round((62 / maxCups) * 100);

  const shiftTotals = SHIFT_DEFINITIONS.reduce((acc, def) => {
    const cups = normalizedStores.reduce((sum, s) => sum + (s.shiftsToday?.[def.key]?.cups || 0), 0);
    const revenue = normalizedStores.reduce((sum, s) => sum + (s.shiftsToday?.[def.key]?.revenueVnd || 0), 0);
    acc[def.key] = { cups, revenue };
    return acc;
  }, {});

  const totalShiftCups = Object.values(shiftTotals).reduce((sum, x) => sum + x.cups, 0) || 1;
  const totalShiftRev = Object.values(shiftTotals).reduce((sum, x) => sum + x.revenue, 0);

  const byFormat = ['M1_CART', 'M2_KIOSK', 'M3_STORE'].map((fmt) => {
    const group = normalizedStores.filter((s) => s.storeFormat === fmt);
    const total = group.reduce((sum, s) => sum + (s.avgCupsPerDay || 0), 0);
    const avg = group.length > 0 ? Math.round(total / group.length) : 0;
    const rev = group.reduce((sum, s) => sum + (s.accumulatedRevenueVnd || 0), 0);
    return { key: fmt, label: FORMAT_LABELS[fmt], count: group.length, avgCups: avg, revenue: rev };
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-sky-600" />
          <h2 className="text-xs font-bold text-slate-900">
            Biểu Đồ Điều Hành: Hòa Vốn 62 Ly/Ngày & Tỷ Trọng Doanh Thu 3 Ca
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
        >
          {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{collapsed ? 'Mở biểu đồ' : 'Thu gọn biểu đồ'}</span>
        </button>
      </div>

      {!collapsed && (
        <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-3">
          {/* Left: 12-store break-even SVG bar chart */}
          <div className="lg:col-span-2 rounded-lg border border-slate-100 bg-slate-50/50 p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800">
                Công suất 12 điểm bán so với ngưỡng hòa vốn 62 ly/ngày
              </span>
              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Đạt chuẩn (&ge;62)
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-rose-500" /> Bảo vệ lương (&lt;62)
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                  Mốc 62 ly
                </span>
              </div>
            </div>

            <div className="relative overflow-x-auto">
              <svg viewBox="0 0 680 175" className="w-full min-w-[500px] h-40 select-none" role="img" aria-label="Biểu đồ sản lượng ly mỗi ngày của 12 cửa hàng">
                {/* Break-even dashed threshold line */}
                {(() => {
                  const chartTop = 18;
                  const chartBottom = 138;
                  const chartHeight = chartBottom - chartTop;
                  const thresholdY = chartBottom - (62 / maxCups) * chartHeight;
                  const plotLeft = 40;
                  const slotW = (670 - plotLeft) / Math.max(1, normalizedStores.length);

                  return (
                    <>
                      <line
                        x1={plotLeft}
                        y1={thresholdY}
                        x2="672"
                        y2={thresholdY}
                        stroke="#E11D48"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <text x={plotLeft - 5} y={thresholdY + 3} textAnchor="end" fill="#BE123C" fontSize="10" fontWeight="700">
                        62 ly
                      </text>

                      {normalizedStores.map((st, idx) => {
                        const cups = st.avgCupsPerDay || 0;
                        const barH = Math.max(4, (cups / maxCups) * chartHeight);
                        const barW = Math.min(34, slotW * 0.62);
                        const x = plotLeft + 2 + idx * slotW + (slotW - barW) / 2;
                        const y = chartBottom - barH;
                        const ok = cups >= 62;

                        return (
                          <g
                            key={st.code}
                            onClick={() => onSelectStore && onSelectStore(st)}
                            className="cursor-pointer group"
                          >
                            <rect
                              x={x}
                              y={y}
                              width={barW}
                              height={barH}
                              rx="4"
                              fill={ok ? '#10B981' : '#F43F5E'}
                              opacity="0.88"
                            />
                            <text
                              x={x + barW / 2}
                              y={y - 4}
                              textAnchor="middle"
                              fill={ok ? '#0F172A' : '#BE123C'}
                              fontSize="10"
                              fontWeight="700"
                            >
                              {cups}
                            </text>
                            <text
                              x={x + barW / 2}
                              y={156}
                              textAnchor="middle"
                              fill="#475569"
                              fontSize="9.5"
                              fontWeight="600"
                            >
                              {st.code.replace('HCM-', '')}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          {/* Right: 3-shift & store format breakdown */}
          <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-3.5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-sky-600" /> Phân bổ 3 ca hôm nay
                </span>
                <span className="num text-slate-600">{formatVnd(totalShiftRev)}</span>
              </div>

              <div className="mt-2.5 flex h-3 overflow-hidden rounded-full bg-slate-200">
                {SHIFT_DEFINITIONS.map((def) => {
                  const pct = Math.round(((shiftTotals[def.key]?.cups || 0) / totalShiftCups) * 100);
                  return (
                    <div
                      key={def.key}
                      title={`${def.label}: ${shiftTotals[def.key]?.cups || 0} ly (${pct}%)`}
                      className={`${SHIFT_BAR_STYLE[def.key].bar} border-r border-white/60 last:border-r-0`}
                      style={{ width: `${pct}%` }}
                    />
                  );
                })}
              </div>

              <div className="mt-2.5 space-y-1.5 text-xs">
                {SHIFT_DEFINITIONS.map((def) => {
                  const item = shiftTotals[def.key];
                  const pct = Math.round((item.cups / totalShiftCups) * 100);
                  return (
                    <div key={def.key} className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <span className={`h-2 w-2 rounded-full ${SHIFT_BAR_STYLE[def.key].bar}`} />
                        <span>{SHIFT_BAR_STYLE[def.key].label}</span>
                      </span>
                      <span className="num font-semibold text-slate-800">
                        {item.cups} ly ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200/80 pt-2.5 space-y-1.5 text-xs">
              <div className="text-[11px] font-semibold text-slate-500">
                Hiệu suất bình quân theo mô hình (Chuẩn {breakEvenPct}% thang đo)
              </div>
              {byFormat.map((f) => (
                <div key={f.key} className="flex items-center justify-between">
                  <span className="text-slate-600">{f.label} ({f.count})</span>
                  <span className="num font-bold text-slate-900">
                    {f.avgCups} ly/ngày · {formatVnd(f.revenue)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
