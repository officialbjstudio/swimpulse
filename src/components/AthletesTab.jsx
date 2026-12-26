import React, { useState, useMemo } from 'react';
import {
  Save, X, Edit2, Trash2, Users, Search, Filter,
  UserPlus, ShieldCheck, Award
} from 'lucide-react';

export default function AthletesTab({
  athletes,
  athleteForm,
  setAthleteForm,
  onSaveAthlete,
  onDeleteAthlete
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('Semua');

  const classes = useMemo(() => {
    return ['Semua', ...new Set(athletes.map((a) => a.classification).filter(Boolean))];
  }, [athletes]);

  const filteredAthletes = useMemo(() => {
    return athletes.filter((a) => {
      const matchName = a.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchClass = filterClass === 'Semua' || a.classification === filterClass;
      return matchName && matchClass;
    });
  }, [athletes, searchQuery, filterClass]);

  const totalPa = athletes.filter((a) => a.gender === 'Pa').length;
  const totalPi = athletes.filter((a) => a.gender === 'Pi').length;
  const isEditing = Boolean(athleteForm.id);

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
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
                Tambah, ubah klasifikasi, atau hapus data atlet renang.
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* FORM TAMBAH / EDIT ATLET */}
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
                  {isEditing ? 'Perbarui profil atlet terpilih' : 'Isi data lengkap atlet baru'}
                </p>
              </div>
            </div>
            {isEditing && (
              <button
                type="button"
                onClick={() => setAthleteForm({ id: null, name: '', gender: 'Pa', classification: 'S14' })}
                className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                title="Batal Edit"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={athleteForm.name}
              onChange={(e) => setAthleteForm({ ...athleteForm, name: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
              placeholder="Contoh: Budi Santoso"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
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
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Klasifikasi
              </label>
              <input
                type="text"
                value={athleteForm.classification || ''}
                onChange={(e) => setAthleteForm({ ...athleteForm, classification: e.target.value })}
                className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
                placeholder="S14"
              />
            </div>
          </div>

          <button
            type="submit"
            className={`w-full min-h-[48px] flex items-center justify-center gap-2 text-white font-black py-2.5 rounded-xl text-sm shadow-sm transition cursor-pointer ${
              isEditing
                ? 'bg-amber-500 hover:bg-amber-600'
                : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            <Save className="w-4 h-4" />
            {isEditing ? 'Simpan Perubahan' : 'Tambah Atlet'}
          </button>
        </form>

        {/* DAFTAR ATLET */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari nama atlet..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full sm:w-44 min-h-[40px] pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
                />
              </div>
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 min-h-[40px]">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="w-full text-sm bg-transparent font-bold text-slate-700 focus:outline-none cursor-pointer"
                >
                  {classes.map((c) => (
                    <option key={c} value={c}>{c === 'Semua' ? 'Semua Kelas' : c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
          <div className="divide-y divide-slate-100 lg:hidden">
            {filteredAthletes.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl text-white text-sm font-black flex items-center justify-center shrink-0 ${
                      a.gender === 'Pi' ? 'bg-pink-500' : 'bg-sky-600'
                    }`}
                  >
                    {a.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-slate-900 truncate">{a.name}</p>
                    <div className="flex items-center gap-1.5 mt-1">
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
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          {a.classification}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() =>
                      setAthleteForm({
                        id: a.id,
                        name: a.name,
                        gender: a.gender || '',
                        classification: a.classification || ''
                      })
                    }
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
            ))}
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
                  <th className="py-3.5 px-4">Kelas</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAthletes.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl text-white text-xs font-black flex items-center justify-center shrink-0 ${
                            a.gender === 'Pi' ? 'bg-pink-500' : 'bg-sky-600'
                          }`}
                        >
                          {a.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-900">{a.name}</span>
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
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
                          <ShieldCheck className="w-3 h-3" />
                          {a.classification}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() =>
                          setAthleteForm({
                            id: a.id,
                            name: a.name,
                            gender: a.gender || '',
                            classification: a.classification || ''
                          })
                        }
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
                ))}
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
    </div>
  );
}