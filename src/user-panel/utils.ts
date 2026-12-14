import type { StudentExam, StudentRecord } from './types';

export function formatShortDate(isoOrDate?: string): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return `৳${Number(amount || 0).toLocaleString('en-US')}`;
}

export function getExamSummary(exam: StudentExam) {
  const subjects = exam.subjects || [];
  const totalFull = subjects.reduce((sum, s) => sum + Number(s.fullMarks || 0), 0);
  const totalObtained = subjects.reduce((sum, s) => sum + Number(s.obtainedMarks || 0), 0);
  const percentage = totalFull > 0 ? Math.round((totalObtained / totalFull) * 1000) / 10 : 0;

  let overallGrade = 'মুমতায (A+)';
  if (percentage < 33) overallGrade = 'রাসেব (F)';
  else if (percentage < 50) overallGrade = 'মাকবুল (C)';
  else if (percentage < 65) overallGrade = 'জাইয়িদ (B)';
  else if (percentage < 80) overallGrade = 'জাইয়িদ জিদ্দান (A)';

  return { totalFull, totalObtained, percentage, overallGrade };
}

export function computeOverallResultAvg(student: StudentRecord): number | null {
  const published = (student.exams || []).filter((e) => e.is_published === 1 && e.subjects.length > 0);
  if (published.length === 0) return null;
  const latest = published[0];
  return getExamSummary(latest).percentage;
}

export function extractPortalSlugFromPath(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/portal\/([^/?#]+)/i);
  return match ? decodeURIComponent(match[1]) : null;
}
