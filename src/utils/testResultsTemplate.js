const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function buildSessionLabel(dateStr, category) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return '';
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = BULAN_PENDEK[monthIdx] || '';
  if (!monthName || !day) return '';

  if (String(category || '').toLowerCase().includes('minggu')) {
    const weekOfMonth = Math.ceil(day / 7);
    const shortYear = year.slice(-2);
    return `${monthName} ${shortYear} • M${weekOfMonth}`;
  }
  return `${monthName} ${year}`;
}

export function parseTimeToSeconds(str) {
  if (!str) return 0;
  const clean = String(str).trim().replace(',', '.').replace(':', '.');
  const parts = clean.split('.');
  if (parts.length === 3) {
    return Number(parts[0]) * 60 + Number(parts[1]) + Number(parts[2].padEnd(2, '0').slice(0, 2)) / 100;
  }
  return Number(clean) || 0;
}

function normalizeDateToISO(val) {
  const s = String(val || '').trim();
  if (!s) return new Date().toISOString().split('T')[0];
  // Sudah YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // Format DD-MM-YYYY atau DD/MM/YYYY
  const m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (m) {
    const d = m[1].padStart(2, '0');
    const mo = m[2].padStart(2, '0');
    return `${m[3]}-${mo}-${d}`;
  }
  return s;
}

// ==================== DOWNLOAD TEMPLATE EXCEL (.xls) ====================
export function downloadTestResultsTemplate(athletes = []) {
  const today = new Date().toISOString().split('T')[0];
  const hasAthletes = Array.isArray(athletes) && athletes.length > 0;

  const rowsHtml = hasAthletes
    ? athletes
        .map((a, idx) => {
          const zebra = idx % 2 === 1 ? ' class="zebra"' : '';
          return `
    <tr${zebra}>
      <td class="cell">${a.name || ''}</td>
      <td class="cell-center">periodik</td>
      <td class="cell-center">${today}</td>
      <td class="cell-center">${buildSessionLabel(today, 'periodik')}</td>
      <td class="cell-center"></td>
      <td class="cell-mono"></td>
    </tr>`;
        })
        .join('')
    : `
    <tr>
      <td class="cell">Budi Santoso</td>
      <td class="cell-center">periodik</td>
      <td class="cell-center">2027-01-15</td>
      <td class="cell-center">Jan 2027</td>
      <td class="cell-center">150 FR</td>
      <td class="cell-mono">01:45.20</td>
    </tr>
    <tr class="zebra">
      <td class="cell">Siti Aminah</td>
      <td class="cell-center">mingguan</td>
      <td class="cell-center">2027-01-18</td>
      <td class="cell-center">Jan 27 • M3</td>
      <td class="cell-center">100 m FR</td>
      <td class="cell-mono">01:12.45</td>
    </tr>`;

  const subtitleText = hasAthletes
    ? `Template otomatis berisi <b>${athletes.length} atlet</b> yang sudah terdaftar. Tinggal lengkapi kolom <b>Nomor / Gaya</b> dan <b>Waktu</b> (baris yang waktunya kosong akan dilewati saat import).`
    : `Isi data mulai baris ke-4. Pastikan <b>Nama Atlet</b> sama dengan yang terdaftar di menu Kelola Atlet.`;

  const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #0f172a; }
    table { border-collapse: collapse; width: 100%; }
    .title {
      background-color: #0284c7;
      color: #ffffff;
      font-size: 16pt;
      font-weight: bold;
      padding: 14px 16px;
      text-align: left;
    }
    .subtitle {
      background-color: #e0f2fe;
      color: #0369a1;
      font-size: 10pt;
      padding: 8px 16px;
      border-bottom: 2px solid #0284c7;
    }
    .header {
      background-color: #0f172a;
      color: #ffffff;
      font-weight: bold;
      font-size: 11pt;
      padding: 10px 14px;
      border: 1px solid #334155;
      text-align: center;
    }
    .cell {
      padding: 9px 14px;
      border: 1px solid #cbd5e1;
      font-size: 10.5pt;
      vertical-align: middle;
    }
    .cell-center {
      padding: 9px 14px;
      border: 1px solid #cbd5e1;
      font-size: 10.5pt;
      text-align: center;
      vertical-align: middle;
    }
    .cell-mono {
      padding: 9px 14px;
      border: 1px solid #cbd5e1;
      font-family: Consolas, monospace;
      font-weight: bold;
      font-size: 10.5pt;
      text-align: center;
      color: #0369a1;
    }
    .zebra { background-color: #f8fafc; }
    .note-box {
      background-color: #fffbeb;
      color: #92400e;
      font-size: 9.5pt;
      padding: 10px 14px;
      border: 1px solid #fcd34d;
    }
  </style>
</head>
<body>
  <table>
    <colgroup>
      <col style="width: 240px;" />
      <col style="width: 120px;" />
      <col style="width: 130px;" />
      <col style="width: 150px;" />
      <col style="width: 160px;" />
      <col style="width: 140px;" />
    </colgroup>
    <tr>
      <td colspan="6" class="title">SWIMPULSE — TEMPLATE IMPORT HASIL TIME TRIAL</td>
    </tr>
    <tr>
      <td colspan="6" class="subtitle">${subtitleText}</td>
    </tr>
    <tr>
      <th class="header">Nama Atlet</th>
      <th class="header">Kategori</th>
      <th class="header">Tanggal</th>
      <th class="header">Label Sesi</th>
      <th class="header">Nomor / Gaya</th>
      <th class="header">Waktu (mm:ss.xx)</th>
    </tr>
    ${rowsHtml}
    <tr>
      <td colspan="6" style="height: 12px; border: none;"></td>
    </tr>
    <tr>
      <td colspan="6" class="note-box">
        <b>Panduan:</b> Kategori diisi kode kategori (mis. <b>periodik</b>, <b>mingguan</b>, dll). Format Tanggal: <b>YYYY-MM-DD</b> atau <b>DD-MM-YYYY</b>. Label Sesi boleh dikosongkan (otomatis dibuat dari tanggal). Format Waktu: <b>mm:ss.xx</b>.
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  const blob = new Blob(['\uFEFF' + htmlContent], {
    type: 'application/vnd.ms-excel;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Template_Import_TimeTrial_SwimPulse.xls';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==================== EXPORT EXCEL (.xls) LAPORAN HASIL TES ====================
export function exportTestResultsToExcel(tests = [], filterLabel = 'Semua Kategori') {
  const totalPeriodik = tests.filter((t) => (t.test_category || 'periodik') === 'periodik').length;
  const totalMingguan = tests.filter((t) => t.test_category === 'mingguan').length;
  const printedAt = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });

  const rowsHtml = tests
    .map((t, idx) => {
      const cat = t.test_category || 'periodik';
      const dateStr = t.test_date
        ? String(t.test_date).split('-').reverse().join('-')
        : '-';
      const zebra = idx % 2 === 1 ? ' class="zebra"' : '';
      return `
    <tr${zebra}>
      <td class="cell-center">${idx + 1}</td>
      <td class="cell"><b>${t.athletes?.name || '-'}</b></td>
      <td class="cell-center">${t.athletes?.classification || '-'}</td>
      <td class="cell-center">${cat === 'mingguan' ? 'Mingguan' : cat === 'periodik' ? 'Periodik' : cat}</td>
      <td class="cell-center">${dateStr}</td>
      <td class="cell-center">${t.test_type || '-'}</td>
      <td class="cell-center">${t.event_name || '-'}</td>
      <td class="cell-mono">${t.time_display || '-'}</td>
    </tr>`;
    })
    .join('');

  const htmlContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #0f172a; }
    table { border-collapse: collapse; width: 100%; }
    .title {
      background-color: #0284c7;
      color: #ffffff;
      font-size: 16pt;
      font-weight: bold;
      padding: 14px 16px;
    }
    .subtitle {
      background-color: #e0f2fe;
      color: #0369a1;
      font-size: 10pt;
      padding: 8px 16px;
      border-bottom: 2px solid #0284c7;
    }
    .stat-label {
      background-color: #f1f5f9;
      color: #475569;
      font-size: 9.5pt;
      font-weight: bold;
      padding: 6px 12px;
      border: 1px solid #cbd5e1;
      text-align: center;
    }
    .stat-val {
      background-color: #ffffff;
      color: #0284c7;
      font-size: 12pt;
      font-weight: bold;
      padding: 6px 12px;
      border: 1px solid #cbd5e1;
      text-align: center;
    }
    .header {
      background-color: #0f172a;
      color: #ffffff;
      font-weight: bold;
      font-size: 10.5pt;
      padding: 10px 12px;
      border: 1px solid #334155;
      text-align: center;
    }
    .cell { padding: 8px 12px; border: 1px solid #cbd5e1; font-size: 10pt; }
    .cell-center { padding: 8px 12px; border: 1px solid #cbd5e1; font-size: 10pt; text-align: center; }
    .cell-mono {
      padding: 8px 12px;
      border: 1px solid #cbd5e1;
      font-family: Consolas, monospace;
      font-weight: bold;
      font-size: 10.5pt;
      text-align: center;
      color: #0f172a;
    }
    .zebra { background-color: #f8fafc; }
  </style>
</head>
<body>
  <table>
    <colgroup>
      <col style="width: 50px;" />
      <col style="width: 240px;" />
      <col style="width: 90px;" />
      <col style="width: 110px;" />
      <col style="width: 115px;" />
      <col style="width: 140px;" />
      <col style="width: 150px;" />
      <col style="width: 130px;" />
    </colgroup>
    <tr>
      <td colspan="8" class="title">SWIMPULSE — LAPORAN HASIL TIME TRIAL</td>
    </tr>
    <tr>
      <td colspan="8" class="subtitle">Filter: <b>${filterLabel}</b> &nbsp;|&nbsp; Diekspor pada: ${printedAt}</td>
    </tr>
    <tr>
      <td colspan="8" style="height: 8px; border: none;"></td>
    </tr>
    <tr>
      <td colspan="2" class="stat-label">TOTAL HASIL TES</td>
      <td colspan="3" class="stat-label">TES PERIODIK</td>
      <td colspan="3" class="stat-label">TES MINGGUAN</td>
    </tr>
    <tr>
      <td colspan="2" class="stat-val">${tests.length}</td>
      <td colspan="3" class="stat-val">${totalPeriodik}</td>
      <td colspan="3" class="stat-val">${totalMingguan}</td>
    </tr>
    <tr>
      <td colspan="8" style="height: 10px; border: none;"></td>
    </tr>
    <tr>
      <th class="header">No</th>
      <th class="header">Nama Atlet</th>
      <th class="header">Kelas</th>
      <th class="header">Kategori</th>
      <th class="header">Tanggal</th>
      <th class="header">Label Sesi</th>
      <th class="header">Nomor / Gaya</th>
      <th class="header">Waktu</th>
    </tr>
    ${rowsHtml}
  </table>
</body>
</html>`.trim();

  const blob = new Blob(['\uFEFF' + htmlContent], {
    type: 'application/vnd.ms-excel;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Laporan_TimeTrial_SwimPulse_${new Date().toISOString().split('T')[0]}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==================== PARSER IMPORT (.xls / .csv) ====================
function parseCSVLine(line, delimiter = ',') {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseTestResultsFile(text, athletes = []) {
  const cleanedText = String(text || '').replace(/^\uFEFF/, '').trim();
  if (!cleanedText) {
    return { rows: [], skipped: 0, error: 'File kosong. Gunakan Template Excel yang disediakan.' };
  }

  const athleteMap = new Map(
    athletes.map((a) => [String(a.name || '').trim().toLowerCase().replace(/\s+/g, ' '), a.id])
  );

  const buildRow = (rawName, rawCat, rawDate, rawSession, rawEvent, rawTime) => {
    const cleanName = String(rawName || '').trim();
    if (!cleanName || cleanName.toLowerCase().startsWith('panduan')) return null;

    const athleteId = athleteMap.get(cleanName.toLowerCase().replace(/\s+/g, ' '));
    if (!athleteId) return 'SKIP_NOT_FOUND';

    const category = String(rawCat || 'periodik').trim().toLowerCase() || 'periodik';
    const testDate = normalizeDateToISO(rawDate);
    const testType = String(rawSession || '').trim() || buildSessionLabel(testDate, category);
    const eventName = String(rawEvent || '').trim();
    const timeDisplay = String(rawTime || '').trim();
    if (!eventName || !timeDisplay) return null;

    return {
      athlete_id: athleteId,
      test_category: category,
      test_date: testDate,
      test_type: testType,
      event_name: eventName,
      time_display: timeDisplay,
      time_seconds: parseTimeToSeconds(timeDisplay)
    };
  };

  // Mode HTML (.xls dari Template SwimPulse)
  if (/<table/i.test(cleanedText)) {
    const doc = new DOMParser().parseFromString(cleanedText, 'text/html');
    const trs = Array.from(doc.querySelectorAll('tr'));

    let headerIdx = -1;
    let nameIdx = -1, catIdx = -1, dateIdx = -1, sesIdx = -1, evIdx = -1, timeIdx = -1;

    for (let i = 0; i < trs.length; i++) {
      const cells = Array.from(trs[i].querySelectorAll('th, td')).map((c) => c.textContent.trim().toLowerCase());
      const n = cells.findIndex((h) => h.includes('nama'));
      if (n !== -1 && cells.length >= 4) {
        headerIdx = i;
        nameIdx = n;
        catIdx = cells.findIndex((h) => h.includes('kategori'));
        dateIdx = cells.findIndex((h) => h.includes('tanggal'));
        sesIdx = cells.findIndex((h) => h.includes('sesi') || h.includes('label'));
        evIdx = cells.findIndex((h) => h.includes('nomor') || h.includes('gaya') || h.includes('event'));
        timeIdx = cells.findIndex((h) => h.includes('waktu') || h.includes('time'));
        break;
      }
    }

    if (headerIdx === -1) {
      return { rows: [], skipped: 0, error: 'Header "Nama Atlet" tidak ditemukan. Pastikan memakai Template Excel.' };
    }

    const rows = [];
    let skipped = 0;
    for (let i = headerIdx + 1; i < trs.length; i++) {
      const cells = Array.from(trs[i].querySelectorAll('td'));
      if (cells.length < 4) continue;
      const res = buildRow(
        cells[nameIdx]?.textContent,
        catIdx !== -1 ? cells[catIdx]?.textContent : 'periodik',
        dateIdx !== -1 ? cells[dateIdx]?.textContent : '',
        sesIdx !== -1 ? cells[sesIdx]?.textContent : '',
        evIdx !== -1 ? cells[evIdx]?.textContent : '',
        timeIdx !== -1 ? cells[timeIdx]?.textContent : ''
      );
      if (res === 'SKIP_NOT_FOUND') skipped++;
      else if (res) rows.push(res);
    }

    if (rows.length === 0) {
      return {
        rows: [],
        skipped,
        error: skipped > 0
          ? `${skipped} baris dilewati karena nama atlet belum terdaftar di menu Kelola Atlet.`
          : 'Tidak ada data valid yang bisa diimport.'
      };
    }
    return { rows, skipped, error: null };
  }

  // Fallback CSV biasa
  const lines = cleanedText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { rows: [], skipped: 0, error: 'File tidak memiliki baris data.' };
  }
  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const headers = parseCSVLine(lines[0], delimiter).map((h) => h.toLowerCase());
  const nameIdx = headers.findIndex((h) => h.includes('nama'));
  const catIdx = headers.findIndex((h) => h.includes('kategori'));
  const dateIdx = headers.findIndex((h) => h.includes('tanggal'));
  const sesIdx = headers.findIndex((h) => h.includes('sesi') || h.includes('label'));
  const evIdx = headers.findIndex((h) => h.includes('nomor') || h.includes('gaya') || h.includes('event'));
  const timeIdx = headers.findIndex((h) => h.includes('waktu') || h.includes('time'));

  if (nameIdx === -1) {
    return { rows: [], skipped: 0, error: 'Kolom "Nama Atlet" tidak ditemukan.' };
  }

  const rows = [];
  let skipped = 0;
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i], delimiter);
    const res = buildRow(
      cols[nameIdx],
      catIdx !== -1 ? cols[catIdx] : 'periodik',
      dateIdx !== -1 ? cols[dateIdx] : '',
      sesIdx !== -1 ? cols[sesIdx] : '',
      evIdx !== -1 ? cols[evIdx] : '',
      timeIdx !== -1 ? cols[timeIdx] : ''
    );
    if (res === 'SKIP_NOT_FOUND') skipped++;
    else if (res) rows.push(res);
  }

  if (rows.length === 0) {
    return {
      rows: [],
      skipped,
      error: skipped > 0
        ? `${skipped} baris dilewati karena nama atlet belum terdaftar di menu Kelola Atlet.`
        : 'Tidak ada data valid yang bisa diimport.'
    };
  }
  return { rows, skipped, error: null };
}