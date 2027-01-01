import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  CalendarRange, Upload, Download, Search, Trophy,
  ShieldCheck, Medal, BarChart3, Waves, Activity,
  Target, Users, AlertCircle, Trash2, CheckCircle2,
  FileSpreadsheet, GitCompare, Sparkles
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
import {
  parseTimeToSeconds,
  downloadAnnualProbabilityTemplate,
  parseAnnualProbabilityCSV
} from '../utils/annualProbabilityTemplate';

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

export default function AnnualProbabilityTab({
  annualProbabilities = [],
  classifications = [],
  athletes = [],
  tests = [],
  onBulkImport,
  onDeleteAnnualProbability,
  onShowAlert
}) {
  const fileInputRef = useRef(null);

  const sortedClassifications = useMemo(() => {
    const base = classifications.length > 0
      ? [...classifications]
      : ['S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14'].map((code) => ({
          id: code,
          code
        }));
    return base.sort((a, b) =>
      String(a.code).localeCompare(String(b.code), undefined, { numeric: true, sensitivity: 'base' })
    );
  }, [classifications]);

  const availableYears = useMemo(() => {
    const set = new Set(annualProbabilities.map((d) => Number(d.year)).filter(Boolean));
    const sorted = Array.from(set).sort((a, b) => b - a);
    return sorted.length > 0 ? sorted : [new Date().getFullYear()];
  }, [annualProbabilities]);

  // Multi-select tahun
  const [selectedYears, setSelectedYears] = useState([availableYears[0] || new Date().getFullYear()]);
  const [selectedClass, setSelectedClass] = useState('Semua');
  const [filterGender, setFilterGender] = useState('Semua');
  const [selectedEvent, setSelectedEvent] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [chartStyle, setChartStyle] = useState('lane');
  const [importing, setImporting] = useState(false);

  // State khusus agar data komparasi baru muncul SETELAH tombol "Komparasi" diklik
  const [hasCompared, setHasCompared] = useState(false);
  const [comparedYears, setComparedYears] = useState([]);

  useEffect(() => {
    setSelectedYears((prev) => {
      const valid = prev.filter((y) => availableYears.includes(Number(y)));
      return valid.length > 0 ? valid : [availableYears[0]];
    });
  }, [availableYears]);

  const activeYears = useMemo(() => {
    const valid = (hasCompared && comparedYears.length > 0 ? comparedYears : selectedYears).filter((y) =>
      availableYears.includes(Number(y))
    );
    return (valid.length > 0 ? valid : [availableYears[0]]).sort((a, b) => a - b);
  }, [hasCompared, comparedYears, selectedYears, availableYears]);

  const activeYearsLabel = useMemo(() => {
    if (activeYears.length === availableYears.length && availableYears.length > 1) {
      return `${activeYears[0]}–${activeYears[activeYears.length - 1]} (Semua)`;
    }
    if (activeYears.length === 1) return `${activeYears[0]}`;
    return activeYears.join(', ');
  }, [activeYears, availableYears]);

  const toggleYear = (yr) => {
    const numYear = Number(yr);
    setSelectedEvent('Semua');
    setSelectedYears((prev) => {
      const exists = prev.includes(numYear);
      if (exists) {
        if (prev.length === 1) return prev;
        return prev.filter((y) => y !== numYear);
      }
      return [...prev, numYear].sort((a, b) => a - b);
    });
  };

  const handleSelectAllYears = () => {
    setSelectedEvent('Semua');
    setSelectedYears([...availableYears].sort((a, b) => a - b));
  };

  const handleRunCompare = () => {
    if (selectedYears.length === 0) {
      onShowAlert?.('warning', 'Pilih minimal **1 tahun** terlebih dahulu.', 'Belum Ada Tahun Dipilih');
      return;
    }
    setComparedYears([...selectedYears].sort((a, b) => a - b));
    setHasCompared(true);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const text = await file.text();
      const { rows, error } = parseAnnualProbabilityCSV(text);

      if (error) {
        onShowAlert?.('warning', error, 'Import Gagal');
        return;
      }

      await onBulkImport(rows);
      const importedYears = Array.from(new Set(rows.map((r) => Number(r.year)).filter(Boolean))).sort((a, b) => a - b);
      if (importedYears.length > 0) {
        setSelectedYears(importedYears);
        setComparedYears(importedYears);
        setHasCompared(true);
      }
    } catch (err) {
      onShowAlert?.('error', err.message || 'Gagal membaca file.', 'Import Error');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Data tahun yang sedang dipilih (untuk dropdown nomor lomba)
  const previewYearData = useMemo(() => {
    const yearSet = new Set(selectedYears.map(Number));
    return annualProbabilities.filter((d) => yearSet.has(Number(d.year)));
  }, [annualProbabilities, selectedYears]);

  // Data tahun yang sudah diklik "Komparasi"
  const yearData = useMemo(() => {
    const yearSet = new Set(activeYears.map(Number));
    return annualProbabilities.filter((d) => yearSet.has(Number(d.year)));
  }, [annualProbabilities, activeYears]);

  const eventOptions = useMemo(() => {
    const set = new Set();
    previewYearData
      .filter((d) => selectedClass === 'Semua' || String(d.classification).toUpperCase() === selectedClass)
      .forEach((d) => d.event_name && set.add(d.event_name.trim()));
    return ['Semua', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [previewYearData, selectedClass]);

  const ourBestEntries = useMemo(() => {
    const bestMap = new Map();
    athletes.forEach((athlete) => {
      const cls = String(athlete.classification || '').toUpperCase();
      if (selectedClass !== 'Semua' && cls !== selectedClass) return;

      const athleteTests = tests.filter(
        (t) =>
          String(t.athlete_id) === String(athlete.id) &&
          (parseTimeToSeconds(t.time_display) > 0 || Number(t.time_seconds) > 0)
      );

      athleteTests.forEach((t) => {
        const sec = parseTimeToSeconds(t.time_display) || Number(t.time_seconds);
        const key = `${athlete.id}__${normalizeEventKey(t.event_name)}`;
        const existing = bestMap.get(key);
        if (!existing || sec < existing.time_seconds) {
          bestMap.set(key, {
            id: `ours-${t.id}`,
            source: 'ours',
            year: 'PB',
            competition: 'PB Tim Kita',
            event_name: t.event_name.trim(),
            classification: cls,
            gender: athlete.gender || 'Pa',
            athlete_name: athlete.name,
            region: 'TIM KITA',
            time_display: t.time_display,
            time_seconds: sec,
            notes: `Rekor Terbaik (${t.test_type || 'Time Trial'})`
          });
        }
      });
    });
    return Array.from(bestMap.values());
  }, [athletes, tests, selectedClass]);

  // Hitung grup data gabungan + RINCIAN PER TAHUN (Emas 2024 vs Emas 2025 vs Probability masing-masing)
  const groupedData = useMemo(() => {
    if (!hasCompared) return [];
    const q = searchQuery.toLowerCase();

    const outsideEntries = yearData
      .filter((d) => selectedClass === 'Semua' || String(d.classification).toUpperCase() === selectedClass)
      .map((d) => ({
        ...d,
        source: 'outside',
        time_seconds: parseTimeToSeconds(d.time_display) || Number(d.time_seconds)
      }));

    const existingGroupKeys = new Set(
      outsideEntries.map(
        (o) => `${normalizeEventKey(o.event_name)}__${String(o.classification).toUpperCase()}__${o.gender || 'Pa'}`
      )
    );

    const matchingOurs = ourBestEntries.filter((o) =>
      existingGroupKeys.has(
        `${normalizeEventKey(o.event_name)}__${String(o.classification).toUpperCase()}__${o.gender || 'Pa'}`
      )
    );

    const combined = [...outsideEntries, ...matchingOurs].filter((item) => {
      const matchGender = filterGender === 'Semua' || item.gender === filterGender;
      const matchEvent =
        selectedEvent === 'Semua' ||
        normalizeEventKey(item.event_name) === normalizeEventKey(selectedEvent);
      const matchSearch =
        !q ||
        item.athlete_name.toLowerCase().includes(q) ||
        String(item.region || '').toLowerCase().includes(q) ||
        String(item.competition || '').toLowerCase().includes(q) ||
        String(item.year || '').toLowerCase().includes(q) ||
        item.event_name.toLowerCase().includes(q);
      return matchGender && matchEvent && matchSearch;
    });

    const groups = {};
    combined.forEach((item) => {
      const cls = String(item.classification || '').toUpperCase();
      const key = `${normalizeEventKey(item.event_name)}__${cls}__${item.gender || 'Pa'}`;
      if (!groups[key]) {
        groups[key] = {
          key,
          event_name: item.event_name,
          classification: cls,
          gender: item.gender || 'Pa',
          competitions: new Set(),
          items: []
        };
      }
      if (item.source === 'outside' && item.competition) {
        groups[key].competitions.add(item.competition);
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

        const outsideOnly = rankedItems.filter((i) => i.source === 'outside');
        const ourAthletes = rankedItems.filter((i) => i.source === 'ours');

        // Rincian PER TAHUN: Emas di tahun tersebut + Probability tiap atlet kita vs tahun tersebut
        const yearsInGroup = Array.from(new Set(outsideOnly.map((i) => Number(i.year)))).sort((a, b) => a - b);
        const yearlyBreakdown = yearsInGroup.map((yr) => {
          const yrEntries = outsideOnly
            .filter((i) => Number(i.year) === yr)
            .sort((a, b) => a.time_seconds - b.time_seconds);
          const gold = yrEntries[0] || null;

          const ourProbsForYear = ourAthletes.map((our) => {
            const combinedForYear = [...yrEntries, our].sort((a, b) => a.time_seconds - b.time_seconds);
            const yrFastest = combinedForYear[0]?.time_seconds || our.time_seconds;
            const rankInYear = combinedForYear.findIndex((x) => x.id === our.id) + 1;
            const gapInYear = our.time_seconds - yrFastest;
            const prob = calculateWinProbability(rankInYear, gapInYear, combinedForYear.length);
            return {
              athlete_id: our.id,
              athlete_name: our.athlete_name,
              time_display: our.time_display,
              rank: rankInYear,
              gap: gapInYear,
              ...prob
            };
          });

          return {
            year: yr,
            gold,
            totalParticipants: yrEntries.length,
            ourProbs: ourProbsForYear
          };
        });

        const compList = Array.from(group.competitions);
        return {
          ...group,
          competition: compList.length > 0 ? compList.join(' • ') : null,
          items: rankedItems,
          fastestTime: fastest,
          ourAthletes,
          yearlyBreakdown
        };
      })
      .sort((a, b) => a.event_name.localeCompare(b.event_name));
  }, [hasCompared, yearData, ourBestEntries, selectedClass, filterGender, selectedEvent, searchQuery]);

  return (
    <div className="space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <CalendarRange className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <CalendarRange className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white">
                Probability Tahunan {hasCompared ? `— ${activeYearsLabel}` : ''}
              </h2>
              <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
                Pilih beberapa tahun, filter kelas &amp; nomor, lalu klik <strong>Komparasi</strong> untuk melihat perbandingan peraih emas dan probability per tahun.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => downloadAnnualProbabilityTemplate()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 border border-sky-500 text-white text-xs font-black transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Template Excel
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xls,text/csv,application/vnd.ms-excel"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition cursor-pointer disabled:opacity-60"
            >
              <Upload className="w-4 h-4" />
              {importing ? 'Mengimport...' : 'Import Data'}
            </button>
          </div>
        </div>
      </div>

      {/* LANGKAH 1: PILIH MULTI-TAHUN & TOMBOL KOMPARASI */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mr-1">
            Pilih Tahun:
          </span>

          {availableYears.length > 1 && (
            <button
              type="button"
              onClick={handleSelectAllYears}
              className={`px-3.5 py-2 rounded-xl text-xs font-black border transition cursor-pointer ${
                selectedYears.length === availableYears.length
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Semua
            </button>
          )}

          {availableYears.map((yr) => {
            const active = selectedYears.includes(Number(yr));
            return (
              <button
                key={yr}
                type="button"
                onClick={() => toggleYear(yr)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black border transition cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                {yr}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleRunCompare}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black shadow-sm transition cursor-pointer shrink-0"
        >
          <GitCompare className="w-4 h-4" />
          Komparasi ({selectedYears.length} Tahun)
        </button>
      </div>

      {/* GRID KLASIFIKASI */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm">
        <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider mb-2.5 px-1">
          Filter Klasifikasi
        </p>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedClass('Semua');
              setSelectedEvent('Semua');
            }}
            className={`py-2 px-2 rounded-xl text-xs font-black border text-center transition cursor-pointer ${
              selectedClass === 'Semua'
                ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            Semua
          </button>
          {sortedClassifications.map((c) => {
            const active = selectedClass === c.code;
            return (
              <button
                key={c.id || c.code}
                type="button"
                onClick={() => {
                  setSelectedClass(c.code);
                  setSelectedEvent('Semua');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-black border text-center transition cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                {c.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTER BAR & GAYA GRAFIK */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, daerah, tahun, atau kejuaraan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 min-h-[40px] pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 focus:bg-white"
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

      {/* KONDISI AWAL SEBELUM KLIK TOMBOL KOMPARASI */}
      {!hasCompared ? (
        <div className="bg-white border-2 border-dashed border-sky-200 rounded-3xl p-12 text-center shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
            <GitCompare className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900">
              Siap Membandingkan {selectedYears.length} Tahun Terpilih
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Tahun aktif: <strong>{selectedYears.join(', ')}</strong>. Klik tombol hijau di bawah untuk memunculkan perbandingan peraih emas dan probability tiap tahunnya.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunCompare}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black shadow-sm transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Tampilkan Hasil Komparasi
          </button>
        </div>
      ) : groupedData.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-sm space-y-3">
          <Trophy className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-black text-slate-800">
            Belum ada data arsip untuk {activeYearsLabel}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Klik <strong>Template Excel</strong> untuk mengunduh format file rapi siap Excel, isi datanya, lalu klik <strong>Import Data</strong>.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedData.map((group) => {
            const chartData = group.items.map((i) => ({
              name: `${i.athlete_name.split(' ')[0]} (${i.source === 'ours' ? 'Kita' : `${i.region} '${String(i.year).slice(-2)}`})`,
              seconds: Number(i.time_seconds.toFixed(2)),
              source: i.source,
              display: i.time_display
            }));
            const minSec = Math.min(...group.items.map((i) => i.time_seconds));
            const maxSec = Math.max(...group.items.map((i) => i.time_seconds));
            const span = Math.max(maxSec - minSec, 0.5);

            return (
              <div
                key={group.key}
                className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden"
              >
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
                    {group.competition && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-slate-600 border border-slate-200 max-w-xs truncate">
                        <CheckCircle2 className="w-3 h-3 text-sky-600 shrink-0" />
                        <span className="truncate">{group.competition}</span>
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {activeYearsLabel} • {group.items.length} atlet ({group.ourAthletes.length} atlet kita)
                  </span>
                </div>

                {/* RINGKASAN PERBANDINGAN EMAS & PROBABILITY PER TAHUN */}
                {group.yearlyBreakdown.length > 0 && (
                  <div className="p-4 sm:p-5 bg-sky-50/40 border-b border-slate-200 space-y-3">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      <h4 className="text-sm font-black text-slate-900">
                        Perbandingan Peraih Emas &amp; Probability Per Tahun
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {group.yearlyBreakdown.map((yb) => (
                        <div
                          key={yb.year}
                          className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-black">
                              Tahun {yb.year}
                            </span>
                            <span className="text-[11px] font-bold text-slate-500">
                              {yb.totalParticipants} data arsip
                            </span>
                          </div>

                          {yb.gold && (
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[10px] font-extrabold text-amber-700 uppercase">
                                  Emas {yb.year}
                                </p>
                                <p className="text-xs font-black text-slate-900 truncate">
                                  {yb.gold.athlete_name} ({yb.gold.region})
                                </p>
                              </div>
                              <span className="text-sm font-black text-amber-700 shrink-0">
                                {yb.gold.time_display}
                              </span>
                            </div>
                          )}

                          {yb.ourProbs.length === 0 ? (
                            <p className="text-[11px] font-semibold text-slate-400">
                              Belum ada PB atlet kita di nomor ini.
                            </p>
                          ) : (
                            <div className="space-y-2 pt-1">
                              {yb.ourProbs.map((op) => {
                                const barColor =
                                  op.tone === 'emerald'
                                    ? 'bg-emerald-500'
                                    : op.tone === 'sky'
                                    ? 'bg-sky-600'
                                    : op.tone === 'amber'
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500';
                                return (
                                  <div key={op.athlete_id} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-bold text-slate-800 truncate">
                                        {op.athlete_name} ({op.time_display})
                                      </span>
                                      <span className="font-black text-sky-700 shrink-0 ml-2">
                                        {op.percent}%
                                      </span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                      <div
                                        className={`h-full rounded-full ${barColor}`}
                                        style={{ width: `${op.percent}%` }}
                                      />
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-500">
                                      Rank #{op.rank} • {op.status}
                                    </p>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* VISUALISASI GRAFIK */}
                <div className="p-4 sm:p-5 border-b border-slate-100">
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
                            className={`px-3.5 py-3 flex items-center gap-3 ${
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
                                    ({isOurs ? 'KITA' : `${item.region} • ${item.year}`})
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

                  {chartStyle === 'area' && (
                    <div className="w-full h-56 sm:h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }} />
                          <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 11, fill: '#64748b' }} unit="s" />
                          <Tooltip
                            formatter={(val, _n, props) => [`${props.payload.display} (${val} dtk)`, 'Waktu']}
                            contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px', fontWeight: 700 }}
                          />
                          <Area
                            type="monotone"
                            dataKey="seconds"
                            stroke="#0284c7"
                            strokeWidth={3}
                            fill="#bae6fd"
                            fillOpacity={0.55}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                  {chartStyle === 'column' && (
                    <div className="w-full h-56 sm:h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} margin={{ top: 24, right: 16, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                          <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }} />
                          <YAxis tick={{ fontSize: 11, fill: '#64748b' }} unit="s" />
                          <Tooltip
                            formatter={(val, _n, props) => [`${props.payload.display} (${val} dtk)`, 'Waktu']}
                            contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px', fontWeight: 700 }}
                          />
                          <Bar dataKey="seconds" radius={[10, 10, 0, 0]} maxBarSize={54}>
                            {chartData.map((entry, idx) => (
                              <Cell key={`col-${idx}`} fill={entry.source === 'ours' ? '#0284c7' : '#94a3b8'} />
                            ))}
                            <LabelList dataKey="display" position="top" style={{ fontSize: '11px', fontWeight: 800, fill: '#0f172a' }} />
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* KARTU RANKING ANDROID */}
                <div className="divide-y divide-slate-100 border-b border-slate-100 lg:hidden">
                  {group.items.map((item) => {
                    const badge = getRankBadge(item.rank);
                    const isOurs = item.source === 'ours';
                    return (
                      <div key={item.id} className={`p-4 space-y-2 ${isOurs ? 'bg-sky-50/70' : 'bg-white'}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${badge.className}`}>
                                {item.rank <= 3 && <Medal className={`w-3 h-3 ${badge.iconColor}`} />}
                                {badge.label}
                              </span>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-black border ${isOurs ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                                {item.region}
                              </span>
                              {!isOurs && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-black bg-sky-50 text-sky-700 border border-sky-200">
                                  {item.year}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-black text-slate-900 truncate">{item.athlete_name}</p>
                            {item.notes && <p className="text-[11px] text-slate-500">{item.notes}</p>}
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
                          <div className="flex justify-end pt-1">
                            <button
                              onClick={() => onDeleteAnnualProbability(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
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

                {/* TABEL RANKING DESKTOP */}
                <div className="hidden lg:block overflow-x-auto border-b border-slate-100">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-5">Rank</th>
                        <th className="py-3 px-4">Tahun</th>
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
                          <tr key={item.id} className={isOurs ? 'bg-sky-50/70 hover:bg-sky-50' : 'hover:bg-slate-50'}>
                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border ${badge.className}`}>
                                {item.rank <= 3 && <Medal className={`w-3.5 h-3.5 ${badge.iconColor}`} />}
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-black border ${isOurs ? 'bg-sky-600 text-white border-sky-600' : 'bg-sky-50 text-sky-700 border-sky-200'}`}>
                                {isOurs ? 'PB' : item.year}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">{item.athlete_name}</span>
                                {isOurs && <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-600 text-white">KITA</span>}
                              </div>
                              {item.notes && <p className="text-[11px] text-slate-500">{item.notes}</p>}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-black border ${isOurs ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                                {item.region}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-black text-slate-900 whitespace-nowrap">{item.time_display}</td>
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
                                <button
                                  onClick={() => onDeleteAnnualProbability(item.id)}
                                  className="p-2 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                  title="Hapus"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* ESTIMASI PROBABILITY GABUNGAN */}
                <div className="p-4 sm:p-5 bg-slate-50/50 space-y-3">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-sky-600" />
                    <h4 className="text-sm font-black text-slate-900">
                      Estimasi Probability Gabungan vs {activeYearsLabel}
                    </h4>
                  </div>

                  {group.ourAthletes.length === 0 ? (
                    <div className="flex items-center gap-2 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Belum ada catatan PB atlet kita di nomor {group.event_name} kelas {group.classification}.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      {group.ourAthletes.map((our) => {
                        const prob = calculateWinProbability(our.rank, our.gap, group.items.length);
                        const barColor =
                          prob.tone === 'emerald'
                            ? 'bg-emerald-500'
                            : prob.tone === 'sky'
                            ? 'bg-sky-600'
                            : prob.tone === 'amber'
                            ? 'bg-amber-500'
                            : 'bg-rose-500';
                        return (
                          <div key={our.id} className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                                  <Users className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="text-sm font-black text-slate-900">{our.athlete_name}</p>
                                  <p className="text-[11px] font-bold text-slate-500">
                                    PB: {our.time_display} • Rank #{our.rank} dari {group.items.length} data {our.gap > 0 ? `(+${our.gap.toFixed(2)}s)` : '(tercepat)'}
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm font-black text-sky-700">{prob.percent}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${prob.percent}%` }} />
                            </div>
                            <p className="text-[11px] font-bold text-slate-600">{prob.status}</p>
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