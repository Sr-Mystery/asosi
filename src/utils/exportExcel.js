import * as XLSX from 'xlsx';

/**
 * Exporta una lista de objetos a un archivo Excel (.xlsx) real.
 * Cumple HU-22, HU-23, HU-24 y HU-25: encabezados claros y aviso cuando no hay registros.
 */
export function exportToExcel({ rows, fileName, sheetName = 'Datos' }) {
  if (!rows || rows.length === 0) {
    return {
      ok: false,
      message: 'No hay registros disponibles para exportar en Excel.',
    };
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const headers = Object.keys(rows[0]);
  worksheet['!cols'] = headers.map((header) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((r) => String(r[header] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 4, 14), 42) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));

  const today = new Date().toISOString().slice(0, 10);
  const finalName = `${fileName}_${today}.xlsx`;
  XLSX.writeFile(workbook, finalName);

  return {
    ok: true,
    message: `Archivo "${finalName}" descargado con ${rows.length} registro(s).`,
  };
}

