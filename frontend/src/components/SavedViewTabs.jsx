import { Search, X } from 'lucide-react';

export default function SavedViewTabs({
  views,
  activeView,
  onSelectView,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Tìm theo mã, tên, phụ trách...',
  rightSlot,
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 px-3 pt-2">
        {views.map((v) => {
          const active = v.key === activeView;
          return (
            <button
              key={v.key}
              type="button"
              onClick={() => onSelectView(v.key)}
              className={`inline-flex items-center gap-2 border-b-2 px-3 py-2 text-xs font-semibold transition ${
                active
                  ? 'border-sky-600 text-sky-700'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
              }`}
            >
              <span>{v.label}</span>
              {v.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {v.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {(onSearchChange || rightSlot) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          {onSearchChange ? (
            <div className="relative w-full max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-8 pl-8 text-xs text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div />
          )}
          {rightSlot && <div className="flex flex-wrap items-center gap-2">{rightSlot}</div>}
        </div>
      )}
    </div>
  );
}
