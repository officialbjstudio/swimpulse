import React, { useState, useMemo } from 'react';
import {
  Waves, Lock, User, ArrowLeft, ShieldCheck,
  Eye, EyeOff, ArrowRight, CheckCircle2,
  Monitor, Smartphone
} from 'lucide-react';
import { getSavedCoachTeams } from './ProfileTab';

function getStoredCoachAuth() {
  try {
    const keys = [
      'swimpulse_coach_profile',
      'coachProfile',
      'coach_profile',
      'swimpulse_profile'
    ];
    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            username: parsed.username || parsed.user || 'admin',
            password: parsed.password || parsed.pass || 'swimpulse2026',
            name: parsed.name || parsed.fullName || parsed.coachName || 'Coach'
          };
        }
      }
    }
  } catch {
    // ignore JSON error
  }
  return {
    username: 'admin',
    password: 'swimpulse2026',
    name: 'Coach'
  };
}

export default function LoginPage({ onLoginSuccess, onBack }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const coachAuth = useMemo(() => getStoredCoachAuth(), []);
  const coachTeams = useMemo(() => {
    try {
      return getSavedCoachTeams?.() || [];
    } catch {
      return [];
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const inputUser = username.trim();

    const validDefault = inputUser === 'admin' && password === 'swimpulse2026';
    const validCustom =
      inputUser === coachAuth.username && password === coachAuth.password;

    if (validCustom || validDefault) {
      setError('');
      onLoginSuccess();
    } else {
      setError(
        `Username atau password salah. (Default: ${coachAuth.username} / ${
          coachAuth.username === 'admin' ? 'swimpulse2026' : 'password profil coach'
        })`
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Watermark Icon Halus */}
      <Waves className="w-96 h-96 text-sky-600/[0.04] absolute -bottom-24 -right-24 -rotate-12 pointer-events-none" />
      <ShieldCheck className="w-80 h-80 text-sky-600/[0.03] absolute -top-20 -left-20 rotate-12 pointer-events-none" />

      <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* PANEL KIRI: INFO SOLID BIRU */}
        <div className="lg:col-span-5 bg-sky-600 text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <Waves className="w-64 h-64 text-white opacity-[0.08] absolute -right-12 -bottom-12 pointer-events-none" />

          <div className="relative z-10">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-100 hover:text-white mb-6 transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Beranda
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-white text-sky-600 flex items-center justify-center shrink-0 shadow-sm">
                <Waves className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight leading-none text-white">
                  SwimPulse
                </h1>
                <p className="text-[11px] text-sky-100 font-bold mt-0.5">
                  Monitoring Renang
                </p>
              </div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black leading-tight text-white">
              Masuk untuk Mulai Memantau Performa Atlet.
            </h2>
            <p className="text-xs sm:text-sm text-sky-100 mt-3 leading-relaxed">
              Kelola data atlet, catat volume latihan harian, dan evaluasi hasil tes renang dari satu dashboard yang sinkron.
            </p>

            {coachTeams.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {coachTeams.map((team) => (
                  <span
                    key={team}
                    className="px-2.5 py-1 rounded-full bg-sky-700/80 border border-sky-400/50 text-[10px] font-black uppercase tracking-wide text-amber-200"
                  >
                    Tim: {team}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Info Tambahan (Tampil di Desktop) */}
          <div className="hidden lg:block relative z-10 space-y-3 pt-8 border-t border-sky-500 mt-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Sinkron dengan Profil Coach ({coachAuth.name})</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-700 text-white text-[11px] font-bold border border-sky-500">
                <Monitor className="w-3 h-3" />
                Desktop
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-bold">
                <Smartphone className="w-3 h-3" />
                Android
              </span>
            </div>
          </div>
        </div>

        {/* PANEL KANAN: FORM LOGIN PUTIH BERSIH */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <span className="inline-block px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-extrabold uppercase tracking-wider mb-2">
              Portal Akses Coach
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Login ke Dashboard
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Masukkan username dan password akun coach Anda untuk melanjutkan.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  className="w-full min-h-[48px] pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-100 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full min-h-[48px] pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-100 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-black shadow-sm transition cursor-pointer mt-2"
            >
              Masuk Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Akun default:</span>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 font-semibold text-slate-700">
              <span>{coachAuth.username}</span>
              <span className="text-slate-400">/</span>
              <span>{coachAuth.username === 'admin' ? 'swimpulse2026' : '••••••'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}