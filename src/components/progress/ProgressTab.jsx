import React, { useMemo, useState } from 'react';
import {
  Timer, Trophy, Medal, Crown, Flame,
  Award, ShieldCheck, BarChart3, Waves
} from 'lucide-react';
import { PERIODIK_EVENTS } from './progressHelpers';
import RingkasanSection from './RingkasanSection';
import GayaRenangSection from './GayaRenangSection';
import PptSection from './PptSection';
import PeriodikSection from './PeriodikSection';
import MingguanSection from './MingguanSection';

export default function ProgressTab({
  athletes,
  logs,
  tests,
  testEvents = [],
  selectedAthleteId,
  setSelectedAthleteId
}) {
  const [activeChartEvent, setActiveChartEvent] = useState('150 FR');
  const [activeSection, setActiveSection] = useState('ringkasan');

  const MONTHS_VOLUME = ['April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September'];
  const MONTH_SHORT = { April: 'Apr', Mei: 'Mei', Juni: 'Jun', Juli: 'Jul', Agustus: 'Agu', September: 'Sep' };
  const MONTHS_GAUGE = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'];

  const normalize = (str) => (str || '').toLowerCase().replace(/\s+/g, '');

  const periodikEvents = useMemo(() => {
    const list = testEvents.filter((e) => e.category === 'periodik').map((e) => e.name);
    return list.length > 0 ? list : PERIODIK_EVENTS;
  }, [testEvents]);

  const styleEvents = useMemo(() => {
    return testEvents.filter((e) => e.category === 'gaya');
  }, [testEvents]);

  const selectedAthlete = useMemo(() => {
    return athletes.find((a) => String(a.id) === String(selectedAthleteId)) || athletes[0];
  }, [athletes, selectedAthleteId]);

  const athleteTests = useMemo(() => {
    if (!selectedAthlete) return [];
    return tests.filter((t) => String(t.athlete_id) === String(selectedAthlete.id));
  }, [tests, selectedAthlete]);

  // Urutkan otomatis berdasarkan test_date (jika ada), fallback ke test_type
  const getEventHistory = (eventName, category) => {
    return athleteTests
      .filter((t) => {
        const matchEvent = normalize(t.event_name) === normalize(eventName);
        const matchCat = category ? (t.test_category || 'periodik') === category : true;
        return matchEvent && matchCat;
      })
      .sort((a, b) => {
        if (a.test_date && b.test_date) {
          return a.test_date.localeCompare(b.test_date);
        }
        return (a.test_type || '').localeCompare(b.test_type || '');
      })
      .map((t) => ({
        tes: t.test_type || t.test_date || t.period_label || '-',
        date: t.test_date || null,
        time: Number(t.time_seconds),
        display: t.time_display
      }));
  };

  const periodikSummary = useMemo(() => {
    return periodikEvents.map((ev) => {
      const hist = getEventHistory(ev, 'periodik');
      if (hist.length === 0) return { event: ev, count: 0, first: null, latest: null, best: null, diff: null };
      const first = hist[0];
      const latest = hist[hist.length - 1];
      const best = hist.reduce((m, c) => (c.time < m.time ? c : m));
      const diff = hist.length >= 2 ? latest.time - first.time : null;
      return { event: ev, count: hist.length, first, latest, best, diff, history: hist };
    });
  }, [athleteTests, periodikEvents]);

  // DINAMIS: hanya menampilkan nomor yang benar-benar sudah diinput pelatih di kategori 'mingguan'
  const mingguanSummary = useMemo(() => {
    const seen = new Map();

    athleteTests
      .filter((t) => (t.test_category || 'periodik') === 'mingguan' && t.event_name)
      .forEach((t) => {
        const key = normalize(t.event_name);
        if (!seen.has(key)) seen.set(key, t.event_name);
      });

    return Array.from(seen.values()).map((ev) => {
      const hist = getEventHistory(ev, 'mingguan');
      const first = hist[0];
      const latest = hist[hist.length - 1];
      const best = hist.reduce((m, c) => (c.time < m.time ? c : m));
      const diff = hist.length >= 2 ? latest.time - first.time : null;
      return { event: ev, count: hist.length, first, latest, best, diff, history: hist };
    });
  }, [athleteTests]);

  const athleteMonthlyData = useMemo(() => {
    if (!selectedAthlete) return [];
    return MONTHS_VOLUME.map((m) => ({
      bulan: MONTH_SHORT[m] || m,
      meter: logs
        .filter((l) => String(l.athlete_id) === String(selectedAthlete.id) && l.month_name === m)
        .reduce((sum, l) => sum + (Number(l.distance_meters) || 0), 0)
    }));
  }, [logs, selectedAthlete]);

  const totalVolumeIndividu = useMemo(() => {
    return athleteMonthlyData.reduce((sum, item) => sum + item.meter, 0);
  }, [athleteMonthlyData]);

  const monthlyGaugeData = useMemo(() => {
    if (!selectedAthlete) return [];
    const targetBulanan = Number(selectedAthlete.monthly_target) || 88000;
    return MONTHS_GAUGE.map((m) => {
      const meter = logs
        .filter((l) => String(l.athlete_id) === String(selectedAthlete.id) && l.month_name === m)
        .reduce((sum, l) => sum + (Number(l.distance_meters) || 0), 0);
      const pct = targetBulanan > 0 ? Math.min(100, Math.round((meter / targetBulanan) * 100)) : 0;
      return { bulan: m, meter, pct };
    });
  }, [logs, selectedAthlete]);

  const getPullKickData = (eventName) => {
    const filtered = athleteTests.filter(
      (t) => normalize(t.event_name) === normalize(eventName)
    );
    const periodSlots = [
      { label: 'Januari 2026', match: ['jan', 'tes 1', 't1'] },
      { label: 'April 2026', match: ['apr', 'tes 2', 't2'] },
      { label: 'Juni 2026', match: ['jun', 'tes 3', 't3'] }
    ];
    return periodSlots.map((slot, idx) => {
      const found =
        filtered.find((t) =>
          slot.match.some((k) => (t.test_type || t.period_label || '').toLowerCase().includes(k))
        ) || filtered[idx];
      return {
        periode: slot.label,
        nilai: found ? Number(found.time_seconds) || 0 : 0,
        label: found ? found.time_display || String(found.time_seconds) : ''
      };
    });
  };

  const activeChartData = useMemo(() => {
    const isMingguan = mingguanSummary.some((item) => normalize(item.event) === normalize(activeChartEvent));
    return getEventHistory(activeChartEvent, isMingguan ? 'mingguan' : 'periodik');
  }, [athleteTests, activeChartEvent, mingguanSummary]);

  const data150Fr = useMemo(() => getEventHistory('150 FR', 'periodik'), [athleteTests]);
  const trend150 = useMemo(() => {
    if (data150Fr.length < 2) return null;
    const diff = data150Fr[data150Fr.length - 1].time - data150Fr[0].time;
    return { diff: Math.abs(diff).toFixed(2), isFaster: diff < 0 };
  }, [data150Fr]);

  const target150Fr = selectedAthlete?.target_150_fr ? Number(selectedAthlete.target_150_fr) : 98.5;

  if (!selectedAthlete) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-slate-400">
        Belum ada data atlet. Silakan tambah atlet dulu di menu Kelola Atlet.
      </div>
    );
  }

  return (
    <div className="space-y-5 w-full min-w-0">
      {/* TOP BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">
              Detail &amp; Progres Atlet
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Profil lengkap, pencapaian bulanan, rekap tes periodik, mingguan, dan gaya renang.
            </p>
          </div>
        </div>

        <select
          value={selectedAthleteId}
          onChange={(e) => setSelectedAthleteId(e.target.value)}
          className="min-h-[46px] px-4 py-2.5 text-sm font-bold bg-white border border-slate-200 rounded-xl text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-600 cursor-pointer w-full sm:w-auto sm:min-w-[230px]"
        >
          {athletes.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} {a.classification ? `(${a.classification})` : ''}
            </option>
          ))}
        </select>
      </div>

      {/* HERO BANNER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <Trophy className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white text-sky-600 flex items-center justify-center text-2xl sm:text-3xl font-black shrink-0 overflow-hidden border-2 border-white/80 shadow-sm">
              {selectedAthlete.photo_url || selectedAthlete.avatar_url ? (
                <img
                  src={selectedAthlete.photo_url || selectedAthlete.avatar_url}
                  alt={selectedAthlete.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                selectedAthlete.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-sky-100">
                Profil Atlet • 2026
              </p>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white truncate">
                {selectedAthlete.name}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-700 border border-sky-500 text-white text-[11px] font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  Kelas: {selectedAthlete.classification || '-'}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-700 border border-sky-500 text-white text-[11px] font-bold">
                  <Medal className="w-3 h-3" />
                  {selectedAthlete.gender === 'Pa' ? 'Putra (Pa)' : selectedAthlete.gender === 'Pi' ? 'Putri (Pi)' : '-'}
                </span>
                {selectedAthlete.disability && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold">
                    {selectedAthlete.disability}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 lg:min-w-[330px]">
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-sky-100">Total Tes</p>
              <p className="text-xl sm:text-2xl font-black text-white mt-0.5">{athleteTests.length}</p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-amber-300">Best 150 FR</p>
              <p className="text-sm sm:text-lg font-mono font-black text-white mt-1">
                {periodikSummary[0]?.best?.display || '-'}
              </p>
            </div>
            <div className="bg-sky-700 border border-sky-500 rounded-2xl p-3 text-center">
              <p className="text-[10px] font-extrabold uppercase text-emerald-200">Tren 150 FR</p>
              <p
                className={`text-sm sm:text-lg font-black mt-1 ${
                  !trend150 ? 'text-white' : trend150.isFaster ? 'text-emerald-300' : 'text-rose-200'
                }`}
              >
                {!trend150 ? '-' : trend150.isFaster ? `-${trend150.diff}s` : `+${trend150.diff}s`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* NAVIGASI SUB-TAB */}
      <div className="flex flex-wrap gap-2 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm w-full sm:w-fit">
        {[
          { id: 'ringkasan', label: 'Ringkasan & Grafik', icon: BarChart3 },
          { id: 'gaya', label: 'Gaya Renang', icon: Waves },
          { id: 'ppt', label: 'Pencapaian & Mental', icon: Crown },
          { id: 'periodik', label: 'Rekap Periodik', icon: Timer },
          { id: 'mingguan', label: 'Rekap Mingguan', icon: Flame }
        ].map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-sky-50 hover:text-sky-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* KONTEN SUB-TAB */}
      <div className="w-full min-w-0">
        {activeSection === 'ringkasan' && (
          <RingkasanSection
            periodikSummary={periodikSummary}
            mingguanSummary={mingguanSummary}
            activeChartEvent={activeChartEvent}
            setActiveChartEvent={setActiveChartEvent}
            activeChartData={activeChartData}
            target150Fr={target150Fr}
            athleteMonthlyData={athleteMonthlyData}
            totalVolumeIndividu={totalVolumeIndividu}
          />
        )}

        {activeSection === 'gaya' && (
          <GayaRenangSection
            selectedAthlete={selectedAthlete}
            styleEvents={styleEvents}
            athleteTests={athleteTests}
          />
        )}

        {activeSection === 'ppt' && (
          <PptSection
            selectedAthlete={selectedAthlete}
            monthlyGaugeData={monthlyGaugeData}
            getPullKickData={getPullKickData}
          />
        )}

        {activeSection === 'periodik' && (
          <PeriodikSection
            selectedAthlete={selectedAthlete}
            periodikSummary={periodikSummary}
          />
        )}

        {activeSection === 'mingguan' && (
          <MingguanSection
            selectedAthlete={selectedAthlete}
            mingguanSummary={mingguanSummary}
          />
        )}
      </div>
    </div>
  );
}