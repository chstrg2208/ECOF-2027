import { CheckCircle2, Clock, Moon, Play, RotateCcw, Sun, Sunset, Zap } from 'lucide-react';
import { SHIFT_DEFINITIONS } from '../data/ecofSeedData';
import { formatVnd } from '../services/ecofApi';

const SHIFT_ICONS = {
  MORNING: Sun,
  AFTERNOON: Sunset,
  EVENING: Moon,
};

const SEGMENT_COLORS = {
  MORNING: 'bg-amber-400',
  AFTERNOON: 'bg-sky-600',
  EVENING: 'bg-indigo-600',
};

const STATUS_BADGE = {
  CLOSED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  OPEN: 'bg-sky-50 text-sky-700 border-sky-200',
  PENDING: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_LABEL = {
  CLOSED: 'Đã chốt',
  OPEN: 'Đang mở bán',
  PENDING: 'Chờ mở ca',
};

export default function PosThreeShiftPanel({
  store,
  onSelectShift,
  onReopenShift,
  onSimulateShiftSales,
  onCloseShift,
}) {
  const shiftsMap = store.shiftsToday || {};
  const activeKey = store.activeShiftKey || 'AFTERNOON';
  const activeSlot = shiftsMap[activeKey] || shiftsMap.AFTERNOON;

  const totalDailyCups = SHIFT_DEFINITIONS.reduce((sum, def) => sum + (shiftsMap[def.key]?.cups || 0), 0);
  const totalDailyRevenue = SHIFT_DEFINITIONS.reduce((sum, def) => sum + (shiftsMap[def.key]?.revenueVnd || 0), 0);
  const breakEvenTarget = 62;
  const breakEvenPct = Math.min(100, Math.round((totalDailyCups / breakEvenTarget) * 100));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">
              Vận hành 3 Ca Trong Ngày — {store.code}
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200">
              <Clock className="w-3 h-3" />
              Đang chọn: {activeSlot?.label || 'Ca Chiều'} ({activeSlot?.timeRange || '11:30 – 17:00'})
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng lũy kế 3 ca hôm nay:{' '}
            <strong className="num text-slate-800">{totalDailyCups} ly · {formatVnd(totalDailyRevenue)}</strong>
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs font-semibold text-slate-700 num">
            Hòa vốn ngày: {totalDailyCups} / {breakEvenTarget} ly ({breakEvenPct}%)
          </div>
          <div className="text-[11px] text-slate-500">
            Cộng dồn Ca Sáng + Ca Chiều + Ca Tối
          </div>
        </div>
      </div>

      {/* 3-segment daily break-even bar */}
      <div className="space-y-1">
        <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
          {SHIFT_DEFINITIONS.map((def) => {
            const cups = shiftsMap[def.key]?.cups || 0;
            const widthPct = Math.min(100, (cups / Math.max(breakEvenTarget, totalDailyCups)) * 100);
            if (widthPct <= 0) return null;
            return (
              <div
                key={def.key}
                title={`${def.label}: ${cups} ly`}
                className={`${SEGMENT_COLORS[def.key]} h-full transition-all border-r border-white/60 last:border-r-0`}
                style={{ width: `${widthPct}%` }}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
          {SHIFT_DEFINITIONS.map((def) => (
            <span key={def.key} className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${SEGMENT_COLORS[def.key]}`} />
              <span>{def.label}: <strong className="num text-slate-700">{shiftsMap[def.key]?.cups || 0} ly</strong></span>
            </span>
          ))}
        </div>
      </div>

      {/* 3 shift cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        {SHIFT_DEFINITIONS.map((def) => {
          const slot = shiftsMap[def.key] || {
            key: def.key,
            label: def.label,
            timeRange: def.timeRange,
            status: 'PENDING',
            cups: 0,
            revenueVnd: 0,
          };
          const Icon = SHIFT_ICONS[def.key] || Clock;
          const isSelected = activeKey === def.key;

          return (
            <div
              key={def.key}
              className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition-colors ${
                isSelected
                  ? 'border-blue-400 bg-blue-50/35'
                  : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-blue-600' : 'text-slate-500'}`} />
                    <span className="text-xs font-bold text-slate-900">{slot.label}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${STATUS_BADGE[slot.status]}`}>
                    {STATUS_LABEL[slot.status]}
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 font-medium">{slot.timeRange}</div>

                <div className="pt-0.5 flex items-baseline justify-between gap-2">
                  <span className="num text-base font-bold text-slate-900">{slot.cups} ly</span>
                  <span className="num text-xs font-semibold text-slate-700">{formatVnd(slot.revenueVnd)}</span>
                </div>
              </div>

              <div className="pt-1.5 border-t border-slate-200/70 flex flex-wrap items-center gap-1.5">
                {slot.status === 'OPEN' && (
                  <>
                    {!isSelected && (
                      <button
                        type="button"
                        onClick={() => onSelectShift(def.key)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        Chọn bán
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSimulateShiftSales(def.key)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100"
                    >
                      <Zap className="w-3 h-3" />
                      +40 ly
                    </button>
                    <button
                      type="button"
                      onClick={() => onCloseShift(def.key)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Chốt {slot.label}
                    </button>
                  </>
                )}

                {slot.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={() => onSelectShift(def.key)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                  >
                    <Play className="w-3 h-3" />
                    Mở bán {slot.label}
                  </button>
                )}

                {slot.status === 'CLOSED' && (
                  <div className="w-full flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="truncate">Chốt {slot.closedAt || 'trong ngày'}</span>
                    <button
                      type="button"
                      onClick={() => onReopenShift(def.key)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Mở lại ca
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
