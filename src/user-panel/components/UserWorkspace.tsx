import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import type { LeaderDbSnapshot, PortalTab, StudentRecord } from '../types';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../firebase';
import { OverviewTab } from './tabs/OverviewTab';
import { AttendanceTab } from './tabs/AttendanceTab';
import { HifzTab } from './tabs/HifzTab';
import { ResultsTab } from './tabs/ResultsTab';
import { FeesTab } from './tabs/FeesTab';
import { NoticesSupportTab } from './tabs/NoticesSupportTab';
import { ProfileTab } from './tabs/ProfileTab';

interface UserWorkspaceProps {
  db: LeaderDbSnapshot;
  student: StudentRecord;
  darkMode: boolean;
  onToggleTheme: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: { id: PortalTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'overview', label: 'সারসংক্ষেপ', icon: LayoutDashboard },
  { id: 'attendance', label: 'দৈনিক হাজিরা', icon: CalendarCheck2 },
  { id: 'hifz', label: 'হিফজ ও সবক', icon: BookOpen },
  { id: 'results', label: 'ফলাফল ও মার্কশিট', icon: Award },
  { id: 'fees', label: 'ফি ও রশিদ', icon: CreditCard },
  { id: 'notices', label: 'নোটিশ ও আবেদন', icon: Bell },
  { id: 'profile', label: 'প্রোফাইল ও উস্তাদ', icon: User },
];

export const UserWorkspace: React.FC<UserWorkspaceProps> = ({
  db,
  student,
  darkMode,
  onToggleTheme,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const madrasa = db.madrasas.find((m) => Number(m.id) === Number(student.madrasaId)) || null;

  const studentAttendance = db.attendance.filter(
    (a) => a.studentId.toUpperCase() === student.studentId.toUpperCase()
  );
  const studentHifz = db.hifzLogs.filter(
    (h) => h.studentId.toUpperCase() === student.studentId.toUpperCase()
  );
  const madrasaNotices = db.notices.filter(
    (n) => Number(n.madrasaId) === Number(student.madrasaId)
  );
  const madrasaTeachers = db.teachers.filter(
    (t) => Number(t.madrasaId) === Number(student.madrasaId)
  );
  const madrasaTransactions = db.transactions.filter(
    (t) => Number(t.madrasaId) === Number(student.madrasaId)
  );
  const studentLeaveRequests = db.leaveRequests.filter(
    (r) => r.studentId.toUpperCase() === student.studentId.toUpperCase()
  );
  const studentFeeRequests = db.feeRequests.filter(
    (f) => f.studentId.toUpperCase() === student.studentId.toUpperCase()
  );

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const handleSelectTab = (tab: PortalTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="glass-canvas min-h-screen flex text-slate-900 dark:text-slate-100 transition-colors">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs lg:hidden no-print"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Frosted Glass Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 w-64 p-4 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="glass-surface rounded-2xl p-4 h-full flex flex-col justify-between">
          <div>
            {/* Brand Header */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-900/10 dark:border-white/10">
              <div>
                <p className="text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                  LEADER MANAGEMENT
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  শিক্ষার্থী পোর্টাল
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Active Student Summary */}
            <div className="my-4 glass-subtle rounded-xl p-3">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {student.nameBn}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {student.classNameBn} · <span className="font-mono">{student.studentId}</span>
              </p>
            </div>

            {/* Primary Navigation */}
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Actions */}
          <div className="pt-4 border-t border-slate-900/10 dark:border-white/10 space-y-2">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-subtle w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-emerald-500/40 transition-colors"
            >
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                হেল্পলাইন
              </span>
              <span className="font-mono text-[11px]">{WHATSAPP_DISPLAY}</span>
            </a>

            <button
              type="button"
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-500/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              লগআউট করুন
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col p-4 lg:pl-0 lg:pr-6 lg:py-4">
        {/* Top Bar */}
        <header className="no-print glass-surface rounded-2xl px-4 sm:px-6 py-3 mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden glass-subtle p-2 rounded-xl text-slate-700 dark:text-slate-200 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex items-center gap-2 text-xs sm:text-sm">
              <span className="hidden sm:inline font-medium text-slate-500 dark:text-slate-400 truncate">
                {madrasa ? madrasa.madrasaName : student.madrasaName}
              </span>
              <span className="hidden sm:inline text-slate-400">/</span>
              <span className="font-bold text-slate-900 dark:text-white truncate">
                {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              রিয়েলটাইম সিঙ্ক
            </span>

            <a
              href="/"
              className="glass-subtle hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 transition-colors whitespace-nowrap"
            >
              হোম সাইট
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle Light/Dark Glass Theme"
              className="glass-subtle p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:border-emerald-500/40 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="w-full max-w-[1200px] flex-1">
          {activeTab === 'overview' && (
            <OverviewTab
              student={student}
              attendance={studentAttendance}
              hifzLogs={studentHifz}
              notices={madrasaNotices}
              leaveRequests={studentLeaveRequests}
              feeRequests={studentFeeRequests}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'attendance' && <AttendanceTab records={studentAttendance} />}

          {activeTab === 'hifz' && <HifzTab logs={studentHifz} />}

          {activeTab === 'results' && <ResultsTab student={student} />}

          {activeTab === 'fees' && (
            <FeesTab
              student={student}
              feeRequests={studentFeeRequests}
              transactions={madrasaTransactions}
            />
          )}

          {activeTab === 'notices' && (
            <NoticesSupportTab
              student={student}
              notices={madrasaNotices}
              leaveRequests={studentLeaveRequests}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              student={student}
              madrasa={madrasa}
              teachers={madrasaTeachers}
            />
          )}
        </main>
      </div>
    </div>
  );
};
