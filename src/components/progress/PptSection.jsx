import React from 'react';
import {
  Trophy, Brain, Target, Crown, Waves, Gauge, TrendingUp
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, LabelList
} from 'recharts';
import { formatMeter, formatTime, getPerformanceStatus } from './progressHelpers';

function GaugeCard({ month, percentage }) {
  const safePct = Math.max(0, Math.min(100, Number(percentage) || 0));
  const status = getPerformanceStatus(safePct);
  const angle = -90 + (safePct / 100) * 180;

  return (
    <div className={`relative overflow-hidden bg-white border border-slate-200 border-t-4 ${status.borderTop} rounded-2xl p-3.5 flex flex-col items-center justify-between shadow-sm`}>
      <Gauge className="absolute -right-3 -bottom-3 w-16 h-16 text-slate-900 opacity-[0.04] pointer-events-none" />
      <span className="text-xs font-extrabold text-slate-600 uppercase tracking-wider relative z-10">{month}</span>
      <svg viewBox="0 0 120 72" className="w-28 h-16 mt-1 relative z-10">
        <path
          d="M 15 62 A 45 45 0 0 1 105 62"
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="12"
          strokeLinecap="butt"
        />
        <g transform={`rotate(${angle} 60 62)`}>
          <polygon points="56,62 64,62 60,16" fill={status.color} />
          <circle cx="60" cy="62" r="5" fill={status.color} />
        </g>
      </svg>
      <div className="text-center mt-0.5 relative z-10">
        <p className="text-base font-black text-slate-900">{safePct}%</p>
        <span className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border mt-1 ${status.badge}`}>
          {status.label}
        </span>
      </div>
    </div>
  );
}

function PullKickChart({ title, data, lineColor, badgeClass, dotClass }) {
  return (
    <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-5 shadow-sm w-full min-w-0">
      <Waves className="absolute -right-4 -bottom-4 w-24 h-24 text-slate-900 opacity-[0.03] pointer-events-none" />
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${dotClass}`} />
          <h5 className="text-sm font-extrabold text-slate-800">{title}</h5>
        </div>
        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${badgeClass}`}>
          Pull &amp; Kick
        </span>
      </div>
      <div className="w-full min-w-0 relative z-10" style={{ height: 185 }}>
        <ResponsiveContainer width="100%" height={185}>
          <LineChart data={data} margin={{ top: 22, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="periode"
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
              width={48}
            />
            <Tooltip
              formatter={(v) => [v ? formatTime(v) : '-', title]}
              contentStyle={{ borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '12px' }}
            />
            <Line
              type="monotone"
              dataKey="nilai"
              stroke={lineColor}
              strokeWidth={3}
              dot={{ r: 5, fill: lineColor, stroke: '#fff', strokeWidth: 2 }}
              activeDot={{ r: 7 }}
            >
              <LabelList
                dataKey="label"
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

export default function PptSection({
  selectedAthlete,
  monthlyGaugeData,
  getPullKickData
}) {
  return (
    <div className="space-y-5 w-full min-w-0">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
            <Gauge className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">
            Pencapaian Bulanan (Januari – Juni)
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {monthlyGaugeData.map((item) => (
            <GaugeCard key={item.bulan} month={item.bulan} percentage={item.pct} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 w-full min-w-0">
        <div className="relative overflow-hidden lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm w-full min-w-0">
          <TrendingUp className="absolute -right-6 -bottom-6 w-36 h-36 text-sky-600 opacity-[0.04] pointer-events-none" />
          <div className="flex items-center justify-center gap-2 mb-4 relative z-10">
            <span className="w-3 h-3 rounded-full bg-sky-600" />
            <h4 className="text-base font-black text-slate-900">Pencapaian</h4>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
              Volume
            </span>
          </div>
          <div className="w-full min-w-0 relative z-10" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyGaugeData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="bulan" tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 700 }} axisLine={{ stroke: '#CBD5E1' }} tickLine={false} />
                <YAxis tick={{ fill: '#0F172A', fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} width={48} />
                <Tooltip
                  formatter={(v) => [formatMeter(v), 'Volume']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0' }}
                />
                <Line
                  type="monotone"
                  dataKey="meter"
                  stroke="#0284C7"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0284C7', stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="relative overflow-hidden bg-sky-600 text-white rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <Trophy className="absolute -right-6 -bottom-6 w-40 h-40 text-white opacity-[0.08] -rotate-12 pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider mb-4">
              <Crown className="w-3.5 h-3.5" />
              Target Medali 2028
            </div>
            <div className="bg-sky-700 rounded-2xl p-4 border border-sky-500">
              <p className="text-[11px] text-amber-300 uppercase font-extrabold">Nomor Event</p>
              <p className="text-lg font-black mt-0.5 text-white">
                {selectedAthlete.target_event || 'NO TARGET'}
              </p>
            </div>
            <div className="bg-sky-700 rounded-2xl p-4 border border-sky-500 mt-3">
              <p className="text-[11px] text-sky-100 uppercase font-extrabold">Catatan / Pembanding</p>
              <p className="text-sm font-bold text-white mt-1">
                {selectedAthlete.target_benchmark || 'Belum ada data pembanding'}
              </p>
            </div>
          </div>
          <div className="relative z-10 mt-4 pt-3 border-t border-sky-500 flex items-center gap-2 text-xs text-sky-50">
            <Target className="w-4 h-4 text-amber-300" />
            <span>Target waktu 150 FR: <strong className="text-white">{selectedAthlete.target_150_fr || '-'}</strong></span>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider mb-3">
          Pull &amp; Kick (Januari / April / Juni 2026)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PullKickChart title="100m Kick FR" data={getPullKickData('100 Kick FR')} lineColor="#0284C7" dotClass="bg-sky-600" badgeClass="bg-sky-50 text-sky-700 border-sky-200" />
          <PullKickChart title="100m Pull FR" data={getPullKickData('100 Pull FR')} lineColor="#059669" dotClass="bg-emerald-500" badgeClass="bg-emerald-50 text-emerald-700 border-emerald-200" />
          <PullKickChart title="100m Kick MS" data={getPullKickData('100 Kick MS')} lineColor="#7C3AED" dotClass="bg-violet-500" badgeClass="bg-violet-50 text-violet-700 border-violet-200" />
          <PullKickChart title="100m Pull MS" data={getPullKickData('100 Pull MS')} lineColor="#D97706" dotClass="bg-amber-500" badgeClass="bg-amber-50 text-amber-700 border-amber-200" />
        </div>
      </div>

      <div className="relative overflow-hidden bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm">
        <Brain className="absolute -right-6 -bottom-6 w-36 h-36 text-sky-600 opacity-[0.04] pointer-events-none" />
        <div className="relative z-10 flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center">
            <Brain className="w-5 h-5" />
          </div>
          <h3 className="text-base font-black text-slate-900">Aspek Mental &amp; Performa Latihan</h3>
        </div>
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { no: '01', badge: 'bg-sky-600', card: 'bg-sky-50 border-sky-200', title: 'Motivasi & Teknik Dasar', desc: selectedAthlete.mental_01 || 'Motivasi tinggi. Mampu mengoptimalkan gerak kaki, tangan, dan badan.' },
            { no: '02', badge: 'bg-emerald-600', card: 'bg-emerald-50 border-emerald-200', title: 'Manajemen Stres & Daya Tahan', desc: selectedAthlete.mental_02 || 'Manajemen stres bagus. Mampu melatih aerobic / lactat threshold.' },
            { no: '03', badge: 'bg-violet-600', card: 'bg-violet-50 border-violet-200', title: 'Interaksi & VO2MAX', desc: selectedAthlete.mental_03 || 'Interaksi atlet dengan pelatih baik. Mampu mengikuti latihan VO2MAX.' },
            { no: '04', badge: 'bg-amber-600', card: 'bg-amber-50 border-amber-200', title: 'Fokus Latihan', desc: selectedAthlete.mental_04 || 'Fokus baik dan tidak mudah terganggu saat menjalani sesi latihan.' }
          ].map((item) => (
            <div key={item.no} className={`flex items-start gap-4 p-4 rounded-2xl border ${item.card}`}>
              <span className={`w-10 h-10 rounded-xl ${item.badge} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm`}>
                {item.no}
              </span>
              <div>
                <h5 className="text-sm font-extrabold text-slate-900">{item.title}</h5>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}