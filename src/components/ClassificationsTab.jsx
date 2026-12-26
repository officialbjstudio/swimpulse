import React, { useState, useMemo } from 'react';
import {
  Save, X, Edit2, Trash2, ShieldCheck, Search,
  PlusCircle, Layers
} from 'lucide-react';

function getClassificationBadgeColor(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (clean === 'S11') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (clean === 'S12' || clean === 'S13') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (clean === 'S14') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return 'bg-sky-50 text-sky-700 border-sky-200';
}

export default function ClassificationsTab({
  classifications = [],
  onAddClassification,
  onUpdateClassification,
  onDeleteClassification
}) {
  const [form, setForm] = useState({ id: null, code: '', description: '' });
  const [searchQuery, setSearchQuery] = useState('');

  const isEditing = Boolean(form.id);

  const filteredClassifications = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return classifications
      .filter((c) => {
        return (
          c.code.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        String(a.code).localeCompare(String(b.code), undefined, {
          numeric: true,
          sensitivity: 'base'
        })
      );
  }, [classifications, searchQuery]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    const description = form.description.trim();
    if (!code || !description) return;

    if (isEditing) {
      await onUpdateClassification(form.id, { code, description });
    } else {
      await onAddClassification({ code, description });
    }
    setForm({ id: null, code: '', description: '' });
  };

  const handleEditClick = (item) => {
    setForm({
      id: item.id,
      code: item.code,
      description: item.description
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setForm({ id: null, code: '', description: '' });
  };

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <ShieldCheck className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Kelola Klasifikasi Atlet
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                Tambah, ubah, atau hapus kode klasifikasi dan keterangannya.
              </p>
            </div>
          </div>

          <div className="bg-sky-700 border border-sky-500 rounded-2xl px-6 py-3 text-center lg:min-w-[140px]">
            <p className="text-[10px] font-extrabold uppercase text-sky-100">Total Kelas</p>
            <p className="text-2xl font-black text-white mt-0.5">{classifications.length}</p>
          </div>
        </div>
      </div>

      {/* FORM TAMBAH / EDIT KLASIFIKASI (ATAS — FULL WIDTH) */}
      <form
        onSubmit={handleSubmit}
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
              {isEditing ? <Edit2 className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {isEditing ? 'Edit Klasifikasi' : 'Tambah Klasifikasi Baru'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEditing
                  ? 'Perbarui kode atau keterangan klasifikasi terpilih'
                  : 'Masukkan kode kelas (misal: S14) beserta keterangannya'}
              </p>
            </div>
          </div>

          {isEditing && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold transition cursor-pointer"
            >
              <X className="w-4 h-4" />
              Batal
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
          <div className="sm:col-span-3">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Kode Kelas
            </label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-black uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
              placeholder="Contoh: S14"
            />
          </div>

          <div className="sm:col-span-7">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Keterangan
            </label>
            <input
              type="text"
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
              placeholder="Contoh: Tuna Grahita"
            />
          </div>

          <div className="sm:col-span-2">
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
      </form>

      {/* DAFTAR KLASIFIKASI (BAWAH — FULL WIDTH) */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Daftar Klasifikasi</h3>
              <p className="text-xs text-slate-500">
                <span className="font-bold text-slate-800">{filteredClassifications.length}</span> dari {classifications.length} kelas
              </p>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari kode atau keterangan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-60 min-h-[40px] pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
            />
          </div>
        </div>

        {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {filteredClassifications.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${getClassificationBadgeColor(item.code)}`}
                >
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  {item.code}
                </span>
                <p className="text-sm font-bold text-slate-900 mt-1.5 truncate">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleEditClick(item)}
                  className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 cursor-pointer"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteClassification(item.id)}
                  className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
          {filteredClassifications.length === 0 && (
            <p className="py-10 text-center text-slate-400 text-sm">
              Tidak ada klasifikasi yang sesuai pencarian.
            </p>
          )}
        </div>

        {/* TAMPILAN TABEL UNTUK DESKTOP */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Kode</th>
                <th className="py-3.5 px-4">Keterangan</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredClassifications.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${getClassificationBadgeColor(item.code)}`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      {item.code}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {item.description}
                  </td>
                  <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => handleEditClick(item)}
                      className="p-2 rounded-lg bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 transition cursor-pointer"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteClassification(item.id)}
                      className="p-2 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredClassifications.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-10 text-center text-slate-400 text-sm">
                    Tidak ada klasifikasi yang sesuai pencarian.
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