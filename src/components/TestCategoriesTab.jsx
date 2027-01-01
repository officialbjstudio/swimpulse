import React, { useState } from 'react';
import { Tags, Plus, Pencil, Trash2, Save, X } from 'lucide-react';

function makeSlug(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/^tes\s+/i, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export default function TestCategoriesTab({
  testCategories = [],
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory
}) {
  const [form, setForm] = useState({ id: null, name: '', slug: '' });
  const isEditing = Boolean(form.id);

  const handleNameChange = (val) => {
    setForm((prev) => ({
      ...prev,
      name: val,
      slug: isEditing ? prev.slug : makeSlug(val)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanSlug = (form.slug || makeSlug(cleanName)).trim();
    if (!cleanName || !cleanSlug) return;

    if (isEditing) {
      await onUpdateCategory(form.id, { name: cleanName, slug: cleanSlug });
    } else {
      await onAddCategory({ name: cleanName, slug: cleanSlug });
    }
    setForm({ id: null, name: '', slug: '' });
  };

  const handleEdit = (item) => {
    setForm({ id: item.id, name: item.name, slug: item.slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setForm({ id: null, name: '', slug: '' });
  };

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Tags className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <Tags className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">Kategori Tes</h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                Kelola pilihan kategori time trial (Periodik, Mingguan, Try Out, Kejuaraan, dll).
              </p>
            </div>
          </div>

          <div className="bg-sky-700 border border-sky-500 rounded-2xl px-5 py-3 text-center self-start sm:self-auto">
            <p className="text-[10px] font-extrabold uppercase text-sky-100">Total Kategori</p>
            <p className="text-2xl font-black text-white mt-0.5">{testCategories.length}</p>
          </div>
        </div>
      </div>

      {/* FORM TAMBAH / EDIT */}
      <form
        onSubmit={handleSubmit}
        className={`bg-white border border-slate-200 border-t-4 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 ${
          isEditing ? 'border-t-amber-500' : 'border-t-sky-600'
        }`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
              isEditing ? 'bg-amber-50 text-amber-600 border-amber-200' : 'bg-sky-50 text-sky-600 border-sky-200'
            }`}>
              {isEditing ? <Pencil className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                {isEditing ? 'Edit Kategori Tes' : 'Tambah Kategori Baru'}
              </h3>
              <p className="text-xs text-slate-500">Kode slug dibuat otomatis dari nama kategori</p>
            </div>
          </div>
          {isEditing && (
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Batal
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Kategori</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Contoh: Tes Bulanan / Try Out"
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Kode (Slug)</label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
              placeholder="bulanan / try_out"
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              className={`w-full min-h-[46px] flex items-center justify-center gap-2 text-white font-black px-4 py-2.5 rounded-xl text-sm shadow-sm transition cursor-pointer ${
                isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-sky-600 hover:bg-sky-700'
              }`}
            >
              <Save className="w-4 h-4" />
              {isEditing ? 'Update' : 'Simpan'}
            </button>
          </div>
        </div>
      </form>

      {/* DAFTAR KATEGORI */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {testCategories.map((cat) => (
            <div key={cat.id} className="p-4 px-5 flex items-center justify-between gap-3 hover:bg-slate-50 transition">
              <div>
                <p className="text-sm font-extrabold text-slate-900">{cat.name}</p>
                <p className="text-xs font-mono text-slate-500 mt-0.5">kode: {cat.slug}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(cat)}
                  className="p-2 rounded-lg bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 transition cursor-pointer"
                  title="Edit"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat.id)}
                  className="p-2 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 transition cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {testCategories.length === 0 && (
            <p className="py-10 text-center text-slate-400 text-sm">
              Belum ada kategori tes. Silakan tambahkan di form atas.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}