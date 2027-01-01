import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  CalendarRange, Upload, Download, Search, Trophy,
  ShieldCheck, Medal, BarChart3, Waves, Activity,
  Target, Users, AlertCircle, Trash2, CheckCircle2,
  GitCompare, Sparkles, TrendingUp, TrendingDown, Minus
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
import { getSavedCoachTeams } from './ProfileTab';

const ATHLETE_COLORS = [
  '#f59e0b', // amber
  '#10b981', // emerald
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f97316', // orange
  '#14b8a6', // teal
  '#6366f1', // indigo
  '#ef4444', // red
  '#84cc16', // lime
  '#06b6d4', // cyan
  '#d946ef', // fuchsia
  '#64748b'  // slate
];

const OUR_COLOR = '#0284c7'; // Biru khas atlet kita

function getAthleteBarColor(isOurs, idx) {
  if (isOurs) return OUR_COLOR;
  return ATHLETE_COLORS[idx % ATHLETE_COLORS.length];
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
  let s = String(name || '').trim().toLowerCase();
  s = s.replace(/(\d+)\s*(?:m|meter)\b/g, '$1');
  s = s.replace(/\b(putra|putri|pa|pi|men|women|boys|girls)\b/g, '');
  s = s
    .replace(/\bfreestyle\b|\bfree\b|\bfr\b|\bgaya bebas\b|\bbebas\b/g, 'bebas')
    .replace(/\bbackstroke\b|\bback\b|\bbk\b|\bgaya punggung\b|\bpunggung\b/g, 'punggung')
    .replace(/\bbreaststroke\b|\bbreast\b|\bbr\b|\bgaya dada\b|\bdada\b/g, 'dada')
    .replace(/\bbutterfly\b|\bfly\b|\bfl\b|\bgaya kupu-kupu\b|\bgaya kupu kupu\b|\bgaya kupu\b|\bkupu-kupu\b|\bkupu kupu\b|\bkupu\b/g, 'kupu')
    .replace(/\bindividual medley\b|\bmedley\b|\bim\b|\bgaya ganti\b|\bganti\b/g, 'ganti');
  s = s.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  return s;
}

function normalizeGender(val) {
  const g = String(val || '').trim().toLowerCase();
  if (['pi', 'putri', 'p', 'w', 'f', 'female', 'wanita', 'perempuan'].includes(g)) return 'Pi';
  return 'Pa';
}

function normalizeKey(str) {
  return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function formatUpperName(name) {
  return String(name || '').trim().toUpperCase();
}

function isRegionInCoachTeams(region, coachTeams) {
  const reg = normalizeKey(region);
  if (!reg || !coachTeams.length) return false;
  return coachTeams.some(
    (team) => team && (reg === team || reg.includes(team) || team.includes(reg))
  );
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
  onDeleteAnnualByYear,
  onShowAlert
}) {
  const fileInputRef = useRef(null);

  const coachTeams = useMemo(() => {
    return getSavedCoachTeams().map((t) => normalizeKey(t)).filter(Boolean);
  }, []);

  // Set berisi semua nama atlet yang ada di database kita
  const ourAthleteKeys = useMemo(() => {
    return new Set(athletes.map((a) => normalizeKey(a.name)).filter(Boolean));
  }, [athletes]);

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

  const [selectedYears, setSelectedYears] = useState([availableYears[0] || new Date().getFullYear()]);
  const [selectedClass, setSelectedClass] = useState('Semua');
  const [filterGender, setFilterGender] = useState('Semua');
  const [selectedEvent, setSelectedEvent] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [chartStyle, setChartStyle] = useState('lane');
  const [importing, setImporting] = useState(false);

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
    return activeYears.join('–');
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

      const normalizedRows = rows.map((r) => ({
        ...r,
        athlete_name: formatUpperName(r.athlete_name),
        region: formatUpperName(r.region)
      }));

      await onBulkImport(normalizedRows);
      const importedYears = Array.from(new Set(normalizedRows.map((r) => Number(r.year)).filter(Boolean))).sort((a, b) => a - b);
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

  const previewYearData = useMemo(() => {
    const yearSet = new Set(selectedYears.map(Number));
    return annualProbabilities.filter((d) => yearSet.has(Number(d.year)));
  }, [annualProbabilities, selectedYears]);

  const yearData = useMemo(() => {
    const yearSet = new Set(activeYears.map(Number));
    return annualProbabilities.filter((d) => yearSet.has(Number(d.year)));
  }, [annualProbabilities, activeYears]);

  const eventOptions = useMemo(() => {
    const map = new Map();
    previewYearData
      .filter((d) => selectedClass === 'Semua' || String(d.classification).trim().toUpperCase() === selectedClass)
      .forEach((d) => {
        if (!d.event_name) return;
        const normKey = normalizeEventKey(d.event_name);
        if (!map.has(normKey)) {
          map.set(normKey, d.event_name.trim());
        }
      });
    return ['Semua', ...Array.from(map.values()).sort((a, b) => a.localeCompare(b))];
  }, [previewYearData, selectedClass]);

  const ourBestEntries = useMemo(() => {
    const bestMap = new Map();
    athletes.forEach((athlete) => {
      const cls = String(athlete.classification || '').trim().toUpperCase();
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
            isOurs: true,
            year: 'PB',
            competition: 'PB Tim Kita',
            event_name: t.event_name.trim(),
            classification: cls,
            gender: normalizeGender(athlete.gender),
            athlete_name: formatUpperName(athlete.name),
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

  const groupedData = useMemo(() => {
    if (!hasCompared) return [];
    const q = searchQuery.toLowerCase();

    const outsideEntries = yearData
      .filter((d) => selectedClass === 'Semua' || String(d.classification).trim().toUpperCase() === selectedClass)
      .map((d) => {
        const isInOurDb = ourAthleteKeys.has(normalizeKey(d.athlete_name));
        const isFromCoachTeam = isRegionInCoachTeams(d.region, coachTeams);
        return {
          ...d,
          athlete_name: formatUpperName(d.athlete_name),
          region: formatUpperName(d.region),
          classification: String(d.classification || '').trim().toUpperCase(),
          gender: normalizeGender(d.gender),
          source: 'outside',
          isOurs: isInOurDb || isFromCoachTeam,
          time_seconds: parseTimeToSeconds(d.time_display) || Number(d.time_seconds)
        };
      });

    const existingGroupKeys = new Set(
      outsideEntries.map(
        (o) => `${normalizeEventKey(o.event_name)}__${o.classification}__${o.gender}`
      )
    );

    const matchingOurs = ourBestEntries.filter((o) =>
      existingGroupKeys.has(
        `${normalizeEventKey(o.event_name)}__${o.classification}__${o.gender}`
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
      const cls = String(item.classification || '').trim().toUpperCase();
      const gender = normalizeGender(item.gender);
      const key = `${normalizeEventKey(item.event_name)}__${cls}__${gender}`;
      if (!groups[key]) {
        groups[key] = {
          key,
          event_name: item.event_name,
          classification: cls,
          gender,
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
        const outsideRaw = group.items.filter((i) => i.source === 'outside');
        const ourAthletesRaw = group.items.filter((i) => i.source === 'ours');

        const bestByAthleteMap = new Map();
        outsideRaw.forEach((entry) => {
          const aKey = normalizeKey(entry.athlete_name);
          if (!aKey) return;
          if (!bestByAthleteMap.has(aKey)) {
            bestByAthleteMap.set(aKey, {
              best: entry,
              byYear: new Map()
            });
          }
          const rec = bestByAthleteMap.get(aKey);
          const yr = Number(entry.year);
          const existingYr = rec.byYear.get(yr);
          if (!existingYr || entry.time_seconds < existingYr.time_seconds) {
            rec.byYear.set(yr, entry);
          }
          if (entry.time_seconds < rec.best.time_seconds) {
            rec.best = entry;
          }
        });

        const dedupedOutside = Array.from(bestByAthleteMap.values()).map((rec) => {
          const sortedHistory = Array.from(rec.byYear.entries())
            .sort((a, b) => a[0] - b[0])
            .map(([year, e]) => ({
              year,
              time_display: e.time_display,
              time_seconds: e.time_seconds
            }));

          let trend = null;
          if (sortedHistory.length >= 2) {
            const first = sortedHistory[0];
            const latest = sortedHistory[sortedHistory.length - 1];
            const diff = latest.time_seconds - first.time_seconds;
            trend = {
              first,
              latest,
              diff,
              pctChange: first.time_seconds > 0 ? Math.abs((diff / first.time_seconds) * 100) : 0,
              status: diff < -0.005 ? 'naik' : diff > 0.005 ? 'turun' : 'stabil',
              history: sortedHistory
            };
          }

          return {
            ...rec.best,
            yearsParticipated: sortedHistory.map((h) => h.year),
            trend
          };
        });

        const mergedUnique = [...dedupedOutside, ...ourAthletesRaw].sort(
          (a, b) => a.time_seconds - b.time_seconds
        );
        const fastest = mergedUnique[0]?.time_seconds || 0;
        const rankedItems = mergedUnique.map((item, idx) => ({
          ...item,
          rank: idx + 1,
          gap: item.time_seconds - fastest,
          chartColor: getAthleteBarColor(item.isOurs, idx)
        }));

        const ourAthletes = rankedItems.filter((i) => i.source === 'ours');

        const yearsInGroup = Array.from(new Set(outsideRaw.map((i) => Number(i.year)))).sort((a, b) => a - b);
        const yearlyBreakdown = yearsInGroup.map((yr) => {
          const yrEntries = outsideRaw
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

        const athleteTrends = dedupedOutside
          .filter((i) => i.trend)
          .map((i) => ({
            athlete_name: i.athlete_name,
            region: i.region,
            isOurs: i.isOurs,
            records: i.trend.history,
            ...i.trend
          }))
          .sort((a, b) => a.diff - b.diff);

        const compList = Array.from(group.competitions);
        return {
          ...group,
          competition: compList.length > 0 ? compList.join(' • ') : null,
          items: rankedItems,
          fastestTime: fastest,
          ourAthletes,
          ourTotalCount: rankedItems.filter((i) => i.isOurs).length,
          yearlyBreakdown,
          athleteTrends
        };
      })
      .sort((a, b) => a.event_name.localeCompare(b.event_name));
  }, [hasCompared, yearData, ourBestEntries, ourAthleteKeys, coachTeams, selectedClass, filterGender, selectedEvent, searchQuery]);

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
                Saat menggabungkan beberapa tahun, setiap atlet otomatis tampil <strong>1 kali</strong> dengan <strong>waktu terbaiknya</strong>, lengkap dengan status naik/turun jika turun di &ge; 2 tahun.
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

      {/* LANGKAH 1: PILIH MULTI-TAHUN, HAPUS PER TAHUN & TOMBOL KOMPARASI */}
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
            const count = annualProbabilities.filter((d) => Number(d.year) === Number(yr)).length;
            return (
              <div key={yr} className="inline-flex items-center">
                <button
                  type="button"
                  onClick={() => toggleYear(yr)}
                  className={`inline-flex items-center gap-1.5 pl-4 pr-2.5 py-2 text-xs font-black border transition cursor-pointer ${
                    count > 0 && onDeleteAnnualByYear ? 'rounded-l-xl border-r-0' : 'rounded-xl'
                  } ${
                    active
                      ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:text-sky-700'
                  }`}
                >
                  {active && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {yr}
                  <span className={`text-[10px] font-bold ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                    ({count})
                  </span>
                </button>

                {count > 0 && onDeleteAnnualByYear && (
                  <button
                    type="button"
                    onClick={() => onDeleteAnnualByYear(yr)}
                    title={`Hapus semua data tahun ${yr}`}
                    className={`px-2 py-2 rounded-r-xl border transition cursor-pointer ${
                      active
                        ? 'bg-sky-700 hover:bg-rose-600 text-white border-sky-600 hover:border-rose-600'
                        : 'bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border-slate-200 hover:border-rose-200'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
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
              Tahun aktif: <strong>{selectedYears.join(', ')}</strong>. Klik tombol hijau di bawah untuk menampilkan gabungan ranking terbaik (tanpa dobel nama) serta progres naik/turun tiap atlet.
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
              name: `${i.athlete_name.split(' ')[0]} (${i.isOurs ? 'KITA' : `${i.region} '${String(i.year).slice(-2)}`})`,
              seconds: Number(i.time_seconds.toFixed(2)),
              source: i.source,
              isOurs: i.isOurs,
              color: i.chartColor,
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
                    {activeYearsLabel} • {group.items.length} atlet unik ({group.ourTotalCount} atlet kita)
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
                                <p className="text-[10px] font-extrabold text-amber-700 uppercase flex items-center gap-1.5">
                                  Emas {yb.year}
                                  {yb.gold.isOurs && (
                                    <span className="px-1.5 py-0.5 rounded bg-sky-600 text-white text-[9px] font-black">
                                      KITA
                                    </span>
                                  )}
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

                {/* TREN NAIK / TURUN ATLET LINTAS TAHUN */}
                {group.athleteTrends.length > 0 && (
                  <div className="p-4 sm:p-5 bg-emerald-50/35 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                        <h4 className="text-sm font-black text-slate-900">
                          Progres Atlet Lintas Tahun (Naik / Turun)
                        </h4>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500">
                        {group.athleteTrends.length} atlet turun di &ge; 2 tahun
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                      {group.athleteTrends.map((tr) => {
                        const isNaik = tr.status === 'naik';
                        const isTurun = tr.status === 'turun';

                        const badgeClass = isNaik
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : isTurun
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200';

                        const cardBorder = tr.isOurs
                          ? 'border-sky-400 ring-1 ring-sky-200'
                          : isNaik
                          ? 'border-emerald-200'
                          : isTurun
                          ? 'border-rose-200'
                          : 'border-slate-200';

                        return (
                          <div
                            key={`${tr.athlete_name}-${tr.region}`}
                            className={`bg-white border ${cardBorder} rounded-2xl p-4 space-y-2.5 shadow-xs`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm font-black text-slate-900 truncate flex items-center gap-1.5">
                                  <span className="truncate">{tr.athlete_name}</span>
                                  {tr.isOurs && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-sky-600 text-white text-[9px] font-black shrink-0">
                                      KITA
                                    </span>
                                  )}
                                </p>
                                <p className="text-[11px] font-bold text-slate-500">
                                  {tr.region} • {tr.first.year} → {tr.latest.year}
                                </p>
                              </div>

                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border shrink-0 ${badgeClass}`}
                              >
                                {isNaik && <TrendingUp className="w-3.5 h-3.5" />}
                                {isTurun && <TrendingDown className="w-3.5 h-3.5" />}
                                {!isNaik && !isTurun && <Minus className="w-3.5 h-3.5" />}
                                {isNaik ? 'NAIK' : isTurun ? 'TURUN' : 'STABIL'}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              {tr.records.map((rec, idx) => (
                                <React.Fragment key={rec.year}>
                                  <span className="px-2 py-1 rounded-lg bg-slate-50 border border-slate-200 font-bold text-slate-700">
                                    <span className="text-slate-400 mr-1">{rec.year}:</span>
                                    <span className="font-black text-slate-900">{rec.time_display}</span>
                                  </span>
                                  {idx < tr.records.length - 1 && (
                                    <span className="text-slate-300 font-black">→</span>
                                  )}
                                </React.Fragment>
                              ))}
                            </div>

                            <p className={`text-[11px] font-extrabold ${isNaik ? 'text-emerald-700' : isTurun ? 'text-rose-700' : 'text-slate-600'}`}>
                              {isNaik && (
                                <>Lebih cepat {Math.abs(tr.diff).toFixed(2)} dtk ({tr.pctChange.toFixed(1)}% lebih baik)</>
                              )}
                              {isTurun && (
                                <>Lebih lambat +{Math.abs(tr.diff).toFixed(2)} dtk ({tr.pctChange.toFixed(1)}% menurun)</>
                              )}
                              {!isNaik && !isTurun && <>Catatan waktu stabil (0.00 dtk)</>}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* VISUALISASI GRAFIK */}
                <div className="p-4 sm:p-5 border-b border-slate-100">
                  {chartStyle === 'lane' && (
                    <div className="rounded-2xl border border-sky-200 bg-sky-50 overflow-hidden divide-y divide-sky-200/80">
                      {group.items.map((item) => {
                        const isOurs = item.isOurs;
                        const progress =
                          group.items.length === 1
                            ? 94
                            : Math.max(22, Math.round(94 - ((item.time_seconds - minSec) / span) * 66));

                        return (
                          <div
                            key={item.id}
                            className={`px-3.5 py-3 flex items-center gap-3 ${
                              isOurs ? 'bg-sky-100/90' : 'bg-white/70'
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
                                <span className="font-black text-slate-900 truncate flex items-center flex-wrap gap-1.5">
                                  <span>{item.athlete_name}</span>
                                  {isOurs && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-sky-600 text-white text-[9px] font-black">
                                      KITA
                                    </span>
                                  )}
                                  <span className={`font-bold ${isOurs ? 'text-sky-700' : 'text-slate-500'}`}>
                                    ({item.source === 'ours' ? 'PB' : `${item.region} • ${item.year}`})
                                  </span>
                                  {item.trend && (
                                    <span
                                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-black ${
                                        item.trend.status === 'naik'
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : item.trend.status === 'turun'
                                          ? 'bg-rose-100 text-rose-700'
                                          : 'bg-slate-200 text-slate-600'
                                      }`}
                                    >
                                      {item.trend.status === 'naik'
                                        ? `↑ ${Math.abs(item.trend.diff).toFixed(2)}s`
                                        : item.trend.status === 'turun'
                                        ? `↓ +${Math.abs(item.trend.diff).toFixed(2)}s`
                                        : '= Stabil'}
                                    </span>
                                  )}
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
                              <div className="relative h-3.5 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                                <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-amber-400" />
                                <div
                                  className="h-full rounded-full transition-all duration-700"
                                  style={{ width: `${progress}%`, backgroundColor: item.chartColor }}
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
                              <Cell key={`col-${idx}`} fill={entry.color} />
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
                    const isOurs = item.isOurs;
                    return (
                      <div key={item.id} className={`p-4 space-y-2 ${isOurs ? 'bg-sky-50/70' : 'bg-white'}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${badge.className}`}>
                                {item.rank <= 3 && <Medal className={`w-3 h-3 ${badge.iconColor}`} />}
                                {badge.label}
                              </span>
                              {isOurs && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-600 text-white">
                                  KITA
                                </span>
                              )}
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-black border ${item.source === 'ours' ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                                {item.region}
                              </span>
                              {item.source !== 'ours' && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-[10px] font-black bg-sky-50 text-sky-700 border border-sky-200">
                                  {item.year}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-black text-slate-900 truncate">{item.athlete_name}</p>
                            {item.trend && (
                              <p className="text-[11px] font-bold text-slate-500">
                                {item.trend.history.map((h) => `${h.year}: ${h.time_display}`).join(' → ')}
                              </p>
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
                        {item.source !== 'ours' && (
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
                        <th className="py-3 px-4">Tahun Terbaik</th>
                        <th className="py-3 px-4">Nama Atlet</th>
                        <th className="py-3 px-4">Asal</th>
                        <th className="py-3 px-4">Waktu Terbaik</th>
                        <th className="py-3 px-4">Gap</th>
                        <th className="py-3 px-5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {group.items.map((item) => {
                        const badge = getRankBadge(item.rank);
                        const isOurs = item.isOurs;
                        return (
                          <tr key={item.id} className={isOurs ? 'bg-sky-50/70 hover:bg-sky-50' : 'hover:bg-slate-50'}>
                            <td className="py-3.5 px-5 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold border ${badge.className}`}>
                                {item.rank <= 3 && <Medal className={`w-3.5 h-3.5 ${badge.iconColor}`} />}
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-black border ${item.source === 'ours' ? 'bg-sky-600 text-white border-sky-600' : 'bg-sky-50 text-sky-700 border-sky-200'}`}>
                                {item.source === 'ours' ? 'PB' : item.year}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: item.chartColor }}
                                />
                                <span className="font-bold text-slate-900">{item.athlete_name}</span>
                                {isOurs && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-sky-600 text-white">
                                    KITA
                                  </span>
                                )}
                              </div>
                              {item.trend && (
                                <p className="text-[11px] font-semibold text-slate-500 pl-4">
                                  Riwayat: {item.trend.history.map((h) => `${h.year}: ${h.time_display}`).join(' → ')}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-black border ${item.source === 'ours' ? 'bg-sky-600 text-white border-sky-600' : 'bg-slate-100 text-slate-700 border-slate-200'}`}>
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
                              {item.source === 'ours' ? (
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
                                    PB: {our.time_display} • Rank #{our.rank} dari {group.items.length} atlet unik {our.gap > 0 ? `(+${our.gap.toFixed(2)}s)` : '(tercepat)'}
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