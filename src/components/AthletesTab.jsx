import React, { useState, useMemo, useRef } from 'react';
import {
  Save, X, Edit2, Trash2, Users, Search, Filter,
  UserPlus, ShieldCheck, Award, Camera, Upload, Download
} from 'lucide-react';
import {
  downloadAthleteTemplate,
  parseAthleteCSV
} from '../utils/athleteTemplate';

function getClassificationBadgeColor(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (clean === 'S11') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (clean === 'S12' || clean === 'S13') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (clean === 'S14') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return 'bg-sky-50 text-sky-700 border-sky-200';
}

function formatUpperName(name) {
  return String(name || '').trim().toUpperCase();
}

export default function AthletesTab({
  athletes,
  classifications = [],
  athleteForm,
  setAthleteForm,
  onSaveAthlete,
  onDeleteAthlete,
  onDeleteAllAthletes,
  onBulkImportAthletes,
  onShowAlert
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('Semua');
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);
  const importInputRef = useRef(null);

  const sortedClassifications = useMemo(() => {
    return [...classifications].sort((a, b) =>
      String(a.code).localeCompare(String(b.code), undefined, {
        numeric: true,
        sensitivity: 'base'
      })
    );
  }, [classifications]);

  const getClassificationDesc = (code) => {
    if (!code) return '';
    const clean = String(code).trim().toUpperCase();
    const found = sortedClassifications.find(
      (item) => String(item.code).trim().toUpperCase() === clean
    );
    return found ? found.description : '';
  };

  const classes = useMemo(() => {
    const unique = [...new Set(athletes.map((a) => a.classification).filter(Boolean))].sort(
      (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
    );
    return ['Semua', ...unique];
  }, [athletes]);

  const filteredAthletes = useMemo(() => {
    return athletes.filter((a) => {
      const matchName = String(a.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchClass = filterClass === 'Semua' || a.classification === filterClass;
      return matchName && matchClass;
    });
  }, [athletes, searchQuery, filterClass]);

  const totalPa = athletes.filter((a) => a.gender === 'Pa').length;
  const totalPi = athletes.filter((a) => a.gender === 'Pi').length;
  const isEditing = Boolean(athleteForm.id);
  const selectedClassDesc = getClassificationDesc(athleteForm.classification);

  const previewUrl = athleteForm.photo_preview || athleteForm.photo_url || '';

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const { rows, error } = parseAthleteCSV(text);

      if (error) {
        onShowAlert?.('warning', error, 'Import Gagal');
        return;
      }

      // Paksa semua nama atlet jadi HURUF BESAR saat import
      const normalizedRows = rows.map((r) => ({
        ...r,
        name: formatUpperName(r.name)
      }));

      if (onBulkImportAthletes) {
        await onBulkImportAthletes(normalizedRows);
      } else {
        onShowAlert?.('info', `Berhasil membaca ${normalizedRows.length} atlet dari file, namun handler simpan massal belum dihubungkan.`, 'Siap Import');
      }
    } catch (err) {
      onShowAlert?.('error', err.message || 'Gagal membaca file.', 'Import Error');
    } finally {
      setImporting(false);
      if (importInputRef.current) importInputRef.current.value = '';
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const localPreview = URL.createObjectURL(file);
    setAthleteForm((prev) => ({
      ...prev,
      photo_file: file,
      photo_preview: localPreview
    }));
  };

  const handleRemovePhoto = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    setAthleteForm((prev) => ({
      ...prev,
      photo_file: null,
      photo_preview: '',
      photo_url: ''
    }));
  };

  const handleCancelEdit = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    setAthleteForm({
      id: null,
      name: '',
      gender: 'Pa',
      classification: sortedClassifications[0]?.code || 'S14',
      photo_url: '',
      photo_file: null,
      photo_preview: ''
    });
  };

  const handleEditClick = (a) => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    setAthleteForm({
      id: a.id,
      name: formatUpperName(a.name),
      gender: a.gender || '',
      classification: a.classification || '',
      photo_url: a.photo_url || '',
      photo_file: null,
      photo_preview: ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID — BERSIH (JUDUL + STATISTIK) */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Users className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Kelola Data Atlet
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                Tambah manual, import massal via Excel/CSV, ubah klasifikasi, atau hapus data atlet.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[300px]">
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-sky-100">Total</p>
              <p className="text-2xl font-black text-white mt-0.5">{athletes.length}</p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-amber-300">Putra</p>
              <p className="text-2xl font-black text-white mt-0.5">{totalPa}</p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-pink-200">Putri</p>
              <p className="text-2xl font-black text-white mt-0.5">{totalPi}</p>
            </div>
          </div>
        </div>
      </div>

      {/* FORM TAMBAH / EDIT ATLET (ATAS — FULL WIDTH) */}
      <form
        onSubmit={onSaveAthlete}
        className={`relative overflow-hidden bg-white border border-slate-200 border-t-4 ${
          isEditing ? 'border-t-amber-500' : 'border-t-sky-600'
        } rounded-3xl p-5 sm:p-6 shadow-sm space-y-4`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                isEditing
                  ? 'bg-amber-50 text-amber-600 border-amber-200'
                  : 'bg-sky-50 text-sky-600 border-sky-200'
              }`}
            >
              {isEditing ? <Edit2 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {isEditing ? 'Edit Data Atlet' : 'Tambah Atlet Baru'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditing ? 'Perbarui profil & foto atlet terpilih' : 'Isi data lengkap dan foto atlet baru'}
              </p>
            </div>
          </div>
          {isEditing && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold transition cursor-pointer"
              title="Batal Edit"
            >
              <X className="w-4 h-4" />
              Batal
            </button>
          )}
        </div>

        <div className="flex flex-col md:flex-row gap-4 md:items-end">
          {/* PICKER & PREVIEW FOTO */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-16 h-16 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 hover:border-sky-500 flex flex-col items-center justify-center overflow-hidden transition cursor-pointer"
                title="Pilih Foto Atlet"
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <Camera className="w-5 h-5 text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-500 mt-0.5">Foto</span>
                  </>
                )}
              </button>
              {previewUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-sm hover:bg-rose-700 cursor-pointer"
                  title="Hapus Foto"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </div>
            <div className="md:hidden">
              <p className="text-xs font-bold text-slate-700">Foto Atlet (Opsional)</p>
              <p className="text-[11px] text-slate-500">Tap kotak untuk pilih foto</p>
            </div>
          </div>

          {/* INPUT DATA UTAMA */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
            <div className="sm:col-span-2 lg:col-span-5">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Lengkap (Otomatis HURUF BESAR)
              </label>
              <input
                type="text"
                required
                value={athleteForm.name}
                onChange={(e) => setAthleteForm({ ...athleteForm, name: e.target.value.toUpperCase() })}
                className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
                placeholder="CONTOH: BUDI SANTOSO"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Gender
              </label>
              <select
                value={athleteForm.gender || ''}
                onChange={(e) => setAthleteForm({ ...athleteForm, gender: e.target.value })}
                className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition cursor-pointer"
              >
                <option value="">- Pilih -</option>
                <option value="Pa">Putra (Pa)</option>
                <option value="Pi">Putri (Pi)</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Klasifikasi
              </label>
              <select
                value={athleteForm.classification || ''}
                onChange={(e) => setAthleteForm({ ...athleteForm, classification: e.target.value })}
                className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition cursor-pointer"
              >
                <option value="">- Pilih Kelas -</option>
                {sortedClassifications.map((opt) => (
                  <option key={opt.id || opt.code} value={opt.code}>
                    {opt.code} - {opt.description}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <button
                type="submit"
                className={`w-full min-h-[46px] flex items-center justify-center gap-2 text-white font-black px-4 py-2.5 rounded-xl text-sm shadow-sm transition cursor-pointer ${
                  isEditing
                    ? 'bg-amber-500 hover:bg-amber-600'
                    : 'bg-sky-600 hover:bg-sky-700'
                }`}
              >
                <Save className="w-4 h-4" />
                {isEditing ? 'Update' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>

        {/* KETERANGAN KLASIFIKASI TERPILIH */}
        {selectedClassDesc && (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
            <ShieldCheck className="w-4 h-4 text-sky-600 shrink-0" />
            <span>
              Klasifikasi terpilih: <strong className="text-slate-900">{athleteForm.classification}</strong> — {selectedClassDesc}
            </span>
          </div>
        )}
      </form>

      {/* DAFTAR ATLET (BAWAH — FULL WIDTH) */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3.5">
          {/* BARIS 1: JUDUL & TOMBOL AKSI MASSAL (TEMPLATE, IMPORT, HAPUS SEMUA) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Daftar Atlet</h3>
                <p className="text-xs text-slate-500">
                  <span className="font-bold text-slate-800">{filteredAthletes.length}</span> dari {athletes.length} atlet
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => downloadAthleteTemplate()}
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
                {importing ? 'Mengimport...' : 'Import Atlet'}
              </button>

              {athletes.length > 0 && onDeleteAllAthletes && (
                <button
                  type="button"
                  onClick={onDeleteAllAthletes}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-extrabold transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Semua
                </button>
              )}
            </div>
          </div>

          {/* BARIS 2: PENCARIAN & FILTER KELAS */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama atlet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
              />
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 min-h-[40px] sm:min-w-[200px]">
              <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="w-full text-sm bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
              >
                {classes.map((c) => {
                  const desc = getClassificationDesc(c);
                  return (
                    <option key={c} value={c}>
                      {c === 'Semua' ? 'Semua Kelas' : desc ? `${c} (${desc})` : c}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {filteredAthletes.map((a) => {
            const desc = getClassificationDesc(a.classification);
            const upperName = formatUpperName(a.name);
            return (
              <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {a.photo_url ? (
                    <img
                      src={a.photo_url}
                      alt={upperName}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-11 h-11 rounded-xl text-white text-sm font-black flex items-center justify-center shrink-0 ${
                        a.gender === 'Pi' ? 'bg-pink-500' : 'bg-sky-600'
                      }`}
                    >
                      {upperName.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900 truncate">{upperName}</p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          a.gender === 'Pa'
                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                            : a.gender === 'Pi'
                            ? 'bg-pink-50 text-pink-700 border-pink-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {a.gender === 'Pa' ? 'Putra' : a.gender === 'Pi' ? 'Putri' : '-'}
                      </span>
                      {a.classification && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getClassificationBadgeColor(a.classification)}`}
                        >
                          <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                          {a.classification}{desc ? ` • ${desc}` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleEditClick(a)}
                    className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 cursor-pointer"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteAthlete(a.id)}
                    className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
          {filteredAthletes.length === 0 && (
            <p className="py-10 text-center text-slate-400 text-sm">
              Tidak ada atlet yang sesuai pencarian.
            </p>
          )}
        </div>

        {/* TAMPILAN TABEL UNTUK DESKTOP */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Nama Atlet</th>
                <th className="py-3.5 px-4">Gender</th>
                <th className="py-3.5 px-4">Klasifikasi</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredAthletes.map((a) => {
                const desc = getClassificationDesc(a.classification);
                const upperName = formatUpperName(a.name);
                return (
                  <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        {a.photo_url ? (
                          <img
                            src={a.photo_url}
                            alt={upperName}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div
                            className={`w-10 h-10 rounded-xl text-white text-xs font-black flex items-center justify-center shrink-0 ${
                              a.gender === 'Pi' ? 'bg-pink-500' : 'bg-sky-600'
                            }`}
                          >
                            {upperName.charAt(0)}
                          </div>
                        )}
                        <span className="font-bold text-slate-900">{upperName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                          a.gender === 'Pa'
                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                            : a.gender === 'Pi'
                            ? 'bg-pink-50 text-pink-700 border-pink-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {a.gender === 'Pa' ? 'Putra' : a.gender === 'Pi' ? 'Putri' : '-'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {a.classification ? (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border ${getClassificationBadgeColor(a.classification)}`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{a.classification}</span>
                          {desc && <span className="font-semibold opacity-80">• {desc}</span>}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => handleEditClick(a)}
                        className="p-2 rounded-lg bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 transition cursor-pointer"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteAthlete(a.id)}
                        className="p-2 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredAthletes.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-400 text-sm">
                    Tidak ada atlet yang sesuai pencarian.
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