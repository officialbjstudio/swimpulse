/**
 * Utility khusus Template Excel (.xls) & Parser Import CSV/XLS
 * untuk fitur Probability Tahunan (SwimPulse)
 */

export const TEMPLATE_HEADERS = [
  'tahun',
  'kejuaraan',
  'nomor_lomba',
  'kelas',
  'gender',
  'nama_atlet',
  'daerah',
  'waktu',
  'catatan'
];

export const TEMPLATE_SAMPLE_ROWS = [
  ['2020', 'Peparnas XVI', '50 Gaya Bebas', 'S14', 'Pa', 'Budi Santoso', 'DKI', '29.18', 'Final'],
  ['2020', 'Peparnas XVI', '50 Gaya Bebas', 'S14', 'Pa', 'Andi Wijaya', 'JATENG', '29.85', 'Final'],
  ['2020', 'Peparnas XVI', '100 Gaya Bebas', 'S10', 'Pi', 'Siti Aminah', 'JABAR', '01:08.40', 'Final'],
  ['2021', 'Kejurnas NPCI', '100 Gaya Bebas', 'S10', 'Pi', 'Dewi Lestari', 'JATIM', '01:07.12', 'Final']
];

export function parseTimeToSeconds(str) {
  if (!str) return 0;
  const clean = String(str).trim().replace(',', '.').replace(/:/g, '.');
  const parts = clean.split('.').filter(Boolean);
  if (parts.length === 3) {
    const mins = Number(parts[0]) || 0;
    const secs = Number(parts[1]) || 0;
    const hundredths = Number(parts[2].padEnd(2, '0').slice(0, 2)) || 0;
    return mins * 60 + secs + hundredths / 100;
  }
  if (parts.length === 2) {
    const secs = Number(parts[0]) || 0;
    const hundredths = Number(parts[1].padEnd(2, '0').slice(0, 2)) || 0;
    return secs + hundredths / 100;
  }
  return Number(clean) || 0;
}

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if ((char === ',' || char === ';') && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function mapRowsToPayload(rawRows, headers) {
  const rows = [];

  for (const values of rawRows) {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = values[idx] ?? '';
    });

    const year = Number(obj.tahun || obj.year) || new Date().getFullYear();
    const event_name = String(obj.nomor_lomba || obj.event_name || obj.nomor || '').trim();
    const classification = String(obj.kelas || obj.klasifikasi || obj.classification || '').trim().toUpperCase();
    const athlete_name = String(obj.nama_atlet || obj.athlete_name || obj.nama || '').trim();
    const time_display = String(obj.waktu || obj.time_display || '').trim();
    const time_seconds = parseTimeToSeconds(time_display);

    if (!event_name || !classification || !athlete_name || !time_display || time_seconds <= 0) {
      continue;
    }

    const rawGender = String(obj.gender || obj.jenis_kelamin || 'Pa').trim().toLowerCase();
    const gender = rawGender === 'pi' || rawGender === 'putri' || rawGender === 'f' ? 'Pi' : 'Pa';

    rows.push({
      year,
      competition: String(obj.kejuaraan || obj.competition || obj.event || '').trim() || null,
      event_name,
      classification,
      gender,
      athlete_name,
      region: String(obj.daerah || obj.asal || obj.region || 'LUAR').trim().toUpperCase(),
      time_display,
      time_seconds,
      notes: String(obj.catatan || obj.notes || '').trim() || null
    });
  }

  return rows;
}

function findHeaderRow(matrix) {
  for (let i = 0; i < Math.min(matrix.length, 10); i++) {
    const candidate = matrix[i].map((h) => String(h || '').toLowerCase().trim());
    const hasYear = candidate.some((h) => h === 'tahun' || h === 'year');
    const hasEvent = candidate.some((h) => h === 'nomor_lomba' || h === 'event_name' || h === 'nomor');
    const hasAthlete = candidate.some((h) => h === 'nama_atlet' || h === 'athlete_name' || h === 'nama');

    if (hasYear && (hasEvent || hasAthlete)) {
      return { headerIndex: i, headers: candidate };
    }
  }
  return { headerIndex: -1, headers: [] };
}

/**
 * Download Template Excel (.xls) dengan tampilan rapi
 */
export function downloadAnnualProbabilityTemplate(filename = 'template_probability_tahunan.xls') {
  const colWidths = [70, 150, 150, 65, 65, 170, 95, 95, 120];
  const colGroupHtml = colWidths.map((w) => `<col style="width:${w}px;" />`).join('');

  const headerHtml = TEMPLATE_HEADERS.map(
    (h) => `
      <th style="
        background-color:#0284c7;
        color:#ffffff;
        font-weight:bold;
        font-size:11pt;
        text-align:center;
        vertical-align:middle;
        border:1px solid #0369a1;
        padding:10px 8px;
        text-transform:uppercase;
      ">${h}</th>
    `
  ).join('');

  const bodyHtml = TEMPLATE_SAMPLE_ROWS.map((row, rIdx) => {
    const bg = rIdx % 2 === 0 ? '#ffffff' : '#f0f9ff';
    const cells = row
      .map((cell, cIdx) => {
        const align = [0, 3, 4, 6, 7].includes(cIdx) ? 'center' : 'left';
        const isTime = cIdx === 7;
        return `
          <td style="
            background-color:${bg};
            color:#0f172a;
            font-size:10.5pt;
            text-align:${align};
            vertical-align:middle;
            border:1px solid #cbd5e1;
            padding:8px;
            ${isTime ? "mso-number-format:'\\@'; font-weight:bold;" : ''}
          ">${cell}</td>
        `;
      })
      .join('');
    return `<tr>${cells}</tr>`;
  }).join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:x="urn:schemas-microsoft-com:office:excel"
          xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <style>
          body { font-family: Calibri, Arial, sans-serif; }
          table { border-collapse: collapse; }
        </style>
      </head>
      <body>
        <table>
          <colgroup>${colGroupHtml}</colgroup>
          <thead>
            <tr>
              <th colspan="9" style="
                background-color:#0369a1;
                color:#ffffff;
                font-size:14pt;
                font-weight:bold;
                text-align:left;
                padding:12px 10px;
                border:1px solid #0369a1;
              ">SWIMPULSE — TEMPLATE IMPORT PROBABILITY TAHUNAN</th>
            </tr>
            <tr>
              <th colspan="9" style="
                background-color:#e0f2fe;
                color:#0c4a6e;
                font-size:9.5pt;
                font-weight:normal;
                text-align:left;
                padding:8px 10px;
                border:1px solid #bae6fd;
              ">
                Petunjuk: Ganti/hapus baris contoh di bawah dengan data asli. Kolom gender isi Pa (Putra) atau Pi (Putri). Format waktu: 29.18 atau 01:08.40. Bisa langsung di-import sebagai .xls atau Save As ke CSV.
              </th>
            </tr>
            <tr>${headerHtml}</tr>
          </thead>
          <tbody>
            ${bodyHtml}
          </tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Baca & validasi isi file CSV maupun HTML Excel (.xls)
 * Otomatis mencari baris header meskipun ada banner judul di atasnya.
 */
export function parseAnnualProbabilityCSV(fileText) {
  const cleanText = String(fileText || '').replace(/^\uFEFF/, '');
  let matrix = [];

  // Deteksi jika file yang diupload adalah HTML Excel (.xls)
  if (cleanText.includes('<table') || cleanText.includes('<tr')) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(cleanText, 'text/html');
    const trList = Array.from(doc.querySelectorAll('table tr'));
    matrix = trList.map((tr) =>
      Array.from(tr.querySelectorAll('th, td')).map((cell) => cell.textContent.trim())
    );
  } else {
    const lines = cleanText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    matrix = lines.map((line) => parseCSVLine(line));
  }

  if (matrix.length < 2) {
    return { rows: [], error: 'File kosong atau belum memiliki baris data.' };
  }

  const { headerIndex, headers } = findHeaderRow(matrix);

  if (headerIndex === -1) {
    return {
      rows: [],
      error: 'Baris header tidak ditemukan. Pastikan ada kolom: tahun, nomor_lomba, kelas, nama_atlet, waktu.'
    };
  }

  const dataRows = matrix.slice(headerIndex + 1);
  const rows = mapRowsToPayload(dataRows, headers);

  if (rows.length === 0) {
    return { rows: [], error: 'Tidak ada baris valid yang sesuai dengan format template.' };
  }

  return { rows, error: null };
}