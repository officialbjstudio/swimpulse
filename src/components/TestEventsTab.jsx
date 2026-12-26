import React, { useState } from 'react';
import { Layers, Plus, Pencil, Trash2, Check, X } from 'lucide-react';

export default function TestEventsTab({
  testEvents = [],
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('periodik');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('periodik');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onAddEvent({ name: name.trim(), category });
    setName('');
  };

  const startEdit = (ev) => {
    setEditingId(ev.id);
    setEditName(ev.name);
    setEditCategory(ev.category);
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) return;
    await onUpdateEvent(id, { name: editName.trim(), category: editCategory });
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
              Tambah, edit, atau hapus daftar nomor tes Periodik &amp; Mingguan.
            </p>
          </div>
        </div>
      </div>

      {/* FORM TAMBAH NOMOR TES */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          placeholder="Nama nomor (misal: 200 FR, 50 Kick, 100 Back)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 min-h-[46px] px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="min-h-[46px] px-4 py-2.5 text-sm font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer focus:outline-none focus:border-sky-600"
        >
          <option value="periodik">Tes Periodik</option>
          <option value="mingguan">Tes Mingguan</option>
        </select>
        <button
          type="submit"
          className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-black rounded-xl cursor-pointer transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Nomor
        </button>
      </form>

      {/* DAFTAR NOMOR TES */}
      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
        <div className="divide-y divide-slate-100 lg:hidden">
          {testEvents.map((ev) => (
            <div key={ev.id} className="p-4">
              {editingId === ev.id ? (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-1.5 text-sm border border-sky-400 rounded-xl focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="flex-1 min-h-[42px] px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50"
                    >
                      <option value="periodik">Tes Periodik</option>
                      <option value="mingguan">Tes Mingguan</option>
                    </select>
                    <button
                      onClick={() => saveEdit(ev.id)}
                      className="p-2.5 rounded-xl bg-sky-600 text-white cursor-pointer shrink-0"
                      title="Simpan"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-2.5 rounded-xl bg-slate-200 text-slate-700 cursor-pointer shrink-0"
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
                    <span
                      className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        ev.category === 'periodik'
                          ? 'bg-violet-50 text-violet-700 border-violet-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {ev.category === 'periodik' ? 'Tes Periodik' : 'Tes Mingguan'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => startEdit(ev)}
                      className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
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
          ))}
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
              {testEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-slate-50 transition-colors">
                  {editingId === ev.id ? (
                    <>
                      <td className="py-3 px-5">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-1.5 text-sm border border-sky-400 rounded-xl focus:outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50"
                        >
                          <option value="periodik">Tes Periodik</option>
                          <option value="mingguan">Tes Mingguan</option>
                        </select>
                      </td>
                      <td className="py-3 px-5 text-right space-x-1.5">
                        <button
                          onClick={() => saveEdit(ev.id)}
                          className="inline-flex p-2 rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                          title="Simpan"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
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
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                            ev.category === 'periodik'
                              ? 'bg-violet-50 text-violet-700 border-violet-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {ev.category === 'periodik' ? 'Tes Periodik' : 'Tes Mingguan'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right space-x-1.5">
                        <button
                          onClick={() => startEdit(ev)}
                          className="inline-flex p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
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
              ))}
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