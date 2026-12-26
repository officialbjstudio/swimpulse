import React from 'react';
import {
  Timer, ArrowDownRight, ArrowUpRight,
  Activity, Waves, TrendingUp
} from 'lucide-react';
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import {
  formatTime, formatMeter, PERIODIK_EVENTS,
  MINGGUAN_EVENTS, EVENT_THEME
} from './progressHelpers';

export default function RingkasanSection({
  periodikSummary,
  mingguanSummary,
  activeChartEvent,
  setActiveChartEvent,
  activeChartData,
  target150Fr,
  athleteMonthlyData,
  totalVolumeIndividu
}) {
  return (
    <div className="space-y-5 w-full min-w-0">
      {/* 4 KARTU RINGKASAN NOMOR */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[...periodikSummary.slice(0, 2), ...mingguanSummary].map((item) => {
          const isFaster = item.diff !== null && item.diff < 0;
          const theme = EVENT_THEME[item.event] || EVENT_THEME['150 FR'];
          const WmIcon = theme.wm;
          return (
            <div
              key={item.event}
              onClick={() => setActiveChartEvent(item.event)}
              className={`relative overflow-hidden bg-white border rounded-2xl p-4 sm:p-5 shadow-sm transition cursor-pointer ${
                activeChartEvent === item.event
                  ? 'border-sky-600 ring-2 ring-sky-100'
                  : 'border-slate-200 hover:border-sky-300'
              }`}
            >
              <WmIcon className="absolute -right-4 -bottom-4 w-24 h-24 text-slate-900 opacity-[0.03] pointer-events-none" />
              <div className="relative z-10 flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${theme.bgIcon}`}>
                  <WmIcon className="w-4 h-4" />
                </div>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${theme.badge}`}>
                  {item.count} tes
                </span>
              </div>
              <p className={`relative z-10 text-xs font-extrabold uppercase tracking-wider ${theme.text}`}>
                {item.event}
              </p>
              <p className="relative z-10 text-2xl font-mono font-black text-slate-900 mt-0.5">
                {item.best ? item.best.display : '-'}
              </p>
              <div className="relative z-10 flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-xs">
                <span className="text-slate-500 font-medium">
                  Terbaru: {item.latest ? item.latest.display : '-'}
                </span>
                {item.diff !== null && (
                  <span
                    className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full font-extrabold border ${
                      isFaster
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {isFaster ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                    {isFaster ? `${item.diff.toFixed(2)}s` : `+${item.diff.toFixed(2)}s`}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* GRID GRAFIK */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 w-full min-w-0">
        <div className="relative overflow-hidden lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm w-full min-w-0">
          <TrendingUp className="absolute -right-6 -bottom-6 w-36 h-36 text-sky-600 opacity-[0.04] pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-base font-black text-slate-900 truncate">
                  Grafik Perkembangan — {activeChartEvent}
                </h4>
                <p className="text-xs text-slate-500">Semakin turun grafik, semakin cepat catatan waktu</p>
              </div>
            </div>
            <select
              value={activeChartEvent}
              onChange={(e) => setActiveChartEvent(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-700 cursor-pointer focus:outline-none focus:border-sky-600"
            >
              <optgroup label="Tes Periodik">
                {PERIODIK_EVENTS.map((ev) => (
                  <option key={ev} value={ev}>{ev}</option>
                ))}
              </optgroup>
              <optgroup label="Tes Mingguan">
                {MINGGUAN_EVENTS.map((ev) => (
                  <option key={ev} value={ev}>{ev}</option>
                ))}
              </optgroup>
            </select>
          </div>

          {activeChartData.length > 0 ? (
            <div className="w-full min-w-0 relative z-10" style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={activeChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="tes" tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis
                    domain={['auto', 'auto']}
                    tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatTime(v)}
                    width={54}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                    formatter={(value) => [formatTime(value), activeChartEvent]}
                  />
                  {activeChartEvent === '150 FR' && (
                    <ReferenceLine
                      y={target150Fr}
                      stroke="#059669"
                      strokeDasharray="5 5"
                      label={{ value: 'Target', position: 'insideBottomRight', fill: '#059669', fontSize: 11, fontWeight: 700 }}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="time"
                    stroke="#0284C7"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#0284C7', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[260px] flex flex-col items-center justify-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-sm text-center px-4">
              <Timer className="w-8 h-8 mb-2 opacity-50" />
              Belum ada data tes {activeChartEvent} untuk atlet ini.
            </div>
          )}
        </div>

        <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm w-full min-w-0">
          <Waves className="absolute -right-6 -bottom-6 w-32 h-32 text-sky-600 opacity-[0.04] pointer-events-none" />
          <div className="relative z-10 flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-black text-slate-900">Volume Latihan</h4>
              <p className="text-xs text-slate-500">
                Total: <span className="font-extrabold text-sky-600">{formatMeter(totalVolumeIndividu)}</span>
              </p>
            </div>
          </div>
          <div className="w-full min-w-0 relative z-10" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={athleteMonthlyData} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="bulan" tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  width={36}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                  formatter={(value) => [formatMeter(value), 'Volume']}
                />
                <Area type="monotone" dataKey="meter" stroke="#0284C7" strokeWidth={2.5} fill="#E0F2FE" fillOpacity={0.8} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}