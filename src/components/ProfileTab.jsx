import React, { useState, useRef } from 'react';
import {
  User,
  Mail,
  ShieldCheck,
  LogOut,
  Edit3,
  Save,
  KeyRound,
  MapPin,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Camera
} from 'lucide-react';

const DEFAULT_PROFILE = {
  name: 'Pelatih Renang',
  role: 'Pelatih Utama',
  email: 'admin@swimpulse.app',
  photo_url: '',
  teams: []
};

const DEFAULT_CREDS = {
  username: 'admin',
  password: 'password123'
};

export function getSavedCoachTeams() {
  try {
    const saved = localStorage.getItem('swimpulse_coach_teams');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
    const prof = localStorage.getItem('swimpulse_profile');
    if (prof) {
      const parsedProf = JSON.parse(prof);
      if (Array.isArray(parsedProf?.teams)) return parsedProf.teams;
    }
  } catch {
    // ignore
  }
  return [];
}

export default function ProfileTab({
  athletes = [],
  logs = [],
  tests = [],
  onLogout,
  onShowAlert,
  onShowConfirm
}) {
  const photoInputRef = useRef(null);

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('swimpulse_profile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PROFILE,
          ...parsed,
          teams: Array.isArray(parsed.teams) ? parsed.teams : getSavedCoachTeams()
        };
      } catch {
        // fallback ke default
      }
    }
    return { ...DEFAULT_PROFILE, teams: getSavedCoachTeams() };
  });

  const [creds, setCreds] = useState(() => {
    const saved = localStorage.getItem('swimpulse_auth_creds');
    if (saved) {
      try {
        return { ...DEFAULT_CREDS, ...JSON.parse(saved) };
      } catch {
        // fallback
      }
    }
    return DEFAULT_CREDS;
  });

  const [form, setForm] = useState({
    name: profile.name,
    role: profile.role,
    email: profile.email
  });
  const [teams, setTeams] = useState(profile.teams || []);
  const [teamInput, setTeamInput] = useState('');
  const [manageTeams, setManageTeams] = useState(false);

  // Form ganti username & password
  const [credForm, setCredForm] = useState({
    username: creds.username,
    newPassword: '',
    confirmPassword: ''
  });
  const [showPass, setShowPass] = useState(false);

  const persistProfile = (updated) => {
    setProfile(updated);
    localStorage.setItem('swimpulse_profile', JSON.stringify(updated));
    localStorage.setItem('swimpulse_coach_teams', JSON.stringify(updated.teams || []));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onShowAlert?.('warning', 'Ukuran foto maksimal **2 MB**.', 'Foto Terlalu Besar');
      if (photoInputRef.current) photoInputRef.current.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const updated = { ...profile, photo_url: String(reader.result || '') };
      persistProfile(updated);
      onShowAlert?.('success', 'Foto profil pelatih berhasil diperbarui.', 'Foto Tersimpan');
    };
    reader.readAsDataURL(file);
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleRemovePhoto = () => {
    const doRemove = () => {
      const updated = { ...profile, photo_url: '' };
      persistProfile(updated);
      onShowAlert?.('success', 'Foto profil berhasil dihapus.', 'Foto Dihapus');
    };

    if (onShowConfirm) {
      onShowConfirm({
        title: 'Hapus Foto Profil?',
        message: 'Foto profil pelatih akan dihapus dan kembali ke inisial nama.',
        confirmText: 'Ya, Hapus',
        tone: 'danger',
        onConfirm: doRemove
      });
    } else {
      doRemove();
    }
  };

  const handleAddTeam = () => {
    const clean = teamInput.trim().toUpperCase().replace(/\s+/g, ' ');
    if (!clean) {
      onShowAlert?.('warning', 'Ketik nama wilayah atau tim terlebih dahulu.', 'Input Kosong');
      return;
    }
    if (teams.includes(clean)) {
      setTeamInput('');
      onShowAlert?.('info', `Wilayah/Tim **${clean}** sudah ada di daftar.`, 'Sudah Terdaftar');
      return;
    }
    const next = [...teams, clean];
    setTeams(next);
    setTeamInput('');
    persistProfile({ ...profile, teams: next });
    onShowAlert?.('success', `Wilayah/Tim **${clean}** berhasil ditambahkan & aktif sebagai Tim Kita.`, 'Tim Ditambahkan');
  };

  const handleRemoveTeam = (target) => {
    const doRemove = () => {
      const next = teams.filter((t) => t !== target);
      setTeams(next);
      persistProfile({ ...profile, teams: next });
      onShowAlert?.('success', `Wilayah/Tim **${target}** berhasil dihapus.`, 'Tim Dihapus');
    };

    if (onShowConfirm) {
      onShowConfirm({
        title: 'Hapus Wilayah / Tim?',
        message: `Hapus **${target}** dari daftar wilayah/tim yang dipegang?`,
        confirmText: 'Ya, Hapus',
        tone: 'danger',
        onConfirm: doRemove
      });
    } else {
      doRemove();
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updated = {
      ...profile,
      name: form.name.trim() || 'Pelatih Renang',
      role: form.role.trim() || 'Pelatih Utama',
      email: form.email.trim() || 'admin@swimpulse.app',
      teams
    };
    persistProfile(updated);
    onShowAlert?.('success', 'Perubahan profil & wilayah berhasil disimpan.', 'Profil Diperbarui');
  };

  const handleSaveCredentials = (e) => {
    e.preventDefault();
    const nextUsername = credForm.username.trim();
    if (!nextUsername) {
      onShowAlert?.('warning', 'Username tidak boleh kosong.', 'Validasi Login');
      return;
    }
    if (credForm.newPassword && credForm.newPassword !== credForm.confirmPassword) {
      onShowAlert?.('warning', 'Konfirmasi password baru tidak cocok.', 'Validasi Password');
      return;
    }
    if (credForm.newPassword && credForm.newPassword.length < 4) {
      onShowAlert?.('warning', 'Password baru minimal **4 karakter**.', 'Password Terlalu Pendek');
      return;
    }

    const updatedCreds = {
      username: nextUsername,
      password: credForm.newPassword ? credForm.newPassword : creds.password
    };
    setCreds(updatedCreds);
    localStorage.setItem('swimpulse_auth_creds', JSON.stringify(updatedCreds));
    setCredForm((prev) => ({ ...prev, newPassword: '', confirmPassword: '' }));
    onShowAlert?.(
      'success',
      credForm.newPassword
        ? 'Username & password login berhasil diperbarui.'
        : 'Username login berhasil diperbarui.',
      'Login Diperbarui'
    );
  };

  const initial = (profile.name || 'P').charAt(0).toUpperCase();

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID FULL-WIDTH */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <User className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {/* AVATAR + UPLOAD FOTO */}
            <div className="relative shrink-0 group">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="w-20 h-20 rounded-2xl bg-white text-sky-600 text-3xl font-black flex items-center justify-center overflow-hidden ring-4 ring-white/25 shadow-md transition cursor-pointer"
                title="Klik untuk ganti foto profil"
              >
                {profile.photo_url ? (
                  <img
                    src={profile.photo_url}
                    alt={profile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initial
                )}
              </button>

              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center shadow-md border-2 border-sky-600 transition cursor-pointer"
                title="Upload Foto Profil"
              >
                <Camera className="w-4 h-4" />
              </button>

              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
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
              {teams.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {teams.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-black text-white"
                    >
                      <MapPin className="w-2.5 h-2.5" />
                      {t}
                    </span>
                  ))}
                </div>
              )}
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
        {/* KOLOM KIRI: INFO AKUN & WILAYAH */}
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-900 pb-3 border-b border-slate-100">
              Informasi Akun
            </h3>

            {/* KONTROL FOTO DI KOLOM KIRI */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 font-black flex items-center justify-center overflow-hidden shrink-0">
                  {profile.photo_url ? (
                    <img src={profile.photo_url} alt={profile.name} className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-900">Foto Profil</p>
                  <p className="text-[11px] text-slate-500 truncate">JPG/PNG maks. 2 MB</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold transition cursor-pointer"
                >
                  {profile.photo_url ? 'Ganti' : 'Upload'}
                </button>
                {profile.photo_url && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
                    title="Hapus Foto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Username</p>
                <p className="font-bold text-slate-900">{creds.username}</p>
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

          {/* TOMBOL KELUAR (HANYA DI ANDROID) */}
          <button
            type="button"
            onClick={onLogout}
            className="lg:hidden w-full min-h-[50px] flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-sm font-black transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar dari Akun
          </button>
        </div>

        {/* KOLOM KANAN: FORM PROFIL, WILAYAH & GANTI USERNAME/PASSWORD */}
        <div className="lg:col-span-2 space-y-5">
          {/* FORM PROFIL & WILAYAH */}
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-slate-200 border-t-4 border-t-sky-600 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
                <Edit3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Pengaturan Profil &amp; Wilayah / Tim</h3>
                <p className="text-xs text-slate-500">
                  Atlet yang berasal dari wilayah/tim di bawah ini otomatis ditandai sebagai <strong>Tim Kita</strong>.
                </p>
              </div>
            </div>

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

            {/* INPUT MULTI WILAYAH / TIM — DESAIN KARTU BERSIH TANPA X */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-slate-700">
                  Wilayah / Tim yang Dipegang ({teams.length})
                </label>
                {teams.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setManageTeams((v) => !v)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                      manageTeams
                        ? 'bg-rose-50 text-rose-600 border border-rose-200'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {manageTeams ? 'Selesai' : 'Kelola / Hapus'}
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={teamInput}
                  onChange={(e) => setTeamInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTeam();
                    }
                  }}
                  placeholder="Contoh: DKI, DKI JAKARTA, SOLO, JABAR"
                  className="flex-1 min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold uppercase text-slate-900 focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                />
                <button
                  type="button"
                  onClick={handleAddTeam}
                  className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-black transition cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Tambah
                </button>
              </div>

              {teams.length === 0 ? (
                <div className="p-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-center text-xs text-slate-400 font-semibold">
                  Belum ada wilayah/tim ditambahkan.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {teams.map((t) => (
                    <div
                      key={t}
                      className="group flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200 hover:border-sky-200 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-black text-slate-900 truncate">{t}</p>
                          <p className="text-[10px] font-bold text-emerald-600">Aktif • Tim Kita</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveTeam(t)}
                        className={`p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer shrink-0 ${
                          manageTeams ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                        }`}
                        title={`Hapus ${t}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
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

          {/* FORM GANTI USERNAME & PASSWORD */}
          <form
            onSubmit={handleSaveCredentials}
            className="bg-white border border-slate-200 border-t-4 border-t-amber-500 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Ganti Username &amp; Password</h3>
                  <p className="text-xs text-slate-500">Perbarui kredensial login akun pelatih</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
              >
                {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showPass ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Username Login
              </label>
              <input
                type="text"
                required
                value={credForm.username}
                onChange={(e) => setCredForm({ ...credForm, username: e.target.value })}
                className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password Baru (opsional)
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Kosongkan jika tidak diubah"
                  value={credForm.newPassword}
                  onChange={(e) => setCredForm({ ...credForm, newPassword: e.target.value })}
                  className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Konfirmasi Password Baru
                </label>
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Ulangi password baru"
                  value={credForm.confirmPassword}
                  onChange={(e) => setCredForm({ ...credForm, confirmPassword: e.target.value })}
                  className="w-full min-h-[46px] px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-black transition cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                Simpan Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}