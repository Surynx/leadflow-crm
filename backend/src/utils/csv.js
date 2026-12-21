const FORMULA_PREFIX_REGEX = /^[=+\-@\t\r]/;

export const sanitizeCsvCell = (value) => {
  if (value === null || value === undefined) return '';

  const str = String(value);
  const safeValue = FORMULA_PREFIX_REGEX.test(str) ? `'${str}` : str;
  const escaped = safeValue.replace(/"/g, '""');

  return /[",\n\r]/.test(safeValue) ? `"${escaped}"` : escaped;
};

export const buildCsv = (headers, rows) => {
  const headerLine = headers.map(sanitizeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(sanitizeCsvCell).join(','));

  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
};
