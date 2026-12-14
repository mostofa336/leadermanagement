import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Building2, Lock, Moon, Phone, ShieldCheck, Sun, UserCheck } from 'lucide-react';
import type { MadrasaRecord, StudentRecord } from '../types';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../firebase';

interface UserLoginViewProps {
  students: StudentRecord[];
  madrasas: MadrasaRecord[];
  initialSlug: string | null;
  loading: boolean;
  darkMode: boolean;
  onToggleTheme: () => void;
  onLogin: (student: StudentRecord) => void;
}

export const UserLoginView: React.FC<UserLoginViewProps> = ({
  students,
  madrasas,
  initialSlug,
  loading,
  darkMode,
  onToggleTheme,
  onLogin,
}) => {
  const [selectedMadrasaId, setSelectedMadrasaId] = useState<string>('all');
  const [studentQuery, setStudentQuery] = useState<string>('');
  const [phoneVerify, setPhoneVerify] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    if (initialSlug && madrasas.length > 0) {
      const matched = madrasas.find(
        (m) => m.slug.toLowerCase() === initialSlug.toLowerCase()
      );
      if (matched) {
        setSelectedMadrasaId(String(matched.id));
      }
    }
  }, [initialSlug, madrasas]);

  const activeMadrasa =
    selectedMadrasaId !== 'all'
      ? madrasas.find((m) => String(m.id) === selectedMadrasaId) || null
      : null;

  const filteredDemoStudents =
    selectedMadrasaId === 'all'
      ? students.slice(0, 3)
      : students.filter((s) => String(s.madrasaId) === selectedMadrasaId).slice(0, 3);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const q = studentQuery.trim().toLowerCase();
    if (!q) {
      setErrorMsg('অনুগ্রহ করে শিক্ষার্থীর আইডি বা রেজিস্ট্রেশন নম্বর লিখুন।');
      return;
    }

    const pool =
      selectedMadrasaId === 'all'
        ? students
        : students.filter((s) => String(s.madrasaId) === selectedMadrasaId);

    const match = pool.find(
      (s) =>
        s.studentId.toLowerCase() === q ||
        s.regNo.toLowerCase() === q
    );

    if (!match) {
      setErrorMsg('এই আইডি বা রেজিস্ট্রেশন নম্বরে কোনো শিক্ষার্থী পাওয়া যায়নি।');
      return;
    }

    if (phoneVerify.trim()) {
      const cleanInput = phoneVerify.replace(/\D/g, '');
      const cleanStored = (match.phone || '').replace(/\D/g, '');
      if (cleanStored && !cleanStored.endsWith(cleanInput.slice(-6))) {
        setErrorMsg('অভিভাবকের মোবাইল নম্বর মেলেনি। সঠিক নম্বর দিন অথবা খালি রেখে প্রবেশ করুন।');
        return;
      }
    }

    onLogin(match);
  };

  return (
    <div className="glass-canvas min-h-screen flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-8 transition-colors">
      {/* Top navigation strip */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          মূল ওয়েবসাইট
        </a>

        <div className="flex items-center gap-3">
          <a
            href="/login.php"
            className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap"
          >
            এডমিন লগইন
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Glass Theme"
            className="glass-subtle p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 transition-colors cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Frosted Glass Portal Card */}
      <main className="w-full max-w-md mx-auto my-8">
        <div className="glass-surface rounded-2xl p-6 sm:p-8">
          <div className="mb-6">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                LEADER MANAGEMENT
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {loading ? 'সংযুক্ত হচ্ছে...' : 'লাইভ পোর্টাল'}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {activeMadrasa ? activeMadrasa.madrasaName : 'শিক্ষার্থী ও অভিভাবক পোর্টাল'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              হাজিরা, হিফজ সবক, পরীক্ষার মার্কশিট এবং ফি স্ট্যাটাস দেখতে আপনার স্টুডেন্ট আইডি ব্যবহার করুন।
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {madrasas.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  প্রতিষ্ঠান নির্বাচন (ঐচ্ছিক)
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={selectedMadrasaId}
                    onChange={(e) => setSelectedMadrasaId(e.target.value)}
                    className="glass-subtle w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  >
                    <option value="all" className="bg-white dark:bg-slate-900">
                      সকল নিবন্ধিত প্রতিষ্ঠান
                    </option>
                    {madrasas.map((m) => (
                      <option key={m.id} value={String(m.id)} className="bg-white dark:bg-slate-900">
                        {m.madrasaName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                শিক্ষার্থী আইডি / রেজিস্ট্রেশন নম্বর
              </label>
              <div className="relative">
                <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                  placeholder="যেমন: MM1001 বা 2026101"
                  className="glass-subtle w-full pl-10 pr-4 py-2.5 rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                অভিভাবকের মোবাইল নম্বর (ঐচ্ছিক যাচাই)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  value={phoneVerify}
                  onChange={(e) => setPhoneVerify(e.target.value)}
                  placeholder="যেমন: 01711223344"
                  className="glass-subtle w-full pl-10 pr-4 py-2.5 rounded-xl text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading && students.length === 0}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <span>পোর্টালে প্রবেশ করুন</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Access */}
          {filteredDemoStudents.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-900/10 dark:border-white/10">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  দ্রুত ডেমো প্রবেশ
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  রিয়েলটাইম সিঙ্ক
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {filteredDemoStudents.map((st) => (
                  <button
                    key={st.studentId}
                    type="button"
                    onClick={() => onLogin(st)}
                    className="glass-subtle w-full text-left px-3.5 py-2.5 rounded-xl hover:border-emerald-500/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {st.nameBn}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {st.classNameBn} · {st.madrasaName}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                      {st.studentId}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer Support */}
      <footer className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>LEADER MANAGEMENT · রিয়েলটাইম স্টুডেন্ট পোর্টাল</span>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
        >
          <Phone className="w-3.5 h-3.5" />
          হেল্পলাইন (WhatsApp): {WHATSAPP_DISPLAY}
        </a>
      </footer>
    </div>
  );
};
