import React, { useState, useMemo, useRef } from 'react';
import {
  Timer, Trash2, Save, Filter, Flame, Calendar, Pencil, X,
  Download, Upload, FileSpreadsheet, FileText
} from 'lucide-react';
import {
  downloadTestResultsTemplate,
  exportTestResultsToExcel,
  parseTestResultsFile
} from '../utils/testResultsTemplate';
import { exportTestResultsToPDF } from '../utils/testResultsPdf';

const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function buildSessionLabel(dateStr, categorySlug) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return '';
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = BULAN_PENDEK[monthIdx] || '';
  if (!monthName || !day) return '';

  if (String(categorySlug || '').toLowerCase().includes('minggu')) {
    const weekOfMonth = Math.ceil(day / 7);
    const shortYear = year.slice(-2);
    return `${monthName} ${shortYear} • M${weekOfMonth}`;
  }
  return `${monthName} ${year}`;
}

function formatDateID(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function getCategoryBadgeClass(slug) {
  const s = String(slug || '').toLowerCase();
  if (s.includes('minggu')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s.includes('periodik')) return 'bg-violet-50 text-violet-700 border-violet-200';
  if (s.includes('try') || s.includes('simulasi')) return 'bg-amber-50 text-amber-700 border-amber-200';
  if (s.includes('kejuaraan') || s.includes('lomba')) return 'bg-rose-50 text-rose-700 border-rose-200';
  return 'bg-sky-50 text-sky-700 border-sky-200';
}

export default function TestResultsTab({
  athletes,
  tests,
  testEvents = [],
  testCategories = [],
  testForm,
  setTestForm,
  onAddTest,
  onDeleteTest,
  onBulkImportTests,
  onShowAlert
}) {
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [importing, setImporting] = useState(false);
  const importInputRef = useRef(null);
  const isEditing = Boolean(testForm.id);

  // Sinkronisasi daftar kategori tes (fallback bawaan jika DB masih kosong)
  const categoryOptions = useMemo(() => {
    if (Array.isArray(testCategories) && testCategories.length > 0) {
      return testCategories;
    }
    return [
      { id: 'default-periodik', name: 'Tes Periodik', slug: 'periodik' },
      { id: 'default-mingguan', name: 'Tes Mingguan', slug: 'mingguan' }
    ];
  }, [testCategories]);

  const getCategoryLabel = (slug) => {
    const cleanSlug = String(slug || 'periodik').trim().toLowerCase();
    const found = categoryOptions.find((c) => String(c.slug).toLowerCase() === cleanSlug);
    if (found) return found.name;
    // Fallback rapi kalau kategori lama sudah dihapus dari master
    return cleanSlug.replace(/_/g, ' ');
  };

  const filteredTests = useMemo(() => {
    const list = [...tests].reverse();
    if (filterCategory === 'Semua') return list;
    return list.filter((t) => (t.test_category || 'periodik') === filterCategory);
  }, [tests, filterCategory]);

  const filterLabel =
    filterCategory === 'Semua' ? 'Semua Kategori' : getCategoryLabel(filterCategory);

  const statCat1 = categoryOptions[0];
  const statCat2 = categoryOptions[1];
  const totalCat1 = statCat1
    ? tests.filter((t) => (t.test_category || 'periodik') === statCat1.slug).length
    : 0;
  const totalCat2 = statCat2
    ? tests.filter((t) => (t.test_category || 'periodik') === statCat2.slug).length
    : 0;

  const eventOptions = useMemo(() => {
    if (testEvents.length > 0) return testEvents.map((e) => e.name);
    return [
      '150 FR', '150 MS', '100 Pull FR', '100 Pull MS',
      '100 Kick FR', '100 Kick MS', '100 m FR', '100 m MS'
    ];
  }, [testEvents]);

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const { rows, skipped, error } = parseTestResultsFile(text, athletes);
      if (error) {
        onShowAlert?.('warning', error, 'Import Gagal');
        return;
      }
      if (onBulkImportTests) {
        await onBulkImportTests(rows, skipped);
      }
    } catch (err) {
      onShowAlert?.('error', err.message || 'Gagal membaca file.', 'Import Error');
    } finally {
      setImporting(false);
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handleDateChange = (nextDate) => {
    const autoLabel = buildSessionLabel(nextDate, testForm.test_category || categoryOptions[0]?.slug || 'periodik');
    setTestForm((prev) => ({
      ...prev,
      test_date: nextDate,
      test_type: autoLabel || prev.test_type
    }));
  };

  const handleCategoryChange = (nextCategory) => {
    const autoLabel = buildSessionLabel(testForm.test_date, nextCategory);
    setTestForm((prev) => ({
      ...prev,
      test_category: nextCategory,
      test_type: autoLabel || prev.test_type
    }));
  };

  const handleEditClick = (t) => {
    setTestForm({
      id: t.id,
      athlete_id: t.athlete_id,
      test_category: t.test_category || categoryOptions[0]?.slug || 'periodik',
      test_date: t.test_date || '',
      test_type: t.test_type || '',
      event_name: t.event_name || '',
      time_display: t.time_display || '',
      time_seconds: t.time_seconds ?? ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    const today = new Date().toISOString().split('T')[0];
    const defaultSlug = categoryOptions[0]?.slug || 'periodik';
    setTestForm((prev) => ({
      id: null,
      athlete_id: prev.athlete_id || athletes[0]?.id || '',
      test_category: defaultSlug,
      test_date: today,
      test_type: buildSessionLabel(today, defaultSlug),
      event_name: eventOptions[0] || '150 FR',
      time_display: '',
      time_seconds: ''
    }));
  };

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Timer className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Hasil Time Trial
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                Catat hasil tes waktu, import massal, serta export ke Excel / PDF.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[300px]">
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-sky-100">Total Tes</p>
              <p className="text-2xl font-black text-white mt-0.5">{tests.length}</p>
            </div>
            {statCat1 && (
              <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
                <p className="text-[10px] font-extrabold uppercase text-amber-300 truncate">
                  {statCat1.name.replace(/^tes\s+/i, '')}
                </p>
                <p className="text-2xl font-black text-white mt-0.5">{totalCat1}</p>
              </div>
            )}
            {statCat2 && (
              <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
                <p className="text-[10px] font-extrabold uppercase text-emerald-200 truncate">
                  {statCat2.name.replace(/^tes\s+/i, '')}
                </p>
                <p className="text-2xl font-black text-white mt-0.5">{totalCat2}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ATAS: FORM INPUT / EDIT TIME TRIAL (FULL WIDTH) */}
      <form
        onSubmit={onAddTest}
        className={`bg-white border border-slate-200 border-t-4 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 ${
          isEditing ? 'border-t-amber-500' : 'border-t-sky-600'
        }`}
      >
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                isEditing
                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                  : 'bg-sky-50 text-sky-600 border-sky-200'
              }`}
            >
              {isEditing ? <Pencil className="w-5 h-5" /> : <Timer className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {isEditing ? 'Edit Hasil Tes' : 'Tambah Hasil Tes'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditing ? 'Ubah data lalu klik Update Hasil Tes' : 'Input tanggal & catatan waktu'}
              </p>
            </div>
          </div>

          {isEditing && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Batal
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Pilih Atlet
            </label>
            <select
              value={testForm.athlete_id}
              onChange={(e) => setTestForm((prev) => ({ ...prev, athlete_id: e.target.value }))}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white cursor-pointer"
            >
              {athletes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} {a.classification ? `(${a.classification})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Kategori Tes
            </label>
            <select
              value={testForm.test_category || categoryOptions[0]?.slug || 'periodik'}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white cursor-pointer"
            >
              {categoryOptions.map((cat) => (
                <option key={cat.id || cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tanggal Tes
            </label>
            <input
              type="date"
              required
              value={testForm.test_date || ''}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Label Sesi (Otomatis)
            </label>
            <input
              type="text"
              required
              value={testForm.test_type}
              onChange={(e) => setTestForm((prev) => ({ ...prev, test_type: e.target.value }))}
              placeholder="Des 26 • M4"
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nomor / Gaya
            </label>
            <select
              value={testForm.event_name}
              onChange={(e) => setTestForm((prev) => ({ ...prev, event_name: e.target.value }))}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white cursor-pointer"
            >
              {eventOptions.map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Catatan Waktu (mm:ss.xx)
            </label>
            <input
              type="text"
              required
              value={testForm.time_display}
              onChange={(e) => setTestForm((prev) => ({ ...prev, time_display: e.target.value }))}
              placeholder="01:45.20"
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          {isEditing && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition cursor-pointer"
            >
              Batal
            </button>
          )}
          <button
            type="submit"
            className={`w-full sm:w-auto sm:min-w-[220px] min-h-[48px] flex items-center justify-center gap-2 text-white font-black px-6 py-2.5 rounded-xl text-sm shadow-sm transition cursor-pointer ${
              isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            <Save className="w-4 h-4" />
            {isEditing ? 'Update Hasil Tes' : 'Simpan Hasil Tes'}
          </button>
        </div>
      </form>

      {/* BAWAH: RIWAYAT TIME TRIAL (FULL WIDTH) */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
          {/* BARIS 1: JUDUL & FILTER DINAMIS */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">15 Hasil Time Trial Terbaru</h3>
                <p className="text-xs text-slate-500">Data catatan waktu yang tersimpan</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 min-h-[40px] self-start sm:self-auto">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-xs bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="Semua">Semua Kategori</option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* BARIS 2: TEMPLATE, IMPORT, EXPORT EXCEL, EXPORT PDF */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => downloadTestResultsTemplate(athletes)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Template Excel
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept=".csv,.xls,text/csv,application/vnd.ms-excel"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={importing}
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-3.5 h-3.5" />
              {importing ? 'Mengimport...' : 'Import Data'}
            </button>

            <button
              type="button"
              onClick={() => exportTestResultsToExcel(filteredTests, filterLabel)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-extrabold transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Export Excel
            </button>

            <button
              type="button"
              onClick={() => exportTestResultsToPDF(filteredTests, filterLabel)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>
        </div>

        {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {filteredTests.slice(0, 15).map((t) => (
            <div key={t.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900 truncate">
                  {t.athletes?.name || '-'}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getCategoryBadgeClass(t.test_category)}`}
                  >
                    {getCategoryLabel(t.test_category)}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">
                    {t.event_name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <Calendar className="w-3 h-3" />
                    {t.test_date ? formatDateID(t.test_date) : t.test_type}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono text-sm font-black text-slate-900 mr-1">
                  {t.time_display}
                </span>
                <button
                  type="button"
                  onClick={() => handleEditClick(t)}
                  className="p-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 cursor-pointer"
                  title="Edit Hasil Tes"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteTest(t.id)}
                  className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
                  title="Hapus Hasil Tes"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {filteredTests.length === 0 && (
            <p className="py-10 text-center text-slate-400 text-sm">
              Belum ada data hasil time trial untuk kategori ini.
            </p>
          )}
        </div>

        {/* TAMPILAN TABEL UNTUK DESKTOP */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Atlet</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Sesi / Tanggal</th>
                <th className="py-3.5 px-4">Nomor</th>
                <th className="py-3.5 px-4 text-right">Waktu</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredTests.slice(0, 15).map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-5 font-extrabold text-slate-900">{t.athletes?.name || '-'}</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${getCategoryBadgeClass(t.test_category)}`}
                    >
                      {getCategoryLabel(t.test_category)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-800 leading-tight">{t.test_type}</p>
                    {t.test_date && (
                      <p className="text-[11px] text-slate-400 font-medium mt-0.5">{formatDateID(t.test_date)}</p>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 font-extrabold text-xs">
                      {t.event_name}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900">
                    {t.time_display}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditClick(t)}
                        className="p-2 rounded-lg bg-sky-50 border border-sky-200 hover:bg-sky-100 text-sky-700 transition cursor-pointer"
                        title="Edit Hasil Tes"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTest(t.id)}
                        className="p-2 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
                        title="Hapus Hasil Tes"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTests.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400 text-sm">
                    Belum ada data hasil time trial untuk kategori ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}