import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  ShieldCheck,
  Activity,
  Timer,
  Gauge,
  Trophy,
  CalendarRange,
  Layers,
  Tags,
  Waves,
  LogOut,
  User
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Ringkasan', shortLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'progress', label: 'Progres Atlet', shortLabel: 'Progres', icon: TrendingUp },
  { id: 'athletes', label: 'Kelola Atlet', shortLabel: 'Atlet', icon: Users },
  { id: 'classifications', label: 'Klasifikasi', shortLabel: 'Kelas', icon: ShieldCheck },
  { id: 'logs', label: 'Volume Latihan', shortLabel: 'Volume', icon: Activity },
  { id: 'tests', label: 'Hasil Time Trial', shortLabel: 'Tes', icon: Timer },
  { id: 'comparisons', label: 'Komper / Probability', shortLabel: 'Komper', icon: Trophy },
  { id: 'annual_prob', label: 'Probability Tahunan', shortLabel: 'Tahunan', icon: CalendarRange },
  { id: 'stopwatch', label: 'Stopwatch', shortLabel: 'Timer', icon: Gauge },
  { id: 'test_categories', label: 'Kategori Tes', shortLabel: 'Kategori', icon: Tags },
  { id: 'events', label: 'Nomor Tes', shortLabel: 'Nomor', icon: Layers },
  { id: 'styles', label: 'Gaya Renang', shortLabel: 'Gaya', icon: Waves },
  { id: 'profile', label: 'Profil Pelatih', shortLabel: 'Profil', icon: User },
];

const MOBILE_BOTTOM_TABS = ['dashboard', 'progress', 'stopwatch', 'tests', 'profile'];

export default function DashboardLayout({ tab, setTab, onLogout, children }) {
  const currentItem = NAV_ITEMS.find((item) => item.id === tab);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row font-sans">
      {/* HEADER MOBILE (BIRU SOLID RINGKAS) */}
      <header className="lg:hidden sticky top-0 z-30 bg-sky-600 text-white px-4 py-3.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white text-sky-600 flex items-center justify-center shrink-0">
            <Waves className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-black text-base tracking-tight leading-none text-white">
              SwimPulse
            </h1>
            <p className="text-[10px] text-sky-100 font-bold mt-0.5">
              {currentItem ? currentItem.label : 'Monitoring Renang'}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-700 border border-sky-500 text-white text-[10px] font-extrabold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Online
        </span>
      </header>

      {/* SIDEBAR DESKTOP (PUTIH BERSIH) */}
      <aside className="hidden lg:flex lg:sticky lg:top-0 h-screen w-64 bg-white border-r border-slate-200 flex-col shrink-0">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
            <Waves className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-slate-900 font-black text-lg tracking-tight leading-none">
              SwimPulse
            </h1>
            <p className="text-[11px] text-sky-600 font-bold mt-0.5">
              Monitoring Renang
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
            Menu Utama
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-extrabold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full min-w-0">
        {children}
      </main>

      {/* BOTTOM NAVIGATION BAR RATA & BERSIH */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-2 py-2">
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_BOTTOM_TABS.map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id);
            const Icon = item.icon;
            const active = tab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className="flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer"
              >
                <div
                  className={`px-3.5 py-1 rounded-full transition ${
                    active ? 'bg-sky-50 text-sky-600' : 'text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[10px] font-bold mt-0.5 leading-none ${
                    active ? 'text-sky-600' : 'text-slate-500'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}