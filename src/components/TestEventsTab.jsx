import React, { useState, useMemo } from 'react';
import { Layers, Plus, Pencil, Trash2, Check, X } from 'lucide-react';

function getCategoryBadgeClass(slug) {
  const s = String(slug || '').toLowerCase();
  if (s.includes('minggu')) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (s.includes('periodik')) return 'bg-violet-50 text-violet-700 border-violet-200';
  if (s.includes('bulan')) return 'bg-sky-50 text-sky-700 border-sky-200';
  if (s.includes('try') || s.includes('simulasi')) return 'bg-amber-50 text-amber-700 border-amber-200';
  if (s.includes('kejuaraan') || s.includes('lomba')) return 'bg-rose-50 text-rose-700 border-rose-200';
  return 'bg-slate-50 text-slate-700 border-slate-200';
}

// Helper: pecah string "periodik,mingguan" menjadi array ['periodik', 'mingguan']
function parseCategories(catStr) {
  if (!catStr) return [];
  if (Array.isArray(catStr)) return catStr;
  return String(catStr)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function TestEventsTab({
  testEvents = [],
  testCategories = [],
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent
}) {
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
    const cleanSlug = String(slug || '').trim().toLowerCase();
    const found = categoryOptions.find((c) => String(c.slug).toLowerCase() === cleanSlug);
    if (found) return found.name;
    return cleanSlug ? cleanSlug.replace(/_/g, ' ') : '-';
  };

  const defaultSlug = categoryOptions[0]?.slug || 'periodik';

  const [name, setName] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([defaultSlug]);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategories, setEditCategories] = useState([]);

  const toggleCategory = (slug, list, setter) => {
    if (list.includes(slug)) {
      setter(list.filter((s) => s !== slug));
    } else {
      setter([...list, slug]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const finalCats = selectedCategories.length > 0 ? selectedCategories : [defaultSlug];
    await onAddEvent({
      name: name.trim(),
      category: finalCats.join(',')
    });
    setName('');
    setSelectedCategories([defaultSlug]);
  };

  const startEdit = (ev) => {
    setEditingId(ev.id);
    setEditName(ev.name);
    setEditCategories(parseCategories(ev.category));
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    const finalCats = editCategories.length > 0 ? editCategories : [defaultSlug];
    await onUpdateEvent(id, {
      name: editName.trim(),
      category: finalCats.join(',')
    });
    setEditingId(null);
  };

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Layers className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white">
              Kelola Nomor Tes
            </h2>
            <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
              Satu nomor tes bisa dicentang ke beberapa kategori sekaligus (Periodik, Mingguan, Bulanan, dll).
            </p>
          </div>
        </div>
      </div>

      {/* FORM TAMBAH NOMOR TES (DENGAN CHECKLIST MULTI-KATEGORI) */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="Nama nomor (misal: 100 Kick FR, 200 FR, 100 Back)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 min-h-[46px] px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
          />
          <button
            type="submit"
            disabled={selectedCategories.length === 0}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-sm font-black rounded-xl cursor-pointer transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Tambah Nomor
          </button>
        </div>

        {/* CHECKLIST KATEGORI */}
        <div>
          <p className="text-xs font-bold text-slate-600 mb-2">
            Pilih Kategori Tes (bisa centang lebih dari satu):
          </p>
          <div className="flex flex-wrap gap-2">
            {categoryOptions.map((cat) => {
              const checked = selectedCategories.includes(cat.slug);
              return (
                <label
                  key={cat.id || cat.slug}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer select-none transition ${
                    checked
                      ? 'bg-sky-50 border-sky-500 text-sky-700 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.slug, selectedCategories, setSelectedCategories)}
                    className="w-4 h-4 accent-sky-600 rounded cursor-pointer"
                  />
                  {cat.name}
                </label>
              );
            })}
          </div>
          {selectedCategories.length === 0 && (
            <p className="text-[11px] font-semibold text-rose-500 mt-1.5">
              Pilih minimal 1 kategori.
            </p>
          )}
        </div>
      </form>

      {/* DAFTAR NOMOR TES */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {testEvents.map((ev) => {
            const evCats = parseCategories(ev.category);
            return (
              <div key={ev.id} className="p-4">
                {editingId === ev.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-1.5 text-sm border border-sky-400 rounded-xl focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {categoryOptions.map((cat) => {
                        const checked = editCategories.includes(cat.slug);
                        return (
                          <label
                            key={cat.id || cat.slug}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                              checked
                                ? 'bg-sky-50 border-sky-500 text-sky-700'
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCategory(cat.slug, editCategories, setEditCategories)}
                              className="w-3.5 h-3.5 accent-sky-600"
                            />
                            {cat.name}
                          </label>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(ev.id)}
                        className="p-2.5 rounded-xl bg-sky-600 text-white cursor-pointer"
                        title="Simpan"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-2.5 rounded-xl bg-slate-200 text-slate-700 cursor-pointer"
                        title="Batal"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 truncate">{ev.name}</p>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {evCats.map((slug) => (
                          <span
                            key={slug}
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryBadgeClass(slug)}`}
                          >
                            {getCategoryLabel(slug)}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(ev)}
                        className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 cursor-pointer"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEvent(ev.id)}
                        className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {testEvents.length === 0 && (
            <p className="py-8 text-center text-slate-400 text-sm">
              Belum ada daftar nomor tes.
            </p>
          )}
        </div>

        {/* TAMPILAN TABEL UNTUK DESKTOP */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Nama Nomor / Event</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {testEvents.map((ev) => {
                const evCats = parseCategories(ev.category);
                return (
                  <tr key={ev.id} className="hover:bg-slate-50 transition-colors">
                    {editingId === ev.id ? (
                      <>
                        <td className="py-3 px-5 align-top">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full px-3 py-1.5 text-sm border border-sky-400 rounded-xl focus:outline-none"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {categoryOptions.map((cat) => {
                              const checked = editCategories.includes(cat.slug);
                              return (
                                <label
                                  key={cat.id || cat.slug}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                                    checked
                                      ? 'bg-sky-50 border-sky-500 text-sky-700'
                                      : 'bg-slate-50 border-slate-200 text-slate-600'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleCategory(cat.slug, editCategories, setEditCategories)}
                                    className="w-3.5 h-3.5 accent-sky-600"
                                  />
                                  {cat.name}
                                </label>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-5 text-right space-x-1.5 align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => saveEdit(ev.id)}
                            className="inline-flex p-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                            title="Simpan"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="inline-flex p-2 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                            title="Batal"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3.5 px-5 font-extrabold text-slate-900">{ev.name}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1.5">
                            {evCats.map((slug) => (
                              <span
                                key={slug}
                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getCategoryBadgeClass(slug)}`}
                              >
                                {getCategoryLabel(slug)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => startEdit(ev)}
                            className="inline-flex p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteEvent(ev.id)}
                            className="inline-flex p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
              {testEvents.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-400">
                    Belum ada daftar nomor tes.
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