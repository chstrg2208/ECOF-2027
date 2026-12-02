export function sortRows(rows, sortConfig) {
  if (!Array.isArray(rows) || !sortConfig?.key) return rows || [];
  const { key, dir = 'asc' } = sortConfig;
  const factor = dir === 'desc' ? -1 : 1;

  return [...rows].sort((a, b) => {
    const valA = typeof key === 'function' ? key(a) : a?.[key];
    const valB = typeof key === 'function' ? key(b) : b?.[key];

    if (valA === valB) return 0;
    if (valA === null || valA === undefined) return 1;
    if (valB === null || valB === undefined) return -1;

    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * factor;
    }
    if (typeof valA === 'boolean' && typeof valB === 'boolean') {
      return ((valA ? 1 : 0) - (valB ? 1 : 0)) * factor;
    }
    return String(valA).localeCompare(String(valB), 'vi', { numeric: true }) * factor;
  });
}

export function paginateRows(rows, page = 1, pageSize = 10) {
  const list = Array.isArray(rows) ? rows : [];
  const safeSize = Math.max(1, Number(pageSize) || 10);
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const startIndex = (safePage - 1) * safeSize;
  const endIndex = Math.min(totalItems, startIndex + safeSize);

  return {
    items: list.slice(startIndex, endIndex),
    page: safePage,
    pageSize: safeSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex,
  };
}

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function exportRowsToCsv(filename, columns, rows) {
  const cols = Array.isArray(columns) ? columns : [];
  const list = Array.isArray(rows) ? rows : [];
  const headerLine = cols.map((c) => escapeCsvCell(c.header)).join(',');
  const bodyLines = list.map((row, idx) =>
    cols
      .map((c) => {
        const raw = typeof c.accessor === 'function' ? c.accessor(row, idx) : row?.[c.accessor];
        return escapeCsvCell(raw);
      })
      .join(','),
  );
  const csvContent = `\uFEFF${[headerLine, ...bodyLines].join('\r\n')}`;

  try {
    if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }
  } catch {
    // Safe fallback inside non-browser test runners.
  }

  return csvContent;
}
