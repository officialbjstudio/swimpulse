import React, { useState, useMemo } from 'react';
import {
  Users, Activity, TrendingUp, Award, Search, Filter,
  ChevronRight, Calendar, Timer, Layers, Waves, Plus,
  ShieldCheck, Trophy, Gauge, LayoutDashboard, CalendarRange, Tag
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const formatMeter = (num) => new Intl.NumberFormat('id-ID').format(num) + ' m';

const QUICK_MENUS = [
  { id: 'dashboard', label: 'Ringkasan', icon: LayoutDashboard, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
  { id: 'progress', label: 'Progres Atlet', icon: TrendingUp, color: 'bg-sky-50 text-sky-600 border-sky-200' },
  { id: 'athletes', label: 'Kelola Atlet', icon: Users, color: 'bg-rose-50 text-rose-600 border-rose-200' },
  { id: 'classifications', label: 'Klasifikasi', icon: ShieldCheck, color: 'bg-teal-50 text-teal-600 border-teal-200' },
  { id: 'logs', label: 'Volume Latihan', icon: Activity, color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { id: 'tests', label: 'Hasil Time Trial', icon: Timer, color: 'bg-sky-50 text-sky-700 border-sky-200' },
  { id: 'comparisons', label: 'Komper / Probability', icon: Trophy, color: 'bg-amber-50 text-amber-700 border-amber-300' },
  { id: 'annual-probability', label: 'Probability Tahunan', icon: CalendarRange, color: 'bg-violet-50 text-violet-600 border-violet-200' },
  { id: 'stopwatch', label: 'Stopwatch', icon: Gauge, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { id: 'categories', label: 'Kategori Tes', icon: Tag, color: 'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-200' },
  { id: 'events', label: 'Nomor Tes', icon: Layers, color: 'bg-cyan-50 text-cyan-600 border-cyan-200' },
  { id: 'styles', label: 'Gaya Renang', icon: Waves, color: 'bg-blue-50 text-blue-600 border-blue-200' },
];

export default function DashboardTab({
  athletes,
  logs,
  tests,
  totalVolume,
  teamMonthlyData,
  setTab,
  onSelectAthleteProgress
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState('Semua');

  const enrichedAthletes = useMemo(() => {
    return athletes.map((a) => {
      const vol = logs
        .filter((l) => l.athlete_id === a.id)
        .reduce((sum, l) => sum + (Number(l.distance_meters) || 0), 0);
      const t150 = tests.filter(
        (t) =>
          t.athlete_id === a.id &&
          t.event_name?.toLowerCase() === '150 fr'
      );
      const best = t150.length > 0
        ? t150.reduce((min, cur) => (Number(cur.time_seconds) < Number(min.time_seconds) ? cur : min))
        : null;
      return { ...a, totalVol: vol, best150: best ? best.time_display : null };
    });
  }, [athletes, logs, tests]);

  const topAthlete = useMemo(() => {
    if (enrichedAthletes.length === 0) return { name: '-', totalVol: 0, classification: '-' };
    return enrichedAthletes.reduce((max, cur) => (cur.totalVol > max.totalVol ? cur : max));
  }, [enrichedAthletes]);

  const filteredAthletes = useMemo(() => {
    return enrichedAthletes.filter((a) => {
      const matchName = a.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchClass = filterClass === 'Semua' || a.classification === filterClass;
      return matchName && matchClass;
    });
  }, [enrichedAthletes, searchQuery, filterClass]);

  const classes = ['Semua', ...new Set(athletes.map((a) => a.classification).filter(Boolean))];

  return (
    <div className="space-y-5">
      {/* KARTU UTAMA TOTAL VOLUME (BIRU SOLID) */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Waves className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold text-sky-100 uppercase tracking-wider">
              Total Volume Renang
            </p>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-4xl font-black tracking-tight leading-none">
                {(totalVolume / 1000).toFixed(1)}
              </span>
              <span className="text-base font-bold text-sky-100">km</span>
            </div>
            <p className="text-xs text-sky-100 mt-1.5">
              {formatMeter(totalVolume)} terkumpul
            </p>
          </div>
          <button
            onClick={() => setTab && setTab('logs')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Catat
          </button>
        </div>

        <div className="relative z-10 mt-5 pt-3.5 border-t border-sky-500 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-sky-50">
            <Calendar className="w-3.5 h-3.5" />
            <span>Musim: April – September 2026</span>
          </div>
          <span className="font-extrabold text-amber-300">{athletes.length} Atlet</span>
        </div>
      </div>

      {/* GRID MENU CEPAT LENGKAP (12 MENU) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-black text-slate-900">Menu Utama</h3>
          <span className="text-[11px] font-bold text-sky-600">12 Layanan</span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
          {QUICK_MENUS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab && setTab(item.id)}
                className="flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-2xl hover:bg-slate-50 transition cursor-pointer"
              >
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border flex items-center justify-center ${item.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-slate-700 text-center leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 KPI CARDS (2x2 DI ANDROID, 4 KOLOM DI DESKTOP) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase">Atlet Aktif</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{athletes.length}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Tersinkronisasi</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase">Total Log</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900">{logs.length}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Sesi tercatat</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase">Rata-rata / Bln</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900">
            {formatMeter(Math.round(totalVolume / 6))}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Seluruh tim</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase">Volume Tertinggi</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-sm sm:text-base font-black text-slate-900 truncate" title={topAthlete.name}>
            {topAthlete.name}
          </p>
          <p className="text-[11px] text-amber-600 font-semibold mt-0.5">
            {formatMeter(topAthlete.totalVol)}
          </p>
        </div>
      </div>

      {/* GRAFIK VOLUME TIM */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="mb-5">
          <h3 className="text-base font-black text-slate-900">Total Volume Latihan Tim per Bulan</h3>
          <p className="text-xs text-slate-500">Akumulasi jarak renang (meter) April – September 2026</p>
        </div>
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={teamMonthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                cursor={{ fill: '#F1F5F9' }}
                contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                formatter={(value) => [formatMeter(value), 'Total Volume']}
              />
              <Bar dataKey="total" fill="#0284C7" radius={[8, 8, 0, 0]} maxBarSize={54} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TABEL DAFTAR ATLET (HANYA TAMPIL DI DESKTOP) */}
      <div className="hidden lg:block bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-black text-slate-900">Daftar Atlet</h3>
            <p className="text-xs text-slate-500">Klik "Lihat Progres" untuk membuka grafik kecepatan tiap atlet</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama atlet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
              />
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="text-sm bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
              >
                {classes.map((c) => (
                  <option key={c} value={c}>{c === 'Semua' ? 'Semua Kelas' : c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">Nama Atlet</th>
                <th className="py-3.5 px-4">Kelas</th>
                <th className="py-3.5 px-4">Gender</th>
                <th className="py-3.5 px-4 text-right">Total Volume</th>
                <th className="py-3.5 px-4 text-right">Best 150 FR</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredAthletes.map((a) => (
                <tr key={a.id} className="hover:bg-sky-50/40 transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-slate-900">{a.name}</td>
                  <td className="py-3.5 px-4">
                    {a.classification ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-sky-100 text-sky-700">
                        {a.classification}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{a.gender || '-'}</td>
                  <td className="py-3.5 px-4 text-right font-medium text-slate-800">{formatMeter(a.totalVol)}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-slate-700">
                    {a.best150 || <span className="text-slate-400">Belum ada</span>}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      onClick={() => onSelectAthleteProgress(a.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-sky-600 hover:bg-sky-600 hover:text-white hover:border-sky-600 transition-all shadow-sm cursor-pointer"
                    >
                      Lihat Progres
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAthletes.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-sm">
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