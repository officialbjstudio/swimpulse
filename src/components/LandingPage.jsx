import React from 'react';
import {
  Waves, ArrowRight, Users, Activity, Timer,
  ShieldCheck, BarChart3, CheckCircle2, Smartphone,
  Monitor, TrendingUp, Layers, ClipboardList,
  Database, Clock, Gauge, Check
} from 'lucide-react';

export default function LandingPage({
  onEnterLogin,
  athleteCount = 0,
  totalVolume = 0,
  testCount = 0
}) {
  const formatKm = (meters) => {
    if (!meters) return '0 km';
    return `${(meters / 1000).toFixed(1)} km`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* NAVBAR PUTIH BERSIH */}
      <nav className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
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

          <div className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#fitur" className="hover:text-sky-600 transition">Fitur</a>
            <a href="#cara-kerja" className="hover:text-sky-600 transition">Cara Kerja</a>
            <a href="#perangkat" className="hover:text-sky-600 transition">Perangkat</a>
          </div>

          <button
            onClick={onEnterLogin}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-extrabold transition cursor-pointer"
          >
            Masuk
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* HERO SECTION TERANG (BIRU SOLID & PUTIH) */}
      <section className="relative overflow-hidden bg-sky-600 text-white px-4 sm:px-8 pt-12 pb-16 sm:py-20">
        <Waves className="absolute -right-12 -bottom-16 w-80 h-80 text-white opacity-[0.08] pointer-events-none" />
        <TrendingUp className="absolute left-1/2 -top-12 w-64 h-64 text-white opacity-[0.05] -rotate-12 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Kolom Kiri: Copy & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-sky-700 text-xs font-extrabold uppercase tracking-wider shadow-sm">
              <Waves className="w-3.5 h-3.5 text-sky-600" />
              Sistem Monitoring Atlet Renang
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-white">
              Pantau Latihan, Waktu & Progres Atlet dalam Satu Aplikasi.
            </h2>

            <p className="text-sm sm:text-base text-sky-100 leading-relaxed max-w-2xl">
              Platform pencatatan dan evaluasi latihan renang yang rapi, cepat, dan ringan untuk{' '}
              <span className="text-white font-bold">Desktop</span> maupun{' '}
              <span className="text-white font-bold">Android</span>.
              Seluruh data atlet, volume harian, dan hasil tes tersimpan real-time dalam satu tempat.
            </p>

            {/* Badge Platform */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-700 text-white text-xs font-bold border border-sky-500">
                <Monitor className="w-3.5 h-3.5" />
                Siap Desktop
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold">
                <Smartphone className="w-3.5 h-3.5" />
                Nyaman di Android
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-slate-800 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                Data Real-Time
              </span>
            </div>

            {/* Tombol CTA Besar */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={onEnterLogin}
                className="w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base shadow-md transition cursor-pointer"
              >
                Masuk ke Dashboard
                <ArrowRight className="w-5 h-5" />
              </button>
              <a
                href="#fitur"
                className="w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-sky-700 hover:bg-sky-800 border border-sky-500 text-white font-bold text-sm transition"
              >
                Lihat Fitur Lengkap
              </a>
            </div>
          </div>

          {/* Kolom Kanan: Kartu Live Stats Putih Bersih */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden bg-white text-slate-900 border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
              <Waves className="absolute -right-6 -bottom-6 w-36 h-36 text-sky-600 opacity-[0.05] pointer-events-none" />

              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Ringkasan Data Live
                  </span>
                </div>
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-700 uppercase">
                  Aktif
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 relative z-10">
                <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4">
                  <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center mb-2.5">
                    <Users className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] font-extrabold uppercase text-sky-700">Total Atlet</p>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">{athleteCount}</p>
                </div>

                <div className="bg-violet-50 border border-violet-200 rounded-2xl p-4">
                  <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center mb-2.5">
                    <Timer className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] font-extrabold uppercase text-violet-700">Total Tes</p>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">{testCount}</p>
                </div>
              </div>

              <div className="relative z-10 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-emerald-700">Total Volume</p>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">
                    {formatKm(totalVolume)}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Activity className="w-6 h-6" />
                </div>
              </div>

              <div className="relative z-10 flex items-center gap-2 text-xs text-slate-600 pt-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Tersinkronisasi otomatis untuk memantau perkembangan atlet.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION KEUNGGULAN SINGKAT (STRIP PUTIH) */}
      <section className="bg-white border-b border-slate-200 px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { icon: Database, label: 'Data Tersimpan Aman', sub: 'Sinkronisasi real-time' },
            { icon: Clock, label: 'Input Cepat', sub: 'Hemat waktu di kolam' },
            { icon: Gauge, label: 'Pantau Tren', sub: 'Grafik jelas & akurat' },
            { icon: ClipboardList, label: 'Rekap Otomatis', sub: 'Tanpa catatan manual' }
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">{stat.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{stat.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION FITUR UTAMA (6 MODUL) */}
      <section id="fitur" className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-14 sm:py-16">
        <div className="mb-8 max-w-2xl">
          <span className="inline-block px-3 py-1 rounded-full bg-sky-100 text-sky-800 border border-sky-200 text-xs font-extrabold uppercase tracking-wider mb-2">
            Fitur Utama
          </span>
          <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Semua Kebutuhan Monitoring di Satu Aplikasi
          </h3>
          <p className="text-sm text-slate-600 mt-2">
            Setiap modul dirancang saling terhubung agar pelatih bisa fokus menganalisis perkembangan atlet tanpa repot membuka banyak file terpisah.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {[
            {
              title: 'Progres Atlet',
              desc: 'Pantau grafik pencapaian bulanan, tren kecepatan, dan catatan evaluasi setiap atlet secara lengkap dalam satu halaman.',
              icon: TrendingUp,
              iconBox: 'bg-sky-100 text-sky-600 border-sky-200',
              borderTop: 'border-t-sky-500',
              badge: 'bg-sky-50 text-sky-700 border-sky-200',
              tag: 'Laporan'
            },
            {
              title: 'Volume Latihan',
              desc: 'Catat jarak renang harian dengan cepat dari HP maupun laptop lengkap dengan rekap akumulasi otomatis per bulan.',
              icon: Activity,
              iconBox: 'bg-emerald-100 text-emerald-600 border-emerald-200',
              borderTop: 'border-t-emerald-500',
              badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
              tag: 'Harian'
            },
            {
              title: 'Hasil Time Trial',
              desc: 'Rekap catatan waktu latihan dan tes secara otomatis lengkap dengan grafik perbandingan waktu antar periode.',
              icon: BarChart3,
              iconBox: 'bg-amber-100 text-amber-600 border-amber-200',
              borderTop: 'border-t-amber-500',
              badge: 'bg-amber-50 text-amber-700 border-amber-200',
              tag: 'Evaluasi'
            },
            {
              title: 'Kelola Data Atlet',
              desc: 'Tambah, ubah, dan kelola daftar atlet aktif beserta informasi dasar dengan cepat dan terstruktur.',
              icon: Users,
              iconBox: 'bg-rose-100 text-rose-600 border-rose-200',
              borderTop: 'border-t-rose-500',
              badge: 'bg-rose-50 text-rose-700 border-rose-200',
              tag: 'Database'
            },
            {
              title: 'Nomor Tes Dinamis',
              desc: 'Atur daftar nomor tes jarak dan kategori sesuai program latihan yang sedang berjalan tanpa batasan kaku.',
              icon: Timer,
              iconBox: 'bg-indigo-100 text-indigo-600 border-indigo-200',
              borderTop: 'border-t-indigo-500',
              badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
              tag: 'Program'
            },
            {
              title: 'Kategori Gaya Renang',
              desc: 'Kelola kategori gaya renang secara fleksibel agar seluruh hasil tes dan statistik terkelompokkan dengan rapi.',
              icon: Layers,
              iconBox: 'bg-violet-100 text-violet-600 border-violet-200',
              borderTop: 'border-t-violet-500',
              badge: 'bg-violet-50 text-violet-700 border-violet-200',
              tag: 'Kelola'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`relative overflow-hidden bg-white border border-slate-200 border-t-4 ${item.borderTop} rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between`}
              >
                <Icon className="absolute -right-4 -bottom-4 w-24 h-24 text-slate-900 opacity-[0.04] pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${item.iconBox}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${item.badge}`}>
                      {item.tag}
                    </span>
                  </div>
                  <h4 className="text-xl font-black text-slate-900">{item.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION CARA KERJA */}
      <section id="cara-kerja" className="bg-white border-y border-slate-200 px-4 sm:px-8 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold uppercase tracking-wider mb-2">
              Alur Penggunaan
            </span>
            <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Tiga Langkah Mudah Memulai Monitoring
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Tambahkan Data Atlet',
                desc: 'Masukkan daftar atlet beserta nomor tes dan gaya renang yang ingin dipantau ke dalam sistem.',
                color: 'bg-sky-600 text-white'
              },
              {
                step: '02',
                title: 'Catat Volume & Waktu',
                desc: 'Input jarak latihan harian dan catatan waktu setiap selesai sesi langsung dari HP di pinggir kolam.',
                color: 'bg-emerald-600 text-white'
              },
              {
                step: '03',
                title: 'Evaluasi Grafik Progres',
                desc: 'Lihat ringkasan perkembangan secara otomatis untuk menentukan fokus latihan berikutnya.',
                color: 'bg-amber-500 text-white'
              }
            ].map((item) => (
              <div
                key={item.step}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <span className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-base ${item.color}`}>
                  {item.step}
                </span>
                <div>
                  <h4 className="text-xl font-black text-slate-900">{item.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION DUKUNGAN PERANGKAT (DESKTOP & ANDROID) */}
      <section id="perangkat" className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Desktop Card */}
          <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <Monitor className="absolute -right-6 -bottom-6 w-36 h-36 text-sky-600 opacity-[0.05] pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center mb-5">
              <Monitor className="w-6 h-6" />
            </div>
            <h4 className="text-2xl font-black text-slate-900">Optimal di Layar Desktop</h4>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Cocok untuk analisis mendalam di rumah atau ruang pelatih dengan tampilan tabel luas dan grafik yang detail.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-700 font-semibold">
              {[
                'Navigasi sidebar tetap di sisi kiri',
                'Tampilan multi-kolom untuk grafik dan ringkasan',
                'Pengelolaan data atlet dan nomor tes lebih cepat'
              ].map((text) => (
                <li key={text} className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          {/* Android Card */}
          <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
            <Smartphone className="absolute -right-6 -bottom-6 w-36 h-36 text-emerald-600 opacity-[0.05] pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-5">
              <Smartphone className="w-6 h-6" />
            </div>
            <h4 className="text-2xl font-black text-slate-900">Nyaman di Layar Android</h4>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Dirancang ringan dan responsif untuk pencatatan cepat langsung dari pinggir kolam menggunakan satu tangan.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs sm:text-sm text-slate-700 font-semibold">
              {[
                'Tombol dan kolom input besar ramah jempol',
                'Tata letak otomatis rapi di layar vertikal',
                'Tersinkronisasi langsung dengan versi Desktop'
              ].map((text) => (
                <li key={text} className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SECTION CTA PENUTUP */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-8 pb-16">
        <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <Waves className="absolute -right-10 -bottom-10 w-64 h-64 text-white opacity-[0.08] pointer-events-none" />
          <div className="relative z-10 max-w-xl">
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Siap Mencatat & Memantau Performa Hari Ini?
            </h3>
            <p className="text-sm text-sky-100 mt-2">
              Masuk ke dashboard untuk melihat ringkasan terbaru, menambah data atlet, atau mencatat sesi latihan.
            </p>
          </div>
          <button
            onClick={onEnterLogin}
            className="relative z-10 w-full sm:w-auto min-h-[50px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base shadow-md transition cursor-pointer shrink-0"
          >
            Masuk Sekarang
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-bold text-slate-800">SwimPulse</p>
          <p>Sistem Monitoring Atlet Renang</p>
        </div>
      </footer>
    </div>
  );
}