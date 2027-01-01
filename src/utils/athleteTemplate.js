export function downloadAthleteTemplate() {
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
    .zebra {
      background-color: #f8fafc;
    }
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
      <col style="width: 300px;" />
      <col style="width: 140px;" />
      <col style="width: 160px;" />
    </colgroup>
    <tr>
      <td colspan="3" class="title">SWIMPULSE — TEMPLATE IMPORT DATA ATLET</td>
    </tr>
    <tr>
      <td colspan="3" class="subtitle">
        Isi data mulai dari baris ke-4. Hapus atau timpa baris contoh di bawah ini sebelum di-import.
      </td>
    </tr>
    <tr>
      <th class="header">Nama Lengkap</th>
      <th class="header">Gender</th>
      <th class="header">Klasifikasi</th>
    </tr>
    <tr>
      <td class="cell">Budi Santoso</td>
      <td class="cell-center">Pa</td>
      <td class="cell-center">S14</td>
    </tr>
    <tr class="zebra">
      <td class="cell">Siti Aminah</td>
      <td class="cell-center">Pi</td>
      <td class="cell-center">S10</td>
    </tr>
    <tr>
      <td class="cell">Andi Wijaya</td>
      <td class="cell-center">Pa</td>
      <td class="cell-center">S11</td>
    </tr>
    <tr class="zebra">
      <td class="cell">Rina Lestari</td>
      <td class="cell-center">Pi</td>
      <td class="cell-center">S9</td>
    </tr>
    <tr>
      <td colspan="3" style="height: 12px; border: none;"></td>
    </tr>
    <tr>
      <td colspan="3" class="note-box">
        <b>Panduan Pengisian:</b> Gender diisi <b>Pa</b> (Putra) atau <b>Pi</b> (Putri). Klasifikasi diisi kode kelas (contoh: S3–S14). Simpan file sebagai <b>.xls</b> atau <b>.csv</b> lalu upload di menu Kelola Data Atlet.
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
  a.download = 'Template_Import_Atlet_SwimPulse.xls';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function normalizeGender(val) {
  const g = String(val || '').trim().toLowerCase();
  if (['pi', 'putri', 'p', 'w', 'f', 'female', 'wanita', 'perempuan'].includes(g)) return 'Pi';
  if (['pa', 'putra', 'l', 'm', 'male', 'pria', 'laki-laki', 'laki'].includes(g)) return 'Pa';
  return 'Pa';
}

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

export function parseAthleteCSV(text) {
  const cleanedText = String(text || '').replace(/^\uFEFF/, '').trim();
  if (!cleanedText) {
    return { rows: [], error: 'File kosong. Gunakan Template Excel yang disediakan.' };
  }

  // Jika file adalah template HTML (.xls) yang di-download dari SwimPulse
  if (/<table/i.test(cleanedText)) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(cleanedText, 'text/html');
    const trs = Array.from(doc.querySelectorAll('tr'));

    let headerRowIdx = -1;
    let nameIdx = -1;
    let genderIdx = -1;
    let classIdx = -1;

    for (let i = 0; i < trs.length; i++) {
      const cells = Array.from(trs[i].querySelectorAll('th, td')).map((c) =>
        c.textContent.trim().toLowerCase()
      );
      const nIdx = cells.findIndex((h) => h.includes('nama') || h.includes('name'));
      if (nIdx !== -1 && cells.length >= 2) {
        headerRowIdx = i;
        nameIdx = nIdx;
        genderIdx = cells.findIndex((h) => h.includes('gender') || h.includes('kelamin') || h === 'jk' || h === 'pa/pi');
        classIdx = cells.findIndex((h) => h.includes('klasifikasi') || h.includes('kelas') || h.includes('class'));
        break;
      }
    }

    if (headerRowIdx === -1) {
      return { rows: [], error: 'Header "Nama Lengkap" tidak ditemukan di dalam file.' };
    }

    const rows = [];
    for (let i = headerRowIdx + 1; i < trs.length; i++) {
      const cells = Array.from(trs[i].querySelectorAll('td'));
      if (cells.length < 2) continue; // lewati baris kosong / kotak panduan
      const name = String(cells[nameIdx]?.textContent || '').trim();
      if (!name || name.toLowerCase().startsWith('panduan pengisian')) continue;

      rows.push({
        name,
        gender: genderIdx !== -1 ? normalizeGender(cells[genderIdx]?.textContent) : 'Pa',
        classification: classIdx !== -1 ? String(cells[classIdx]?.textContent || '').trim().toUpperCase() : '',
        photo_url: ''
      });
    }

    if (rows.length === 0) {
      return { rows: [], error: 'Tidak ada data atlet valid yang bisa diimport.' };
    }
    return { rows, error: null };
  }

  // Fallback untuk file .csv biasa
  const lines = cleanedText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { rows: [], error: 'Tidak ada baris data. Isi minimal 1 atlet di bawah header.' };
  }

  const delimiter = lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const headers = parseCSVLine(lines[0], delimiter).map((h) => h.toLowerCase());

  const nameIdx = headers.findIndex((h) => h.includes('nama') || h.includes('name'));
  const genderIdx = headers.findIndex((h) => h.includes('gender') || h.includes('kelamin') || h === 'jk' || h === 'pa/pi');
  const classIdx = headers.findIndex((h) => h.includes('klasifikasi') || h.includes('kelas') || h.includes('class'));

  if (nameIdx === -1) {
    return {
      rows: [],
      error: 'Kolom "Nama Lengkap" tidak ditemukan. Pastikan menggunakan Template Excel.'
    };
  }

  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i], delimiter);
    const name = String(cols[nameIdx] || '').trim();
    if (!name) continue;

    rows.push({
      name,
      gender: genderIdx !== -1 ? normalizeGender(cols[genderIdx]) : 'Pa',
      classification: classIdx !== -1 ? String(cols[classIdx] || '').trim().toUpperCase() : '',
      photo_url: ''
    });
  }

  if (rows.length === 0) {
    return { rows: [], error: 'Tidak ada data atlet valid yang bisa diimport.' };
  }

  return { rows, error: null };
}