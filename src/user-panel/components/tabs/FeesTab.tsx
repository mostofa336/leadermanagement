import React, { useState } from 'react';
import { CheckCircle2, Receipt, Send } from 'lucide-react';
import type { AccountTransaction, FeeRequestRecord, StudentRecord } from '../../types';
import { submitFeeRequest } from '../../firebase';
import { formatCurrency, formatShortDate } from '../../utils';

interface FeesTabProps {
  student: StudentRecord;
  feeRequests: FeeRequestRecord[];
  transactions: AccountTransaction[];
}

export const FeesTab: React.FC<FeesTabProps> = ({ student, feeRequests, transactions }) => {
  const [title, setTitle] = useState('মাসিক বেতন ও বোর্ডিং ফি');
  const [amount, setAmount] = useState('1500');
  const [method, setMethod] = useState('bKash');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const studentFeeRecords = [...feeRequests].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  const institutionIncome = transactions
    .filter((t) => t.type === 'income')
    .slice(0, 6);

  const totalSubmitted = studentFeeRecords.reduce((s, r) => s + Number(r.amount || 0), 0);
  const verifiedTotal = studentFeeRecords
    .filter((r) => r.status === 'verified')
    .reduce((s, r) => s + Number(r.amount || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsedAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFeedback({ type: 'err', msg: 'ফি-এর বিবরণ এবং সঠিক টাকার পরিমাণ লিখুন।' });
      return;
    }

    if (method !== 'Cash' && !trxId.trim()) {
      setFeedback({ type: 'err', msg: 'অনলাইন পেমেন্টের জন্য TrxID / রেফারেন্স নম্বর দিন।' });
      return;
    }

    setSubmitting(true);
    try {
      await submitFeeRequest({
        madrasaId: student.madrasaId,
        studentId: student.studentId,
        studentName: student.nameBn,
        title: title.trim(),
        amount: parsedAmount,
        method,
        trxId: trxId.trim() || 'OFFICE-CASH',
      });
      setTrxId('');
      setFeedback({
        type: 'ok',
        msg: 'আপনার ফি রশিদ সফলভাবে জমা হয়েছে এবং এডমিন যাচাইয়ের জন্য পাঠানো হয়েছে।',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'রশিদ জমা দিতে সমস্যা হয়েছে।',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">মোট জমাকৃত ফি রশিদ</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {studentFeeRecords.length} টি
          </p>
        </div>
        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">মোট দাখিলকৃত পরিমাণ</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(totalSubmitted)}
          </p>
        </div>
        <div className="glass-surface rounded-2xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">যাচাইকৃত পরিশোধ</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
            {formatCurrency(verifiedTotal)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Submit Payment Receipt */}
        <section className="lg:col-span-5 glass-surface rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-1">
            <Receipt className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              ফি / পেমেন্ট তথ্য জমা দিন
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
            বিকাশ, নগদ, রকেট বা অফিসে নগদ পরিশোধের পর TrxID জমা দিন।
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                ফি-এর খাত / শিরোনাম
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="glass-subtle w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  পরিমাণ (৳)
                </label>
                <input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="glass-subtle w-full px-3.5 py-2.5 rounded-xl text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  মাধ্যম
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="glass-subtle w-full px-3 py-2.5 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                >
                  <option value="bKash" className="bg-white dark:bg-slate-900">bKash</option>
                  <option value="Nagad" className="bg-white dark:bg-slate-900">Nagad</option>
                  <option value="Rocket" className="bg-white dark:bg-slate-900">Rocket</option>
                  <option value="Bank" className="bg-white dark:bg-slate-900">Bank Transfer</option>
                  <option value="Cash" className="bg-white dark:bg-slate-900">Office Cash</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Transaction ID / রশিদ নম্বর
              </label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder="যেমন: BKA89X721P"
                className="glass-subtle w-full px-3.5 py-2.5 rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            {feedback && (
              <div
                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium flex items-start gap-2 ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300'
                }`}
              >
                {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                <span>{feedback.msg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'জমা হচ্ছে...' : 'রশিদ জমা দিন'}
            </button>
          </form>
        </section>

        {/* Submitted Receipts & Institution Fee Activity */}
        <section className="lg:col-span-7 space-y-6">
          <div className="glass-surface rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              আপনার জমাকৃত ফি রশিদ তালিকা
            </h3>

            {studentFeeRecords.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                এখনো কোনো ফি রশিদ জমা দেওয়া হয়নি।
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900/10 dark:border-white/10 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-3">বিবরণ ও তারিখ</th>
                      <th className="py-2.5 px-3">মাধ্যম / TrxID</th>
                      <th className="py-2.5 px-3 text-right">পরিমাণ</th>
                      <th className="py-2.5 pl-3 text-right">অবস্থা</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/5 dark:divide-white/5 text-sm">
                    {studentFeeRecords.map((rec) => (
                      <tr key={rec.id}>
                        <td className="py-3 pr-3">
                          <p className="font-medium text-slate-900 dark:text-white">{rec.title}</p>
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {formatShortDate(rec.createdAt)}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-xs font-mono text-slate-600 dark:text-slate-300">
                          {rec.method} · {rec.trxId}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                          {formatCurrency(rec.amount)}
                        </td>
                        <td className="py-3 pl-3 text-right text-xs font-semibold">
                          <span
                            className={
                              rec.status === 'verified'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }
                          >
                            {rec.status === 'verified' ? 'যাচাইকৃত' : 'অপেক্ষমাণ'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {institutionIncome.length > 0 && (
            <div className="glass-surface rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                প্রতিষ্ঠানের সাম্প্রতিক ফি খাত
              </h3>
              <div className="divide-y divide-slate-900/5 dark:divide-white/5 text-xs">
                {institutionIncome.map((tx) => (
                  <div key={tx.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{tx.title}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {formatShortDate(tx.date)}
                      </span>
                    </div>
                    <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
