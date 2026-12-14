import React, { useState } from 'react';
import { BellRing, CheckCircle2, MessageSquare, Send } from 'lucide-react';
import type { LeaveRequestRecord, NoticeRecord, StudentRecord } from '../../types';
import { WHATSAPP_DISPLAY, WHATSAPP_URL, submitLeaveRequest } from '../../firebase';
import { formatShortDate } from '../../utils';

interface NoticesSupportTabProps {
  student: StudentRecord;
  notices: NoticeRecord[];
  leaveRequests: LeaveRequestRecord[];
}

export const NoticesSupportTab: React.FC<NoticesSupportTabProps> = ({
  student,
  notices,
  leaveRequests,
}) => {
  const [reqType, setReqType] = useState<'leave' | 'correction' | 'support'>('leave');
  const [title, setTitle] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const sortedNotices = [...notices].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const sortedRequests = [...leaveRequests].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim() || !details.trim()) {
      setFeedback({ type: 'err', msg: 'আবেদনের বিষয় এবং বিস্তারিত কারণ লিখুন।' });
      return;
    }

    setSubmitting(true);
    try {
      await submitLeaveRequest({
        madrasaId: student.madrasaId,
        studentId: student.studentId,
        studentName: student.nameBn,
        type: reqType,
        title: title.trim(),
        details: details.trim(),
        fromDate: reqType === 'leave' && fromDate ? fromDate : undefined,
        toDate: reqType === 'leave' && toDate ? toDate : undefined,
      });
      setTitle('');
      setDetails('');
      setFromDate('');
      setToDate('');
      setFeedback({
        type: 'ok',
        msg: 'আপনার আবেদনটি রিয়েলটাইমে এডমিন প্যানেলে সংরক্ষিত হয়েছে।',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'আবেদন পাঠাতে সমস্যা হয়েছে।',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Institution Notices */}
        <section className="lg:col-span-6 glass-surface rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <BellRing className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              প্রতিষ্ঠানের ঘোষণা ও নোটিশ
            </h2>
          </div>

          {sortedNotices.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              বর্তমানে কোনো নোটিশ প্রকাশিত নেই।
            </p>
          ) : (
            <div className="space-y-3">
              {sortedNotices.map((notice) => (
                <article key={notice.id} className="glass-subtle rounded-xl p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {notice.title}
                    </h3>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {formatShortDate(notice.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {notice.body}
                  </p>
                </article>
              ))}
            </div>
          )}

          {/* Direct WhatsApp Help Desk */}
          <div className="mt-6 pt-5 border-t border-slate-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                জরুরি সহায়তার জন্য হোয়াটসঅ্যাপ হেল্পলাইন
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {WHATSAPP_DISPLAY}
              </p>
            </div>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-subtle px-4 py-2 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:border-emerald-500/40 inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              WhatsApp-এ বার্তা দিন
            </a>
          </div>
        </section>

        {/* Leave / Correction Request Form */}
        <section className="lg:col-span-6 glass-surface rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            ছুটি / তথ্য সংশোধন আবেদন
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            আবেদন পাঠালে তা সরাসরি মাদ্রাসা এডমিন ডেটাবেসে সংরক্ষিত হবে।
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="glass-subtle p-1 rounded-xl grid grid-cols-3 gap-1">
              {(
                [
                  ['leave', 'ছুটির আবেদন'],
                  ['correction', 'তথ্য সংশোধন'],
                  ['support', 'অভিযোগ / সহায়তা'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setReqType(key)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    reqType === key
                      ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                আবেদনের বিষয়
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  reqType === 'leave'
                    ? 'যেমন: পারিবারিক কারণে ৩ দিনের ছুটি'
                    : 'যেমন: অভিভাবকের নাম / নম্বর সংশোধন'
                }
                className="glass-subtle w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                required
              />
            </div>

            {reqType === 'leave' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    শুরুর তারিখ
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="glass-subtle w-full px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    শেষের তারিখ
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="glass-subtle w-full px-3 py-2 rounded-xl text-xs font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                বিস্তারিত বিবরণ
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="আপনার আবেদনের বিস্তারিত এখানে লিখুন..."
                className="glass-subtle w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                required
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
              {submitting ? 'পাঠানো হচ্ছে...' : 'আবেদন জমা দিন'}
            </button>
          </form>
        </section>
      </div>

      {/* Request History */}
      <section className="glass-surface rounded-2xl p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          আপনার পাঠানো আবেদনের তালিকা
        </h3>

        {sortedRequests.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
            এখনো কোনো ছুটি বা সংশোধনের আবেদন করা হয়নি।
          </p>
        ) : (
          <div className="divide-y divide-slate-900/10 dark:divide-white/10">
            {sortedRequests.map((req) => (
              <div key={req.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {req.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {req.details}
                    {req.fromDate ? ` · (${req.fromDate} → ${req.toDate || req.fromDate})` : ''}
                  </p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span
                    className={`text-xs font-semibold ${
                      req.status === 'approved'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : req.status === 'reviewed'
                        ? 'text-sky-700 dark:text-sky-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {req.status === 'approved'
                      ? 'অনুমোদিত'
                      : req.status === 'reviewed'
                      ? 'পর্যালোচিত'
                      : 'অপেক্ষমাণ'}
                  </span>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {formatShortDate(req.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
