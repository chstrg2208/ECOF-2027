import { useState } from 'react';
import { BookmarkPlus, Download, FilterX, LayoutGrid, List, Search, X } from 'lucide-react';

export default function SavedViewTabs({
  views = [],
  activeView,
  onSelectView,
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Tìm theo mã, tên, phụ trách...',
  rightSlot,
  viewModes,
  viewMode,
  onViewModeChange,
  filters = [],
  onResetFilters,
  resultCount,
  totalCount,
  customViews = [],
  activeCustomViewId,
  onApplyCustomView,
  onSaveCustomView,
  onDeleteCustomView,
  onExportCsv,
}) {
  const [saveOpen, setSaveOpen] = useState(false);
  const [viewName, setViewName] = useState('');

  const hasFilters = Array.isArray(filters) && filters.length > 0;
  const hasActiveFilterValue =
    Boolean(searchValue?.trim()) ||
    (hasFilters && filters.some((f) => f.value && f.value !== 'ALL')) ||
    Boolean(activeCustomViewId);
  const showToolbar = Boolean(
    onSearchChange || hasFilters || (Array.isArray(viewModes) && viewModes.length > 0) || onSaveCustomView || onExportCsv,
  );

  const handleConfirmSave = (e) => {
    e.preventDefault();
    if (!onSaveCustomView || !viewName.trim()) return;
    onSaveCustomView(viewName.trim());
    setViewName('');
    setSaveOpen(false);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-xs">
      {(views.length > 0 || customViews.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-2.5 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-1 overflow-x-auto">
            {views.map((view) => {
              const active = !activeCustomViewId && activeView === view.key;
              return (
                <button
                  key={view.key}
                  type="button"
                  onClick={() => onSelectView(view.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-200'
                  }`}
                >
                  <span>{view.label}</span>
                  {typeof view.count === 'number' && (
                    <span
                      className={`num px-1.5 py-0.5 rounded text-[11px] font-semibold ${
                        active ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {view.count}
                    </span>
                  )}
                </button>
              );
            })}

            {customViews.map((cv) => {
              const isCustomActive = activeCustomViewId === cv.id;
              return (
                <div key={cv.id} className="inline-flex items-center">
                  <button
                    type="button"
                    onClick={() => onApplyCustomView && onApplyCustomView(cv)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                      isCustomActive
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-200'
                    }`}
                  >
                    <span>{cv.label}</span>
                  </button>
                  {onDeleteCustomView && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomView(cv.id)}
                      aria-label={`Xóa view ${cv.label}`}
                      className="mr-1 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {rightSlot && <div className="pb-2 flex items-center gap-2">{rightSlot}</div>}
        </div>
      )}

      {showToolbar && (
        <div className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            {Array.isArray(viewModes) && viewModes.length > 0 && onViewModeChange && (
              <div className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg shrink-0">
                {viewModes.map((mode) => {
                  const Icon = mode.icon || (mode.key === 'list' ? List : LayoutGrid);
                  const active = viewMode === mode.key;
                  return (
                    <button
                      key={mode.key}
                      type="button"
                      onClick={() => onViewModeChange(mode.key)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                        active
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {hasFilters && (
              <span className="text-xs font-semibold text-slate-700 shrink-0">
                Bộ lọc:
              </span>
            )}

            {hasFilters &&
              filters.map((filter, idx) => (
                <div key={filter.key} className="inline-flex items-center gap-2 max-w-full">
                  {idx > 0 && (
                    <span className="hidden sm:inline-block h-4 w-px bg-slate-200" aria-hidden="true" />
                  )}
                  <select
                    aria-label={filter.label}
                    value={filter.value}
                    onChange={(e) => filter.onChange(e.target.value)}
                    className={`h-8 text-xs rounded-lg border px-2.5 pr-7 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 max-w-[200px] ${
                      filter.value && filter.value !== 'ALL'
                        ? 'bg-blue-50/70 border-blue-300 text-blue-800 font-medium'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {filter.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value === 'ALL' ? `${filter.label}: ${opt.label}` : opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}

            {onSearchChange && (
              <div className="inline-flex items-center gap-2 flex-1 min-w-[200px] max-w-xs">
                {hasFilters && (
                  <span className="hidden sm:inline-block h-4 w-px bg-slate-200" aria-hidden="true" />
                )}
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full h-8 pl-3 pr-8 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                  {searchValue ? (
                    <button
                      type="button"
                      onClick={() => onSearchChange('')}
                      aria-label="Xóa từ khóa"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative flex flex-wrap items-center gap-2 shrink-0">
            {typeof resultCount === 'number' && typeof totalCount === 'number' && (
              <span className="num text-[11px] font-medium text-slate-500">
                Hiển thị <strong className="text-slate-800">{resultCount}</strong> / {totalCount}
              </span>
            )}

            {onSaveCustomView && (
              <button
                type="button"
                onClick={() => setSaveOpen((s) => !s)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">+ Lưu View</span>
              </button>
            )}

            {onExportCsv && (
              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5 text-sky-600" />
                <span className="hidden sm:inline">Xuất CSV</span>
              </button>
            )}

            {(onResetFilters || hasActiveFilterValue) && (
              <button
                type="button"
                title="Đặt lại toàn bộ bộ lọc"
                onClick={() => {
                  if (onResetFilters) onResetFilters();
                  else if (onSearchChange) onSearchChange('');
                }}
                disabled={!hasActiveFilterValue}
                className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors ${
                  hasActiveFilterValue
                    ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                    : 'border-slate-200 bg-white text-slate-400 cursor-default'
                }`}
              >
                <FilterX className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đặt lại</span>
              </button>
            )}

            {saveOpen && onSaveCustomView && (
              <form
                onSubmit={handleConfirmSave}
                className="absolute right-0 top-10 z-30 flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
              >
                <input
                  type="text"
                  autoFocus
                  value={viewName}
                  onChange={(e) => setViewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSaveOpen(false);
                  }}
                  placeholder="Tên view (VD: Xe Q1)"
                  className="h-7 w-40 rounded-md border border-slate-200 px-2 text-xs focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-7 rounded-md bg-slate-900 px-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Lưu
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
