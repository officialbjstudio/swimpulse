import React, { useState } from 'react';
import {
  User,
  Mail,
  ShieldCheck,
  Users,
  Activity,
  Timer,
  LogOut,
  Check,
  Edit3,
  Save
} from 'lucide-react';

export default function ProfileTab({
  athletes = [],
  logs = [],
  tests = [],
  onLogout
}) {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('swimpulse_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback ke default
      }
    }
    return {
      name: 'Pelatih Renang',
      role: 'Pelatih Utama',
      email: 'admin@swimpulse.app'
    };
  });

  const [form, setForm] = useState(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      name: form.name.trim() || 'Pelatih Renang',
      role: form.role.trim() || 'Pelatih Utama',
      email: form.email.trim() || 'admin@swimpulse.app'
    };
    setProfile(updated);
    localStorage.setItem('swimpulse_profile', JSON.stringify(updated));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const initial = (profile.name || 'P').charAt(0).toUpperCase();

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID FULL-WIDTH */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <User className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white text-sky-600 text-2xl font-black flex items-center justify-center shrink-0">
              {initial}
            </div>
            <div className="min-w-0">
              <h2 className="text-2xl font-black tracking-tight text-white leading-tight truncate">
                {profile.name}
              </h2>
              <p className="text-sm font-bold text-amber-300 mt-0.5">
                {profile.role}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-sky-100 mt-1">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[300px]">
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-sky-100">Atlet</p>
              <p className="text-2xl font-black text-white mt-0.5">{athletes.length}</p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-amber-300">Log</p>
              <p className="text-2xl font-black text-white mt-0.5">{logs.length}</p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-emerald-200">Tes</p>
              <p className="text-2xl font-black text-white mt-0.5">{tests.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* GRID 2 KOLOM DI DESKTOP, 1 KOLOM DI ANDROID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* KOLOM KIRI: INFO AKUN */}
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-900 pb-3 border-b border-slate-100">
              Informasi Akun
            </h3>

            <div className="flex items-center gap-3 text-sm">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Username</p>
                <p className="font-bold text-slate-900">admin</p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex items-center gap-3 text-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Status Akses</p>
                <p className="font-bold text-emerald-700">Aktif</p>
              </div>
            </div>
          </div>

          {/* TOMBOL KELUAR (HANYA DI ANDROID, DI DESKTOP SUDAH ADA DI SIDEBAR) */}
          <button
            type="button"
            onClick={onLogout}
            className="lg:hidden w-full min-h-[50px] flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-sm font-black transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar dari Akun
          </button>
        </div>

        {/* KOLOM KANAN: FORM EDIT PROFIL */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 bg-white border border-slate-200 border-t-4 border-t-sky-600 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">Pengaturan Profil</h3>
              <p className="text-xs text-slate-500">Perbarui nama, peran, dan email pelatih</p>
            </div>
          </div>

          {savedNotice && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <Check className="w-4 h-4 shrink-0" />
              <span>Perubahan profil berhasil disimpan.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Peran / Jabatan
              </label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-black transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}