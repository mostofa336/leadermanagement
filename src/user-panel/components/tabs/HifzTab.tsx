import React from 'react';
import type { HifzRecord } from '../../types';
import { formatShortDate } from '../../utils';

interface HifzTabProps {
  logs: HifzRecord[];
}

export const HifzTab: React.FC<HifzTabProps> = ({ logs }) => {
  const sorted = [...logs].sort((a, b) => b.date.localeCompare(a.date));
  const loggedParas = new Set(sorted.map((l) => Number(l.paraNo)));
  const currentMaxPara = sorted.reduce((m, l) => Math.max(m, Number(l.paraNo || 0)), 0);

  return (
    <div className="space-y-6">
      {/* 30 Para Progress Matrix */}
      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">৩০ পারা হিফজ ট্র্যাকার</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              সবক ও সবকী রেকর্ডের ভিত্তিতে বর্তমান পারা অগ্রগতি
            </p>
          </div>
          <div className="text-sm font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            বর্তমান সর্বোচ্চ পারা: {currentMaxPara > 0 ? `${currentMaxPara} / 30` : '—'}
          </div>
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-10 lg:grid-cols-15 gap-2">
          {Array.from({ length: 30 }, (_, idx) => {
            const para = idx + 1;
            const isRecorded = loggedParas.has(para);
            const isPrior = currentMaxPara > 0 && para < currentMaxPara;

            return (
              <div
                key={para}
                className={`rounded-xl py-2.5 text-center font-mono text-xs font-semibold tabular-nums transition-colors ${
                  isRecorded
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : isPrior
                    ? 'glass-subtle text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                    : 'glass-subtle text-slate-500 dark:text-slate-400'
                }`}
              >
                {para}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-emerald-700 dark:bg-emerald-600" />
            চলমান / রেকর্ডকৃত পারা
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded border border-emerald-500/40 bg-emerald-500/10" />
            সম্পন্নকৃত পূর্ববর্তী পারা
          </span>
        </div>
      </section>

      {/* Detailed Daily Sabaq Log */}
      <section className="glass-surface rounded-2xl p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          দৈনিক সবক, সবকী ও আমুক্তা লগ
        </h3>

        {sorted.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            এই শিক্ষার্থীর জন্য এখনো কোনো হিফজ সবক লগ যুক্ত করা হয়নি।
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4">তারিখ</th>
                  <th className="py-3 px-3">পারা</th>
                  <th className="py-3 px-3">সবক</th>
                  <th className="py-3 px-3">সবকী</th>
                  <th className="py-3 px-3">আমুক্তা</th>
                  <th className="py-3 pl-3">উস্তাদের মন্তব্য</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/5 dark:divide-white/5 text-sm">
                {sorted.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3.5 pr-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatShortDate(log.date)}
                    </td>
                    <td className="py-3.5 px-3 font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {log.paraNo}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-900 dark:text-white">
                      {log.sabaq}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                      {log.sabqi}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                      {log.amukhta}
                    </td>
                    <td className="py-3.5 pl-3 text-slate-600 dark:text-slate-300">
                      {log.remarks || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
