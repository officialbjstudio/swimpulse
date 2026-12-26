import React, { useState, useMemo } from 'react';
import {
  Save, X, Edit2, Trash2, Trophy, Search,
  PlusCircle, ShieldCheck, Medal, TrendingUp,
  BarChart3, Dumbbell, Target, Users, AlertCircle,
  Waves, Activity
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LabelList
} from 'recharts';

function parseTimeToSeconds(str) {
  if (!str) return 0;
  const clean = String(str).trim().replace(',', '.').replace(/:/g, '.');
  const parts = clean.split('.').filter(Boolean);
  if (parts.length === 3) {
    const mins = Number(parts[0]) || 0;
    const secs = Number(parts[1]) || 0;
    const hundredths = Number(parts[2].padEnd(2, '0').slice(0, 2)) || 0;
    return mins * 60 + secs + hundredths / 100;
  }
  if (parts.length === 2) {
    const secs = Number(parts[0]) || 0;
    const hundredths = Number(parts[1].padEnd(2, '0').slice(0, 2)) || 0;
    return secs + hundredths / 100;
  }
  return Number(clean) || 0;
}

function getRankBadge(rank) {
  if (rank === 1) {
    return { label: 'Emas', className: 'bg-amber-50 text-amber-700 border-amber-300', iconColor: 'text-amber-500' };
  }
  if (rank === 2) {
    return { label: 'Perak', className: 'bg-slate-100 text-slate-700 border-slate-300', iconColor: 'text-slate-500' };
  }
  if (rank === 3) {
    return { label: 'Perunggu', className: 'bg-orange-50 text-orange-700 border-orange-200', iconColor: 'text-orange-500' };
  }
  return { label: `#${rank}`, className: 'bg-slate-50 text-slate-600 border-slate-200', iconColor: 'text-slate-400' };
}

function getClassificationBadgeColor(code) {
  const clean = String(code || '').trim().toUpperCase();
  if (clean === 'S11') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (clean === 'S12' || clean === 'S13') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (clean === 'S14') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  return 'bg-sky-50 text-sky-700 border-sky-200';
}

function normalizeEventKey(name) {
  return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function calculateWinProbability(rank, gapToGold, totalCount) {
  if (totalCount <= 1) return { percent: 95, status: 'Peluang Emas Sangat Tinggi', tone: 'emerald' };
  if (rank === 1) {
    const pct = Math.min(95, Math.max(80, Math.round(85 + Math.min(gapToGold, 5))));
    return { percent: pct, status: 'Unggul • Peluang Emas', tone: 'emerald' };
  }
  const absGap = Math.abs(gapToGold);
  if (absGap <= 0.5) return { percent: 76, status: 'Sangat Ketat • Kejar Emas', tone: 'sky' };
  if (absGap <= 1.5) return { percent: 65, status: 'Bersaing • Peluang Perak', tone: 'sky' };
  if (absGap <= 3.0) return { percent: 52, status: 'Peluang Perak / Perunggu', tone: 'amber' };
  if (absGap <= 6.0) return { percent: 38, status: 'Perlu Peningkatan Khusus', tone: 'amber' };
  return { percent: Math.max(15, Math.round(35 - absGap * 1.2)), status: 'Gap Lebar • Fokus Kejar Target', tone: 'rose' };
}

function getTrainingRecommendation(eventName, gapToGold) {
  const lower = String(eventName || '').toLowerCase();
  const isSprint = lower.includes('50');
  const isMiddle = lower.includes('100');
  const isDistance = lower.includes('200') || lower.includes('400');

  if (gapToGold <= 0) {
    return {
      focus: 'Pertahankan Performa & Tapering',
      sessions: [
        'Simulasi race pace sesuai nomor lomba 2x seminggu',
        'Pemantapan start, reaksi blok, dan efisiensi turn/pembalikan',
        'Jaga volume recovery agar kondisi otot tetap segar menjelang lomba'
      ]
    };
  }

  if (isSprint) {
    return {
      focus: gapToGold <= 1.5 ? 'Finishing Touch & Power Sprint' : 'Kecepatan Murni & Anaerobik Alaktik',
      sessions: [
        '2x/minggu sesi Sprint Power (25m–50m all-out, istirahat penuh 2–3 menit)',
        'Latihan start blok, reaksi peluit, dan breakout underwater 15m',
        'Drill frekuensi kayuhan (stroke rate) dan penguatan otot kaki (dryland/kick set)'
      ]
    };
  }

  if (isMiddle) {
    return {
      focus: gapToGold <= 2.5 ? 'Speed Endurance & Strategi Split' : 'Lactate Tolerance & Konsistensi Pace',
      sessions: [
        '2x/minggu set Lactate Tolerance (contoh: 4x50m race pace, rest pendek 15–20 dtk)',
        'Evaluasi split 50m pertama vs 50m kedua agar tidak drop di akhir',
        'Drill efisiensi pembalikan (flip turn / touch turn) & dorongan dinding'
      ]
    };
  }

  if (isDistance) {
    return {
      focus: gapToGold <= 4.0 ? 'Aerobic Threshold & Pacing' : 'Endurance Dasar & Efisiensi Kayuhan',
      sessions: [
        '2–3x/minggu Aerobic Threshold (contoh: 6–8x100m atau 4x200m pace stabil)',
        'Latihan negatif split (lap akhir lebih cepat atau konsisten dengan lap awal)',
        'Drill DPS (Distance Per Stroke) untuk hemat tenaga di 100m terakhir'
      ]
    };
  }

  return {
    focus: 'Evaluasi Pace & Teknik Spesifik',
    sessions: [
      'Uji Time Trial rutin tiap 2 minggu untuk pantau penurunan selisih waktu',
      'Kombinasi latihan teknik efisien + set kecepatan sesuai jarak lomba',
      'Tambahkan evaluasi start dan turn untuk memangkas minimal 0.5–1.0 detik'
    ]
  };
}

const INITIAL_FORM = {
  id: null,
  event_name: '',
  classification: 'S14',
  gender: 'Pa',
  athlete_name: '',
  region: 'DKI',
  time_display: '',
  notes: ''
};

export default function ComparisonsTab({
  comparisons = [],
  classifications = [],
  athletes = [],
  tests = [],
  onAddComparison,
  onUpdateComparison,
  onDeleteComparison
}) {
  const sortedClassifications = useMemo(() => {
    const base = classifications.length > 0
      ? [...classifications]
      : ['S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14'].map((code) => ({
          id: code,
          code,
          description: ''
        }));
    return base.sort((a, b) =>
      String(a.code).localeCompare(String(b.code), undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [classifications]);

  const [selectedClass, setSelectedClass] = useState(sortedClassifications[0]?.code || 'S14');
  const [filterGender, setFilterGender] = useState('Semua');
  const [selectedEvent, setSelectedEvent] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [chartStyle, setChartStyle] = useState('lane'); // 'lane' | 'area' | 'column'
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    classification: sortedClassifications[0]?.code || 'S14'
  });

  const isEditing = Boolean(form.id);

  // Daftar nomor lomba yang tersedia untuk klasifikasi terpilih
  const eventOptions = useMemo(() => {
    const set = new Set();
    comparisons
      .filter((c) => String(c.classification).toUpperCase() === String(selectedClass).toUpperCase())
      .forEach((c) => c.event_name && set.add(c.event_name.trim()));

    const ourAthletesInClass = athletes.filter(
      (a) => String(a.classification).toUpperCase() === String(selectedClass).toUpperCase()
    );
    const ourIds = new Set(ourAthletesInClass.map((a) => String(a.id)));
    tests
      .filter((t) => ourIds.has(String(t.athlete_id)))
      .forEach((t) => t.event_name && set.add(t.event_name.trim()));

    return ['Semua', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [comparisons, athletes, tests, selectedClass]);

  // Ambil waktu terbaik (PB) atlet kita di klasifikasi terpilih
  const ourBestEntries = useMemo(() => {
    const classAthletes = athletes.filter(
      (a) => String(a.classification).toUpperCase() === String(selectedClass).toUpperCase()
    );
    const bestMap = new Map();

    classAthletes.forEach((athlete) => {
      const athleteTests = tests.filter(
        (t) => String(t.athlete_id) === String(athlete.id) && (parseTimeToSeconds(t.time_display) > 0 || Number(t.time_seconds) > 0)
      );
      athleteTests.forEach((t) => {
        const sec = parseTimeToSeconds(t.time_display) || Number(t.time_seconds);
        const key = `${athlete.id}__${normalizeEventKey(t.event_name)}`;
        const existing = bestMap.get(key);
        if (!existing || sec < existing.time_seconds) {
          bestMap.set(key, {
            id: `ours-${t.id}`,
            source: 'ours',
            event_name: t.event_name.trim(),
            classification: selectedClass,
            gender: athlete.gender || 'Pa',
            athlete_name: athlete.name,
            region: 'TIM KITA',
            time_display: t.time_display,
            time_seconds: sec,
            notes: `PB Time Trial (${t.test_type || 'Tes'})`
          });
        }
      });
    });

    return Array.from(bestMap.values());
  }, [athletes, tests, selectedClass]);

  // Gabungkan & kelompokkan per Nomor + Gender khusus klasifikasi terpilih
  const groupedData = useMemo(() => {
    const q = searchQuery.toLowerCase();

    const outsideEntries = comparisons
      .filter((c) => String(c.classification).toUpperCase() === String(selectedClass).toUpperCase())
      .map((c) => ({
        ...c,
        source: 'outside',
        time_seconds: parseTimeToSeconds(c.time_display) || Number(c.time_seconds)
      }));

    const combined = [...outsideEntries, ...ourBestEntries].filter((item) => {
      const matchGender = filterGender === 'Semua' || item.gender === filterGender;
      const matchEvent =
        selectedEvent === 'Semua' ||
        normalizeEventKey(item.event_name) === normalizeEventKey(selectedEvent);
      const matchSearch =
        !q ||
        item.athlete_name.toLowerCase().includes(q) ||
        String(item.region || '').toLowerCase().includes(q) ||
        item.event_name.toLowerCase().includes(q);
      return matchGender && matchEvent && matchSearch;
    });

    const groups = {};
    combined.forEach((item) => {
      const key = `${normalizeEventKey(item.event_name)}__${item.gender || 'Pa'}`;
      if (!groups[key]) {
        groups[key] = {
          key,
          event_name: item.event_name,
          classification: selectedClass,
          gender: item.gender || 'Pa',
          items: []
        };
      }
      groups[key].items.push(item);
    });

    return Object.values(groups)
      .map((group) => {
        const sortedItems = [...group.items].sort((a, b) => a.time_seconds - b.time_seconds);
        const fastest = sortedItems[0]?.time_seconds || 0;
        const rankedItems = sortedItems.map((item, idx) => ({
          ...item,
          rank: idx + 1,
          gap: item.time_seconds - fastest
        }));
        return {
          ...group,
          items: rankedItems,
          fastestTime: fastest,
          ourAthletes: rankedItems.filter((i) => i.source === 'ours')
        };
      })
      .sort((a, b) => a.event_name.localeCompare(b.event_name));
  }, [comparisons, ourBestEntries, selectedClass, filterGender, selectedEvent, searchQuery]);

  const activeClassInfo = sortedClassifications.find((c) => c.code === selectedClass);

  const handleSelectClass = (code) => {
    setSelectedClass(code);
    setSelectedEvent('Semua');
    setForm((prev) => ({ ...prev, classification: code }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const event_name = form.event_name.trim();
    const athlete_name = form.athlete_name.trim();
    const time_display = form.time_display.trim();
    if (!event_name || !athlete_name || !time_display) return;

    const payload = {
      event_name,
      classification: form.classification || selectedClass,
      gender: form.gender,
      athlete_name,
      region: form.region.trim().toUpperCase() || 'LUAR',
      time_display,
      time_seconds: parseTimeToSeconds(time_display),
      notes: form.notes.trim() || null
    };

    if (isEditing) {
      await onUpdateComparison(form.id, payload);
    } else {
      await onAddComparison(payload);
    }

    setForm((prev) => ({
      ...INITIAL_FORM,
      classification: selectedClass,
      event_name: prev.event_name,
      gender: prev.gender,
      region: prev.region
    }));
  };

  const handleEditClick = (item) => {
    setForm({
      id: item.id,
      event_name: item.event_name,
      classification: item.classification,
      gender: item.gender || 'Pa',
      athlete_name: item.athlete_name,
      region: item.region || '',
      time_display: item.time_display,
      notes: item.notes || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Trophy className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Komper & Probability — {selectedClass}
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                {activeClassInfo?.description
                  ? `Khusus kelas ${selectedClass} (${activeClassInfo.description}) • Atlet Kita vs Atlet Luar`
                  : `Analisis perbandingan waktu, grafik interaktif, peluang menang (%), dan rekomendasi latihan.`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:min-w-[260px]">
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-sky-100">Nomor Lomba</p>
              <p className="text-2xl font-black text-white mt-0.5">{groupedData.length}</p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-amber-300">Atlet Kita</p>
              <p className="text-2xl font-black text-white mt-0.5">
                {athletes.filter((a) => String(a.classification).toUpperCase() === selectedClass).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PILIHAN KLASIFIKASI (S3 - S14) — RAPI GRID */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm">
        <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2.5 px-1">
          Pilih Klasifikasi Khusus
        </p>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2">
          {sortedClassifications.map((c) => {
            const active = selectedClass === c.code;
            return (
              <button
                key={c.id || c.code}
                type="button"
                onClick={() => handleSelectClass(c.code)}
                className={`py-2.5 px-2 rounded-xl text-xs font-black border text-center transition cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:text-sky-700 hover:border-sky-200'
                }`}
              >
                {c.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* FORM TAMBAH / EDIT ATLET LUAR (PESAING) */}
      <form
        onSubmit={handleSubmit}
        className={`bg-white border border-slate-200 border-t-4 ${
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
                {isEditing ? 'Edit Data Atlet Luar' : `Tambah Data Atlet Luar (${selectedClass})`}
              </h3>
              <p className="text-xs text-slate-500">
                Atlet kita otomatis ditarik dari hasil Time Trial terbaik. Gunakan form ini untuk input waktu pesaing luar.
              </p>
            </div>
          </div>
          {isEditing && (
            <button
              type="button"
              onClick={() => setForm({ ...INITIAL_FORM, classification: selectedClass })}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold transition cursor-pointer"
            >
              <X className="w-4 h-4" />
              Batal
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
          <div className="lg:col-span-3">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Nomor Lomba</label>
            <input
              type="text"
              required
              value={form.event_name}
              onChange={(e) => setForm({ ...form, event_name: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
              placeholder="Contoh: 50 Gaya Bebas"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition cursor-pointer"
            >
              <option value="Pa">Putra (Pa)</option>
              <option value="Pi">Putri (Pi)</option>
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Atlet Luar</label>
            <input
              type="text"
              required
              value={form.athlete_name}
              onChange={(e) => setForm({ ...form, athlete_name: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
              placeholder="Nama pesaing"
            />
          </div>

          <div className="lg:col-span-1">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Daerah</label>
            <input
              type="text"
              required
              value={form.region}
              onChange={(e) => setForm({ ...form, region: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2.5 text-xs font-black uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
              placeholder="DKI"
            />
          </div>

          <div className="lg:col-span-1">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Waktu</label>
            <input
              type="text"
              required
              value={form.time_display}
              onChange={(e) => setForm({ ...form, time_display: e.target.value })}
              className="w-full min-h-[46px] bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2.5 text-xs font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white transition"
              placeholder="29.18"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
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

      {/* FILTER BAR & PILIHAN GAYA GRAFIK */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama atau daerah..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-52 min-h-[40px] pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
            />
          </div>

          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            className="min-h-[40px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:outline-none cursor-pointer"
          >
            {eventOptions.map((ev) => (
              <option key={ev} value={ev}>
                {ev === 'Semua' ? 'Semua Nomor' : ev}
              </option>
            ))}
          </select>

          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            className="min-h-[40px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="Semua">Semua Gender</option>
            <option value="Pa">Putra</option>
            <option value="Pi">Putri</option>
          </select>
        </div>

        {/* TOGGLE GAYA GRAFIK */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => setChartStyle('lane')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              chartStyle === 'lane' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
            Lintasan
          </button>
          <button
            type="button"
            onClick={() => setChartStyle('area')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              chartStyle === 'area' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Kurva
          </button>
          <button
            type="button"
            onClick={() => setChartStyle('column')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
              chartStyle === 'column' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Kolom
          </button>
        </div>
      </div>

      {/* KONTEN PER NOMOR LOMBA */}
      {groupedData.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-sm">
          <TrendingUp className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-black text-slate-800">
            Belum ada data untuk kelas {selectedClass}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Tambahkan data atlet luar lewat form di atas atau catat Time Trial atlet kelas {selectedClass}.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedData.map((group) => {
            const chartData = group.items.map((i) => ({
              name: `${i.athlete_name.split(' ')[0]} (${i.source === 'ours' ? 'Kita' : i.region})`,
              seconds: Number(i.time_seconds.toFixed(2)),
              source: i.source,
              display: i.time_display,
              rank: i.rank,
              gap: i.gap
            }));

            const minSec = Math.min(...group.items.map((i) => i.time_seconds));
            const maxSec = Math.max(...group.items.map((i) => i.time_seconds));
            const span = Math.max(maxSec - minSec, 0.5);

            return (
              <div
                key={group.key}
                className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden"
              >
                {/* HEADER NOMOR */}
                <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-black text-slate-900">{group.event_name}</h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${getClassificationBadgeColor(group.classification)}`}
                    >
                      <ShieldCheck className="w-3 h-3" />
                      {group.classification}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                        group.gender === 'Pi'
                          ? 'bg-pink-50 text-pink-700 border-pink-200'
                          : 'bg-sky-50 text-sky-700 border-sky-200'
                      }`}
                    >
                      {group.gender === 'Pi' ? 'Putri' : 'Putra'}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {group.items.length} atlet ({group.ourAthletes.length} atlet kita)
                  </span>
                </div>

                {/* VISUALISASI PERBANDINGAN WAKTU (3 MODE) */}
                <div className="p-4 sm:p-5 border-b border-slate-100">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      {chartStyle === 'lane' ? (
                        <Waves className="w-4 h-4 text-sky-600" />
                      ) : chartStyle === 'area' ? (
                        <Activity className="w-4 h-4 text-sky-600" />
                      ) : (
                        <BarChart3 className="w-4 h-4 text-sky-600" />
                      )}
                      <h4 className="text-sm font-black text-slate-900">
                        {chartStyle === 'lane'
                          ? 'Simulasi Lintasan Kolam (Posisi Finis)'
                          : chartStyle === 'area'
                          ? 'Kurva Perbandingan Catatan Waktu'
                          : 'Grafik Kolom Catatan Waktu'}
                      </h4>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                        Atlet Kita
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                        Atlet Luar
                      </span>
                    </div>
                  </div>

                  {/* MODE 1: SIMULASI LINTASAN KOLAM */}
                  {chartStyle === 'lane' && (
                    <div className="rounded-2xl border border-sky-200 bg-sky-50 overflow-hidden divide-y divide-sky-200/80">
                      {group.items.map((item) => {
                        const isOurs = item.source === 'ours';
                        const progress =
                          group.items.length === 1
                            ? 94
                            : Math.max(22, Math.round(94 - ((item.time_seconds - minSec) / span) * 66));

                        return (
                          <div
                            key={item.id}
                            className={`relative px-3.5 py-3 flex items-center gap-3 ${
                              isOurs ? 'bg-sky-100/80' : 'bg-sky-50/60'
                            }`}
                          >
                            <div
                              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                                isOurs
                                  ? 'bg-sky-600 text-white'
                                  : item.rank === 1
                                  ? 'bg-amber-400 text-slate-900'
                                  : 'bg-white text-slate-700 border border-sky-200'
                              }`}
                            >
                              {item.rank}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between text-xs mb-1.5">
                                <span className="font-black text-slate-900 truncate">
                                  {item.athlete_name}{' '}
                                  <span className={`font-bold ${isOurs ? 'text-sky-700' : 'text-slate-500'}`}>
                                    ({isOurs ? 'KITA' : item.region})
                                  </span>
                                </span>
                                <span className="font-black text-slate-900 shrink-0 ml-2">
                                  {item.time_display}{' '}
                                  {item.rank === 1 ? (
                                    <span className="text-[10px] text-emerald-600 font-extrabold">Tercepat</span>
                                  ) : (
                                    <span className="text-[10px] text-rose-600 font-extrabold">
                                      +{item.gap.toFixed(2)}s
                                    </span>
                                  )}
                                </span>
                              </div>

                              <div className="relative h-3 rounded-full bg-white/90 border border-sky-200 overflow-hidden">
                                <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-amber-400" />
                                <div
                                  className={`h-full rounded-full transition-all duration-700 ${
                                    isOurs ? 'bg-sky-600' : 'bg-slate-400'
                                  }`}
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* MODE 2: KURVA / AREA CHART */}
                  {chartStyle === 'area' && (
                    <div className="w-full h-60 sm:h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }}
                          />
                          <YAxis
                            domain={['dataMin - 2', 'dataMax + 2']}
                            tick={{ fontSize: 11, fill: '#64748b' }}
                            unit="s"
                          />
                          <Tooltip
                            formatter={(val, _n, props) => [`${props.payload.display} (${val} dtk)`, 'Waktu']}
                            contentStyle={{
                              borderRadius: '12px',
                              border: '1px solid #e2e8f0',
                              fontSize: '12px',
                              fontWeight: 700
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="seconds"
                            stroke="#0284c7"
                            strokeWidth={3}
                            fill="#bae6fd"
                            fillOpacity={0.55}
                            dot={(props) => {
                              const { cx, cy, payload } = props;
                              return (
                                <circle
                                  key={`dot-${payload.name}`}
                                  cx={cx}
                                  cy={cy}
                                  r={payload.source === 'ours' ? 7 : 5}
                                  fill={payload.source === 'ours' ? '#0284c7' : '#64748b'}
                                  stroke="#ffffff"
                                  strokeWidth={2}
                                />
                              );
                            }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {/* MODE 3: KOLOM VERTIKAL */}
                  {chartStyle === 'column' && (
                    <div className="w-full h-60 sm:h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 24, right: 16, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }}
                          />
                          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="s" />
                          <Tooltip
                            formatter={(val, _n, props) => [`${props.payload.display} (${val} dtk)`, 'Waktu']}
                            contentStyle={{
                              borderRadius: '12px',
                              border: '1px solid #e2e8f0',
                              fontSize: '12px',
                              fontWeight: 700
                            }}
                          />
                          <Bar dataKey="seconds" radius={[10, 10, 0, 0]} maxBarSize={54}>
                            {chartData.map((entry, idx) => (
                              <Cell
                                key={`col-${idx}`}
                                fill={entry.source === 'ours' ? '#0284c7' : '#94a3b8'}
                              />
                            ))}
                            <LabelList
                              dataKey="display"
                              position="top"
                              style={{ fontSize: '11px', fontWeight: 800, fill: '#0f172a' }}
                            />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* TAMPILAN KARTU RANKING UNTUK ANDROID (TANPA SCROLLBAR) */}
                <div className="divide-y divide-slate-100 border-b border-slate-100 lg:hidden">
                  {group.items.map((item) => {
                    const badge = getRankBadge(item.rank);
                    const isOurs = item.source === 'ours';
                    return (
                      <div
                        key={item.id}
                        className={`p-4 space-y-2.5 ${isOurs ? 'bg-sky-50/70' : 'bg-white'}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${badge.className}`}
                              >
                                {item.rank <= 3 && <Medal className={`w-3 h-3 ${badge.iconColor}`} />}
                                {badge.label}
                              </span>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                                  isOurs
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {item.region}
                              </span>
                            </div>
                            <p className="text-sm font-black text-slate-900 truncate">
                              {item.athlete_name}
                            </p>
                            {item.notes && (
                              <p className="text-[11px] text-slate-500 mt-0.5">{item.notes}</p>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-sm font-black text-slate-900">{item.time_display}</p>
                            <p className="text-[11px] font-bold mt-0.5">
                              {item.rank === 1 ? (
                                <span className="text-emerald-600">Tercepat</span>
                              ) : (
                                <span className="text-rose-600">+{item.gap.toFixed(2)} dtk</span>
                              )}
                            </p>
                          </div>
                        </div>

                        {!isOurs && (
                          <div className="flex items-center justify-end gap-1.5 pt-1">
                            <button
                              onClick={() => handleEditClick(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              onClick={() => onDeleteComparison(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* TABEL RANKING UNTUK DESKTOP */}
                <div className="hidden lg:block overflow-x-auto border-b border-slate-100">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-5">Rank</th>
                        <th className="py-3 px-4">Nama Atlet</th>
                        <th className="py-3 px-4">Asal</th>
                        <th className="py-3 px-4">Waktu</th>
                        <th className="py-3 px-4">Gap</th>
                        <th className="py-3 px-5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {group.items.map((item) => {
                        const badge = getRankBadge(item.rank);
                        const isOurs = item.source === 'ours';
                        return (
                          <tr
                            key={item.id}
                            className={isOurs ? 'bg-sky-50/70 hover:bg-sky-50' : 'hover:bg-slate-50'}
                          >
                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border ${badge.className}`}
                              >
                                {item.rank <= 3 && <Medal className={`w-3.5 h-3.5 ${badge.iconColor}`} />}
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">{item.athlete_name}</span>
                                {isOurs && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-600 text-white">
                                    KITA
                                  </span>
                                )}
                              </div>
                              {item.notes && <p className="text-[11px] text-slate-500">{item.notes}</p>}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-black border ${
                                  isOurs
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {item.region}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-black text-slate-900 whitespace-nowrap">
                              {item.time_display}
                            </td>
                            <td className="py-3.5 px-4 font-bold whitespace-nowrap">
                              {item.rank === 1 ? (
                                <span className="text-emerald-600">Tercepat</span>
                              ) : (
                                <span className="text-rose-600">+{item.gap.toFixed(2)} dtk</span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 text-right whitespace-nowrap">
                              {isOurs ? (
                                <span className="text-[11px] font-bold text-sky-600">Otomatis PB</span>
                              ) : (
                                <div className="inline-flex gap-1.5">
                                  <button
                                    onClick={() => handleEditClick(item)}
                                    className="p-2 rounded-lg bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-700 cursor-pointer"
                                    title="Edit"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => onDeleteComparison(item.id)}
                                    className="p-2 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                    title="Hapus"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* ANALISIS PROBABILITY (%) & REKOMENDASI SESI LATIHAN */}
                <div className="p-4 sm:p-5 bg-slate-50/50 space-y-4">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-sky-600" />
                    <h4 className="text-sm font-black text-slate-900">
                      Analisis Peluang (%) & Rekomendasi Latihan Khusus Atlet Kita
                    </h4>
                  </div>

                  {group.ourAthletes.length === 0 ? (
                    <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Belum ada catatan Time Trial atlet kita di nomor {group.event_name} ({selectedClass}). Tambahkan lewat menu Hasil Time Trial agar persentase peluang muncul otomatis.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {group.ourAthletes.map((our) => {
                        const prob = calculateWinProbability(our.rank, our.gap, group.items.length);
                        const rec = getTrainingRecommendation(group.event_name, our.gap);
                        const barColor =
                          prob.tone === 'emerald'
                            ? 'bg-emerald-500'
                            : prob.tone === 'sky'
                            ? 'bg-sky-600'
                            : prob.tone === 'amber'
                            ? 'bg-amber-500'
                            : 'bg-rose-500';
                        const badgeText =
                          prob.tone === 'emerald'
                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                            : prob.tone === 'sky'
                            ? 'text-sky-700 bg-sky-50 border-sky-200'
                            : prob.tone === 'amber'
                            ? 'text-amber-700 bg-amber-50 border-amber-200'
                            : 'text-rose-700 bg-rose-50 border-rose-200';

                        return (
                          <div
                            key={our.id}
                            className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                                  <Users className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="text-sm font-black text-slate-900">{our.athlete_name}</p>
                                  <p className="text-[11px] font-bold text-slate-500">
                                    PB: {our.time_display} • Rank #{our.rank}{' '}
                                    {our.gap > 0 ? `(tertinggal +${our.gap.toFixed(2)} dtk)` : '(tercepat)'}
                                  </p>
                                </div>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-xs font-black border shrink-0 ${badgeText}`}>
                                {prob.percent}%
                              </span>
                            </div>

                            {/* PROGRESS BAR PROBABILITY */}
                            <div>
                              <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                                <span className="text-slate-600">{prob.status}</span>
                                <span className="text-slate-800">{prob.percent}% Peluang</span>
                              </div>
                              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                                  style={{ width: `${prob.percent}%` }}
                                />
                              </div>
                            </div>

                            {/* REKOMENDASI SESI LATIHAN */}
                            <div className="pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 mb-1.5">
                                <Dumbbell className="w-3.5 h-3.5 text-sky-600" />
                                Fokus Latihan: {rec.focus}
                              </div>
                              <ul className="space-y-1">
                                {rec.sessions.map((s, idx) => (
                                  <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                                    <span className="text-sky-600 font-black">•</span>
                                    <span>{s}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}