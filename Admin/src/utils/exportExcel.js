import writeXlsxFile from 'write-excel-file/browser';

/**
 * Exports an array of plain objects to a formatted .xlsx file in the browser.
 * @param {Array<Record<string, unknown>>} rows
 * @param {{ sheetName: string, fileName: string, minColWidth?: number }} options
 */
export async function exportObjectsToExcel(rows, { sheetName, fileName, minColWidth = 16 }) {
  const keys = Object.keys(rows[0] || {});
  if (keys.length === 0) return;

  const headerRow = keys.map((key) => ({
    value: key,
    fontWeight: 'bold',
  }));

  const dataRows = rows.map((row) =>
    keys.map((key) => {
      const val = row[key];
      if (val === null || val === undefined) return { value: '' };
      if (typeof val === 'number' && Number.isFinite(val)) return { type: Number, value: val };
      if (typeof val === 'boolean') return { type: Boolean, value: val };
      if (val instanceof Date) return { type: Date, value: val, format: 'yyyy-mm-dd' };
      return { type: String, value: String(val) };
    })
  );

  const columns = keys.map((key) => ({
    width: Math.max(key.length + 4, minColWidth),
  }));

  await writeXlsxFile(
    [headerRow, ...dataRows],
    { columns, sheet: sheetName },
    { fileName }
  );
}
