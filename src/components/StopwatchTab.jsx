import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Timer, Play, Square, Flag, RotateCcw, Save, Trash2, CheckCircle2 } from 'lucide-react';

const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function buildSessionLabel(dateStr, category) {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return '';
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = BULAN_PENDEK[monthIdx] || '';
  if (!monthName || !day) return '';

  if (category === 'mingguan') {
    const weekOfMonth = Math.ceil(day / 7);
    const shortYear = year.slice(-2);
    return `${monthName} ${shortYear} • M${weekOfMonth}`;
  }
  return `${monthName} ${year}`;
}

function formatMs(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}`;
}

export default function StopwatchTab({
  athletes = [],
  testEvents = [],
  onSaveBatchTests,
  onShowAlert
}) {
  const today = new Date().toISOString().split('T')[0];

  // Setup Sesi
  const [testDate, setTestDate] = useState(today);
  const [testCategory, setTestCategory] = useState('mingguan');
  const [testType, setTestType] = useState(() => buildSessionLabel(today, 'mingguan'));

  const eventOptions = useMemo(() => {
    if (testEvents.length > 0) return testEvents.map((e) => e.name);
    return [
      '150 FR', '150 MS', '100 Pull FR', '100 Pull MS',
      '100 Kick FR', '100 Kick MS', '100 m FR', '100 m MS'
    ];
  }, [testEvents]);

  const [eventName, setEventName] = useState(eventOptions[0] || '150 FR');

  // State Stopwatch
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [laps, setLaps] = useState([]);
  const [saving, setSaving] = useState(false);

  const startTimeRef = useRef(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (eventOptions.length > 0 && !eventOptions.includes(eventName)) {
      setEventName(eventOptions[0]);
    }
  }, [eventOptions, eventName]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const handleDateChange = (nextDate) => {
    setTestDate(nextDate);
    setTestType(buildSessionLabel(nextDate, testCategory));
  };

  const handleCategoryChange = (nextCat) => {
    setTestCategory(nextCat);
    setTestType(buildSessionLabel(testDate, nextCat));
  };

  const handleStart = () => {
    if (isRunning) return;
    startTimeRef.current = Date.now() - elapsedMs;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setElapsedMs(Date.now() - startTimeRef.current);
    }, 30);
  };

  const handleStop = () => {
    if (!isRunning) return;
    clearInterval(intervalRef.current);
    setIsRunning(false);
  };

  const handleReset = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setElapsedMs(0);
    setLaps([]);
  };

  const handleLap = () => {
    if (!isRunning) return;
    const nowMs = Date.now() - startTimeRef.current;
    const newLap = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timeMs: nowMs,
      timeDisplay: formatMs(nowMs),
      athleteId: ''
    };
    setLaps((prev) => [...prev, newLap]);
  };

  const handleUpdateLapAthlete = (id, athleteId) => {
    setLaps((prev) => prev.map((item) => (item.id === id ? { ...item, athleteId } : item)));
  };

  const handleUpdateLapTime = (id, timeDisplay) => {
    setLaps((prev) => prev.map((item) => (item.id === id ? { ...item, timeDisplay } : item)));
  };

  const handleRemoveLap = (id) => {
    setLaps((prev) => prev.filter((item) => item.id !== id));
  };

  const parseDisplayToSeconds = (str) => {
    const clean = String(str).replace(',', '.').replace(':', '.');
    const parts = clean.split('.');
    if (parts.length === 3) {
      return Number(parts[0]) * 60 + Number(parts[1]) + Number(parts[2].padEnd(2, '0').slice(0, 2)) / 100;
    }
    return Number(str) || 0;
  };

  const handleSaveAll = async () => {
    const validLaps = laps.filter((l) => l.athleteId && l.timeDisplay.trim());
    if (validLaps.length === 0) {
      onShowAlert?.('warning', 'Pilih minimal **1 nama atlet** pada daftar waktu finish terlebih dahulu.', 'Belum Ada Atlet Dipilih');
      return;
    }

    setSaving(true);
    try {
      const payloads = validLaps.map((l) => ({
        athlete_id: l.athleteId,
        test_category: testCategory,
        test_date: testDate || null,
        test_type: testType || buildSessionLabel(testDate, testCategory),
        event_name: eventName,
        time_display: l.timeDisplay.trim(),
        time_seconds: parseDisplayToSeconds(l.timeDisplay)
      }));

      await onSaveBatchTests(payloads);
      handleReset();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* HEADER BIRU SOLID */}
      <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-4 sm:p-6 shadow-sm">
        <Timer className="absolute -right-8 -bottom-10 w-44 h-44 text-white opacity-[0.08] pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white text-sky-600 flex items-center justify-center shrink-0">
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Stopwatch Lapangan
              </h2>
              <p className="text-xs text-sky-100 mt-0.5 leading-snug">
                Tap tombol finish saat atlet menyentuh dinding, lalu pasangkan nama setelah selesai.
              </p>
            </div>
          </div>

          <div className="bg-sky-700 border border-sky-500 rounded-2xl px-4 py-2.5 flex items-center justify-between sm:block sm:text-center sm:min-w-[120px]">
            <p className="text-[11px] font-extrabold uppercase text-sky-100">Tercatat</p>
            <p className="text-lg sm:text-2xl font-black text-white leading-none sm:mt-0.5">
              {laps.length} Finish
            </p>
          </div>
        </div>
      </div>

      {/* SETUP SESI (GRID 2x2 DI HP BIAR PADAT & RAPI) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-sm">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Tanggal Tes</label>
            <input
              type="date"
              value={testDate}
              disabled={isRunning}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full min-h-[42px] bg-slate-50 border border-slate-200 rounded-xl px-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-600 disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Kategori</label>
            <select
              value={testCategory}
              disabled={isRunning}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full min-h-[42px] bg-slate-50 border border-slate-200 rounded-xl px-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-600 disabled:opacity-60 cursor-pointer"
            >
              <option value="mingguan">Mingguan</option>
              <option value="periodik">Periodik</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Label Sesi</label>
            <input
              type="text"
              value={testType}
              disabled={isRunning}
              onChange={(e) => setTestType(e.target.value)}
              className="w-full min-h-[42px] bg-slate-50 border border-slate-200 rounded-xl px-2.5 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-600 disabled:opacity-60"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Nomor / Gaya</label>
            <select
              value={eventName}
              disabled={isRunning}
              onChange={(e) => setEventName(e.target.value)}
              className="w-full min-h-[42px] bg-slate-50 border border-slate-200 rounded-xl px-2.5 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:border-sky-600 disabled:opacity-60 cursor-pointer"
            >
              {eventOptions.map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* LAYAR STOPWATCH & TOMBOL RAKSASA */}
      <div className="bg-white border border-slate-200 border-t-4 border-t-sky-600 rounded-3xl p-5 sm:p-8 shadow-sm text-center space-y-5">
        <div className="font-mono text-5xl sm:text-7xl font-black tracking-tight text-slate-900 tabular-nums">
          {formatMs(elapsedMs)}
        </div>

        {/* Tombol Raksasa CATAT FINIS saat berjalan */}
        {isRunning ? (
          <button
            type="button"
            onClick={handleLap}
            className="w-full min-h-[110px] sm:min-h-[140px] rounded-3xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-black text-2xl sm:text-3xl shadow-md flex flex-col items-center justify-center gap-1.5 transition cursor-pointer select-none"
          >
            <Flag className="w-7 h-7 sm:w-8 sm:h-8" />
            CATAT FINISH
            <span className="text-[11px] font-bold text-sky-100 uppercase tracking-wider">
              Tap setiap ada atlet menyentuh dinding
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStart}
            className="w-full min-h-[84px] sm:min-h-[110px] rounded-3xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-black text-xl sm:text-2xl shadow-md flex items-center justify-center gap-3 transition cursor-pointer"
          >
            <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white" />
            {elapsedMs > 0 ? 'LANJUTKAN' : 'MULAI STOPWATCH'}
          </button>
        )}

        {/* Kontrol Sekunder */}
        <div className="flex items-center justify-center gap-2.5">
          {isRunning && (
            <button
              type="button"
              onClick={handleStop}
              className="flex-1 sm:flex-none sm:min-w-[180px] min-h-[46px] px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Square className="w-4 h-4 fill-white" />
              SELESAI
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            disabled={elapsedMs === 0 && laps.length === 0}
            className="flex-1 sm:flex-none sm:min-w-[150px] min-h-[46px] px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-40"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* DAFTAR URUTAN FINIS & PASANGKAN NAMA */}
      {laps.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">
                  Urutan Finish ({laps.length} Atlet)
                </h3>
                <p className="text-xs text-slate-500">
                  Pilih nama atlet di tiap baris (waktu masih bisa dikoreksi)
                </p>
              </div>
            </div>

            {!isRunning && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveAll}
                className="min-h-[46px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : 'Simpan Semua ke Hasil Tes'}
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {laps.map((lap, idx) => (
              <div key={lap.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-3 shrink-0">
                  <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 font-black text-sm flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <input
                    type="text"
                    value={lap.timeDisplay}
                    onChange={(e) => handleUpdateLapTime(lap.id, e.target.value)}
                    className="w-28 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3 font-mono font-black text-slate-900 text-center focus:outline-none focus:border-sky-600"
                  />
                </div>

                <select
                  value={lap.athleteId}
                  onChange={(e) => handleUpdateLapAthlete(lap.id, e.target.value)}
                  className="flex-1 min-h-[44px] bg-slate-50 border border-slate-200 rounded-xl px-3.5 text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-600 cursor-pointer"
                >
                  <option value="">-- Pilih Nama Atlet --</option>
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} {a.classification ? `(${a.classification})` : ''}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => handleRemoveLap(lap.id)}
                  className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 transition cursor-pointer self-end sm:self-auto"
                  title="Hapus Baris"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}