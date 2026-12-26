import React, { useMemo } from 'react';
import { Timer, Waves } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LabelList
} from 'recharts';
import { formatTime } from './progressHelpers';

const STYLE_COLORS = [
  { line: '#0284C7', dot: 'bg-sky-600', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  { line: '#059669', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { line: '#7C3AED', dot: 'bg-violet-500', badge: 'bg-violet-50 text-violet-700 border-violet-200' },
  { line: '#D97706', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200' }
];

function StyleChartCard({ title, data, theme }) {
  return (
    <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-5 shadow-sm w-full min-w-0">
      <Waves className="absolute -right-4 -bottom-4 w-24 h-24 text-slate-900 opacity-[0.03] pointer-events-none" />

      <div className="flex items-center justify-between gap-2 mb-4 relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-3 h-3 rounded-full shrink-0 ${theme.dot}`} />
          <h5 className="text-sm font-extrabold text-slate-900 truncate">{title}</h5>
        </div>
        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${theme.badge}`}>
          {data.length} tes
        </span>
      </div>

      <div className="w-full min-w-0 relative z-10" style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 24, right: 24, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="tes"
              tick={{ fill: '#334155', fontSize: 11, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: '#64748B', fontSize: 10, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatTime(v)}
              width={56}
            />
            <Tooltip
              formatter={(v) => [v ? formatTime(v) : '-', title]}
              contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }}
            />
            <Line
              type="monotone"
              dataKey="time"
              stroke={theme.line}
              strokeWidth={3}
              dot={{ r: 5, fill: theme.line, stroke: '#fff', strokeWidth: 2 }}
              activeDot={{ r: 7 }}
            >
              <LabelList
                dataKey="display"
                position="top"
                offset={10}
                fill="#0F172A"
                fontSize={11}
                fontWeight={800}
              />
            </Line>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function GayaRenangSection({
  selectedAthlete,
  styleEvents = [],
  athleteTests = []
}) {
  // Kumpulkan semua gaya yang punya data hasil tes untuk atlet ini
  const chartsByStyle = useMemo(() => {
    if (!selectedAthlete) return [];

    // Ambil nama gaya dari master testEvents (kategori 'gaya')
    const masterNames = styleEvents.map((ev) => ev.name);

    return masterNames
      .map((styleName) => {
        const data = athleteTests
          .filter((t) => (t.event_name || '').toLowerCase() === styleName.toLowerCase())
          .sort((a, b) => (a.test_type || '').localeCompare(b.test_type || ''))
          .map((t) => ({
            tes: t.test_type || t.period_label || '-',
            time: Number(t.time_seconds) || 0,
            display: t.time_display || formatTime(Number(t.time_seconds))
          }));

        return { styleName, data };
      })
      .filter((item) => item.data.length > 0);
  }, [selectedAthlete, styleEvents, athleteTests]);

  if (chartsByStyle.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-slate-400">
        <Timer className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm font-semibold text-slate-500">
          Belum ada data hasil tes gaya renang untuk{' '}
          <strong className="text-slate-700">{selectedAthlete?.name || 'atlet ini'}</strong>.
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Tambahkan hasil tes dengan memilih nomor gaya renang di menu Hasil Time Trial.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 w-full min-w-0">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-black text-slate-900">
            Grafik Gaya Renang — {selectedAthlete?.name || '-'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Menampilkan {chartsByStyle.length} gaya renang yang sudah memiliki hasil tes • Semakin turun grafik, semakin cepat waktu
          </p>
        </div>
      </div>

      {/* GRID 2 KOLOM DI DESKTOP, 1 KOLOM DI ANDROID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full min-w-0">
        {chartsByStyle.map((item, idx) => (
          <StyleChartCard
            key={item.styleName}
            title={item.styleName}
            data={item.data}
            theme={STYLE_COLORS[idx % STYLE_COLORS.length]}
          />
        ))}
      </div>
    </div>
  );
}