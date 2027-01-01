export function exportTestResultsToPDF(tests = [], filterLabel = 'Semua Kategori') {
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
      const badgeClass = cat === 'mingguan' ? 'badge-green' : 'badge-violet';
      return `
      <tr>
        <td class="center">${idx + 1}</td>
        <td><strong>${t.athletes?.name || '-'}</strong>${t.athletes?.classification ? ` <span class="cls">(${t.athletes.classification})</span>` : ''}</td>
        <td class="center"><span class="badge ${badgeClass}">${cat === 'mingguan' ? 'Mingguan' : 'Periodik'}</span></td>
        <td class="center">${t.test_type || '-'}<br/><span class="muted">${dateStr}</span></td>
        <td class="center"><span class="event-pill">${t.event_name || '-'}</span></td>
        <td class="right mono">${t.time_display || '-'}</td>
      </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Laporan Hasil Time Trial — SwimPulse</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      margin: 0;
      background: #ffffff;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .banner {
      background: linear-gradient(135deg, #0284c7, #0369a1);
      color: #ffffff;
      padding: 20px 24px;
      border-radius: 14px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .banner h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: -0.3px; }
    .banner p { margin: 4px 0 0; font-size: 11px; color: #e0f2fe; }
    .meta { text-align: right; font-size: 11px; color: #e0f2fe; line-height: 1.5; }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-bottom: 16px;
    }
    .stat-card {
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 10px;
      padding: 10px 14px;
      text-align: center;
    }
    .stat-card .label { font-size: 9px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
    .stat-card .value { font-size: 20px; font-weight: 900; color: #0284c7; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    thead th {
      background: #0f172a;
      color: #ffffff;
      padding: 9px 10px;
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      text-align: left;
    }
    thead th.center { text-align: center; }
    thead th.right { text-align: right; }
    tbody td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    .center { text-align: center; }
    .right { text-align: right; }
    .mono { font-family: 'Consolas', monospace; font-weight: 800; font-size: 11.5px; color: #0f172a; }
    .muted { font-size: 9px; color: #64748b; }
    .cls { font-size: 9.5px; color: #64748b; font-weight: 600; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 9px; font-weight: 800; }
    .badge-green { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .badge-violet { background: #f5f3ff; color: #6d28d9; border: 1px solid #ddd6fe; }
    .event-pill {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 6px;
      background: #e0f2fe;
      color: #0369a1;
      font-size: 9.5px;
      font-weight: 800;
    }
    .footer {
      margin-top: 18px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      font-size: 9.5px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
  </style>
</head>
<body>
  <div class="banner">
    <div>
      <h1>SwimPulse — Laporan Hasil Time Trial</h1>
      <p>Rekap catatan waktu tes periodik &amp; mingguan atlet</p>
    </div>
    <div class="meta">
      <div><strong>Filter:</strong> ${filterLabel}</div>
      <div><strong>Dicetak:</strong> ${printedAt}</div>
    </div>
  </div>

  <div class="stats">
    <div class="stat-card">
      <div class="label">Total Hasil Tes</div>
      <div class="value">${tests.length}</div>
    </div>
    <div class="stat-card">
      <div class="label">Tes Periodik</div>
      <div class="value">${totalPeriodik}</div>
    </div>
    <div class="stat-card">
      <div class="label">Tes Mingguan</div>
      <div class="value">${totalMingguan}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th class="center" style="width: 36px;">No</th>
        <th>Nama Atlet</th>
        <th class="center">Kategori</th>
        <th class="center">Sesi / Tanggal</th>
        <th class="center">Nomor / Gaya</th>
        <th class="right">Waktu</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml || '<tr><td colspan="6" class="center muted" style="padding:20px;">Belum ada data hasil tes.</td></tr>'}
    </tbody>
  </table>

  <div class="footer">
    <span>SwimPulse Monitoring Renang</span>
    <span>Total ${tests.length} catatan waktu</span>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) {
    alert('Izinkan pop-up browser untuk membuka & menyimpan laporan PDF.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}