import React, { useMemo } from 'react';
import { Activity, Trash2, Save, Waves, Pencil, X } from 'lucide-react';

const BULAN_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

function getMonthNameFromDate(dateStr) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return '';
  const monthIdx = Number(parts[1]) - 1;
  return BULAN_INDO[monthIdx] || '';
}

function formatDateID(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export default function TrainingLogsTab({
  athletes,
  months,
  logs,
  logForm,
  setLogForm,
  onAddLog,
  onDeleteLog
}) {
  const isEditing = Boolean(logForm.id);

  const totalMeters = useMemo(
    () => logs.reduce((s, l) => s + (Number(l.distance_meters) || 0), 0),
    [logs]
  );

  const handleDateChange = (nextDate) => {
    const autoMonth = getMonthNameFromDate(nextDate);
    setLogForm({
      ...logForm,
      log_date: nextDate,
      month_name: autoMonth || logForm.month_name
    });
  };

  const handleEditClick = (l) => {
    setLogForm({
      id: l.id,
      athlete_id: l.athlete_id,
      log_date: l.log_date || '',
      month_name: l.month_name || getMonthNameFromDate(l.log_date) || 'September',
      distance_meters: l.distance_meters ?? '',
      notes: l.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    const today = new Date().toISOString().split('T')[0];
    setLogForm((prev) => ({
      id: null,
      athlete_id: prev.athlete_id || athletes[0]?.id || '',
      log_date: today,
      month_name: getMonthNameFromDate(today) || 'September',
      distance_meters: '',
      notes: ''
    }));
  };

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Waves className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Volume Latihan Harian
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                Catat jarak renang harian dan pantau akumulasi latihan atlet.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:min-w-[260px]">
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-sky-100">Total Log</p>
              <p className="text-2xl font-black text-white mt-0.5">{logs.length}</p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-amber-300">Akumulasi</p>
              <p className="text-xl font-black text-white mt-0.5">
                {(totalMeters / 1000).toFixed(1)} km
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ATAS: FORM INPUT / EDIT LOG LATIHAN (FULL WIDTH) */}
      <form
        onSubmit={onAddLog}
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
              {isEditing ? <Pencil className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {isEditing ? 'Edit Log Latihan' : 'Tambah Log Latihan'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditing ? 'Ubah data lalu klik Update Log Latihan' : 'Input jarak renang atlet'}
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Pilih Atlet
            </label>
            <select
              value={logForm.athlete_id}
              onChange={(e) => setLogForm({ ...logForm, athlete_id: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white cursor-pointer"
            >
              {athletes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.classification})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tanggal
            </label>
            <input
              type="date"
              required
              value={logForm.log_date}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Bulan (Otomatis)
            </label>
            <select
              value={logForm.month_name}
              onChange={(e) => setLogForm({ ...logForm, month_name: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white cursor-pointer"
            >
              {BULAN_INDO.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Jarak (meter)
            </label>
            <input
              type="number"
              required
              min="0"
              step="50"
              value={logForm.distance_meters}
              onChange={(e) => setLogForm({ ...logForm, distance_meters: e.target.value })}
              placeholder="Contoh: 5000"
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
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
            {isEditing ? 'Update Log Latihan' : 'Simpan Log Latihan'}
          </button>
        </div>
      </form>

      {/* BAWAH: RIWAYAT LOG LATIHAN (FULL WIDTH) */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
            <Waves className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900">15 Log Latihan Terbaru</h3>
            <p className="text-xs text-slate-500">Data volume latihan yang tersimpan</p>
          </div>
        </div>

        {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {logs.slice(0, 15).map((l) => (
            <div key={l.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900 truncate">
                  {l.athletes?.name || '-'}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[11px] font-mono font-bold text-slate-500">
                    {formatDateID(l.log_date)}
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">
                    {l.month_name}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-xs mr-1">
                  {Number(l.distance_meters).toLocaleString('id-ID')} m
                </span>
                <button
                  type="button"
                  onClick={() => handleEditClick(l)}
                  className="p-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-700 cursor-pointer"
                  title="Edit Log"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteLog(l.id)}
                  className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
                  title="Hapus Log"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {logs.length === 0 && (
            <p className="py-10 text-center text-slate-400 text-sm">
              Belum ada data log latihan.
            </p>
          )}
        </div>

        {/* TAMPILAN TABEL UNTUK DESKTOP */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Tanggal</th>
                <th className="py-3.5 px-4">Atlet</th>
                <th className="py-3.5 px-4">Bulan</th>
                <th className="py-3.5 px-4 text-right">Jarak</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {logs.slice(0, 15).map((l) => (
                <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-5 font-mono text-xs font-bold text-slate-500 whitespace-nowrap">
                    {formatDateID(l.log_date)}
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-slate-900">
                    {l.athletes?.name || '-'}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-xs font-bold">
                      {l.month_name}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-xs">
                      {Number(l.distance_meters).toLocaleString('id-ID')} m
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditClick(l)}
                        className="p-2 rounded-lg bg-sky-50 border border-sky-200 hover:bg-sky-100 text-sky-700 transition cursor-pointer"
                        title="Edit Log"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLog(l.id)}
                        className="p-2 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
                        title="Hapus Log"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 text-sm">
                    Belum ada data log latihan.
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