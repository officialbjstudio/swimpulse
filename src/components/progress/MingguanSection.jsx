import React from 'react';
import { Flame } from 'lucide-react';

export default function MingguanSection({ selectedAthlete, mingguanSummary }) {
  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-200 flex items-center justify-center shrink-0">
          <Flame className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-black text-slate-900">
            Rekap Tes Mingguan — {selectedAthlete.name}
          </h3>
          <p className="text-xs text-slate-500">
            Otomatis menampilkan nomor yang sudah diinput pada kategori Mingguan
          </p>
        </div>
      </div>

      {mingguanSummary.length === 0 ? (
        <div className="py-12 px-4 text-center text-slate-400 text-sm">
          Belum ada hasil tes mingguan untuk{' '}
          <strong className="text-slate-600">{selectedAthlete.name}</strong>.
        </div>
      ) : (
        <>
          {/* TAMPILAN LIST KARTU UNTUK ANDROID */}
          <div className="divide-y divide-slate-100 lg:hidden">
            {mingguanSummary.map((row) => {
              const isFaster = row.diff !== null && row.diff < 0;
              return (
                <div key={row.event} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-slate-900">{row.event}</p>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {row.count} tes
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-50 rounded-xl p-2 text-center">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Awal</p>
                      <p className="font-mono font-semibold text-slate-700 mt-0.5">{row.first ? row.first.display : '-'}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-2 text-center">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Terbaru</p>
                      <p className="font-mono font-bold text-slate-900 mt-0.5">{row.latest ? row.latest.display : '-'}</p>
                    </div>
                    <div className="bg-sky-50 rounded-xl p-2 text-center">
                      <p className="text-[10px] text-sky-600 font-bold uppercase">PB</p>
                      <p className="font-mono font-black text-sky-700 mt-0.5">{row.best ? row.best.display : '-'}</p>
                    </div>
                  </div>
                  {row.diff !== null && (
                    <div className="flex justify-end">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                          isFaster
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {isFaster ? `${row.diff.toFixed(2)}s (Lebih cepat)` : `+${row.diff.toFixed(2)}s`}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* TAMPILAN TABEL UNTUK DESKTOP */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-5">Nomor / Gaya</th>
                  <th className="py-3.5 px-4 text-center">Jumlah Tes</th>
                  <th className="py-3.5 px-4 text-right">Tes Awal</th>
                  <th className="py-3.5 px-4 text-right">Tes Terbaru</th>
                  <th className="py-3.5 px-4 text-right">Terbaik (PB)</th>
                  <th className="py-3.5 px-5 text-right">Progres</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {mingguanSummary.map((row) => {
                  const isFaster = row.diff !== null && row.diff < 0;
                  return (
                    <tr key={row.event} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3.5 px-5 font-extrabold text-slate-900">{row.event}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">{row.count}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600">{row.first ? row.first.display : '-'}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">{row.latest ? row.latest.display : '-'}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-black text-sky-700">{row.best ? row.best.display : '-'}</td>
                      <td className="py-3.5 px-5 text-right">
                        {row.diff === null ? (
                          <span className="text-xs text-slate-400">-</span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                              isFaster
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {isFaster ? `${row.diff.toFixed(2)}s (Lebih cepat)` : `+${row.diff.toFixed(2)}s`}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}