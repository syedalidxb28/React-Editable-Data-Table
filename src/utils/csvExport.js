export function exportToCSV(rows, columns, filename = 'table-export.csv') {
  const header = columns.map((c) => escapeCell(c.label)).join(',');

  const lines = rows.map((row) =>
    columns.map((c) => escapeCell(row[c.key])).join(',')
  );

  const csv = [header, ...lines].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCell(value) {
  const str = String(value ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
