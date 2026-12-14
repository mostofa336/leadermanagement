import React, { useState, useEffect } from 'react';
import { Printer } from 'lucide-react';
import type { StudentRecord } from '../../types';
import { getExamSummary } from '../../utils';

interface ResultsTabProps {
  student: StudentRecord;
}

export const ResultsTab: React.FC<ResultsTabProps> = ({ student }) => {
  const publishedExams = (student.exams || []).filter((e) => e.is_published === 1);
  const [selectedExamId, setSelectedExamId] = useState<number | null>(
    publishedExams[0]?.id ?? null
  );

  useEffect(() => {
    if (publishedExams.length > 0 && !publishedExams.some((e) => e.id === selectedExamId)) {
      setSelectedExamId(publishedExams[0].id);
    }
  }, [publishedExams, selectedExamId]);

  const activeExam = publishedExams.find((e) => e.id === selectedExamId) || publishedExams[0] || null;
  const summary = activeExam ? getExamSummary(activeExam) : null;

  return (
    <div className="space-y-6">
      {/* Exam Switcher */}
      <section className="glass-surface rounded-2xl p-5 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">পরীক্ষার ফলাফল ও মার্কশিট</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              প্রকাশিত পরীক্ষার যেকোনো একটি নির্বাচন করে অফিশিয়াল মার্কশিট প্রিন্ট করুন।
            </p>
          </div>
          {activeExam && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              মার্কশিট প্রিন্ট / PDF
            </button>
          )}
        </div>

        {publishedExams.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {publishedExams.map((exam) => (
              <button
                key={exam.id}
                type="button"
                onClick={() => setSelectedExamId(exam.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeExam?.id === exam.id
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'glass-subtle text-slate-700 dark:text-slate-200 hover:border-emerald-500/40'
                }`}
              >
                {exam.exam_name} ({exam.year})
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Official Frosted Glass Marksheet */}
      {!activeExam || !summary ? (
        <div className="glass-surface rounded-2xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          এই শিক্ষার্থীর জন্য এখনো কোনো প্রকাশিত পরীক্ষার ফলাফল পাওয়া যায়নি।
        </div>
      ) : (
        <section className="glass-surface rounded-2xl p-6 sm:p-8">
          <div className="border-b border-slate-900/10 dark:border-white/10 pb-5 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                LEADER MANAGEMENT · অফিশিয়াল নম্বরপত্র
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {student.madrasaName}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                {activeExam.exam_name} · শিক্ষাবর্ষ {activeExam.year}
              </p>
            </div>
            <div className="text-left sm:text-right text-xs text-slate-600 dark:text-slate-300 space-y-0.5 font-mono">
              <p>আইডি: {student.studentId} · রোল: {student.rollNo}</p>
              <p>রেজিস্ট্রেশন: {student.regNo}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 text-sm">
            <div className="glass-subtle rounded-xl p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">শিক্ষার্থীর নাম</p>
              <p className="mt-0.5 font-bold text-slate-900 dark:text-white">{student.nameBn}</p>
            </div>
            <div className="glass-subtle rounded-xl p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">পিতার নাম</p>
              <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">{student.fatherNameBn}</p>
            </div>
            <div className="glass-subtle rounded-xl p-3.5">
              <p className="text-xs text-slate-500 dark:text-slate-400">জামাত / শ্রেণি</p>
              <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">{student.classNameBn}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900/15 dark:border-white/15 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-4">ক্রমিক ও কিতাব / বিষয়</th>
                  <th className="py-3 px-4 text-right">পূর্ণমান</th>
                  <th className="py-3 px-4 text-right">প্রাপ্ত নম্বর</th>
                  <th className="py-3 pl-4 text-right">বিভাগ / গ্রেড</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/5 dark:divide-white/5 text-sm">
                {activeExam.subjects.map((sub, i) => (
                  <tr key={sub.nameBn}>
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-xs text-slate-400 mr-2">{String(i + 1).padStart(2, '0')}.</span>
                      {sub.nameBn}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {sub.fullMarks}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {sub.obtainedMarks}
                    </td>
                    <td className="py-3 pl-4 text-right text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {sub.grade}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-900/15 dark:border-white/15 font-bold text-sm">
                  <td className="py-4 pr-4 text-slate-900 dark:text-white">সর্বমোট ফলাফল</td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {summary.totalFull}
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {summary.totalObtained} ({summary.percentage}%)
                  </td>
                  <td className="py-4 pl-4 text-right text-emerald-700 dark:text-emerald-400">
                    {summary.overallGrade}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
