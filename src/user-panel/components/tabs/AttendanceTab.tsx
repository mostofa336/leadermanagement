import React, { useState } from 'react';
import type { AttendanceRecord } from '../../types';
import { formatShortDate } from '../../utils';

interface AttendanceTabProps {
  records: AttendanceRecord[];
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({ records }) => {
  const [filter, setFilter] = useState<'all' | 'present' | 'absent' | 'late'>('all');

  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const filtered = filter === 'all' ? sorted : sorted.filter((r) => r.status === filter);

  const presentCount = records.filter((r) => r.status === 'present').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;
  const lateCount = records.filter((r) => r.status === 'late').length;
  const rate = records.length > 0 ? Math.round((presentCount / records.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-surface rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">মোট রেকর্ড</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {records.length}
          </p>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">উপস্থিত</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {presentCount}
          </p>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">অনুপস্থিত / বিলম্ব</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-rose-700 dark:text-rose-400">
            {absentCount} <span className="text-sm text-amber-600 dark:text-amber-400">/ {lateCount}</span>
          </p>
        </div>
        <div className="glass-surface rounded-2xl p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">উপস্থিতির হার</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {rate}%
          </p>
        </div>
      </div>

      <section className="glass-surface rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">দৈনিক হাজিরা তালিকা</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              এডমিন প্যানেল থেকে সংরক্ষিত প্রতিটি কার্যদিবসের উপস্থিতি সরাসরি এখানে আপডেট হয়।
            </p>
          </div>

          <div className="glass-subtle p-1 rounded-xl inline-flex items-center gap-1 self-start">
            {(
              [
                ['all', 'সকল'],
                ['present', 'উপস্থিত'],
                ['late', 'বিলম্ব'],
                ['absent', 'অনুপস্থিত'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === key
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            নির্বাচিত ফিল্টারে কোনো হাজিরা রেকর্ড পাওয়া যায়নি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4">তারিখ</th>
                  <th className="py-3 px-4">জামাত / বিভাগ</th>
                  <th className="py-3 pl-4 text-right">অবস্থা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/5 dark:divide-white/5 text-sm">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 pr-4 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatShortDate(item.date)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                      {item.classNameBn}
                    </td>
                    <td className="py-3.5 pl-4 text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          item.status === 'present'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : item.status === 'late'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.status === 'present'
                              ? 'bg-emerald-500'
                              : item.status === 'late'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                        />
                        {item.status === 'present'
                          ? 'উপস্থিত'
                          : item.status === 'late'
                          ? 'বিলম্বে উপস্থিত'
                          : 'অনুপস্থিত'}
                      </span>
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
