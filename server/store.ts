import fs from 'fs';
import path from 'path';
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, get, set, onValue, type Database } from 'firebase/database';
import { firebaseConfig } from './firebaseConfig.ts';

export interface PackageItem {
  id: number;
  name: string;
  nameBn: string;
  price: number;
  studentLimit: number;
  teacherLimit: number;
  bdOnly: boolean;
  popular: boolean;
  features: string[];
}

export interface MadrasaRecord {
  id: number;
  madrasaName: string;
  slug: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  country: string;
  address: string;
  adminName: string;
  adminUsername: string;
  adminPassword: string;
  packageId: number;
  packageName: string;
  pricePaid: number;
  referralCode: string;
  couponCode: string;
  status: 'active' | 'pending' | 'suspended';
  createdAt: string;
}

export interface StudentResultSubject {
  nameBn: string;
  fullMarks: number;
  obtainedMarks: number;
  grade: string;
}

export interface StudentRecord {
  studentId: string;
  regNo: string;
  madrasaId: number;
  madrasaName: string;
  nameBn: string;
  fatherNameBn: string;
  classNameBn: string;
  rollNo: string;
  phone?: string;
  status: 'active' | 'graduated' | 'inactive';
  years: string[];
  categories: { id: number; name_bn: string }[];
  exams: { id: number; year: string; categoryId: number; exam_name: string; is_published: number; subjects: StudentResultSubject[] }[];
}

export interface TeacherRecord {
  id: number;
  madrasaId: number;
  nameBn: string;
  designation: string;
  department: string;
  phone: string;
  salary: number;
  status: 'active' | 'inactive';
}

export interface AttendanceRecord {
  id: number;
  madrasaId: number;
  date: string;
  studentId: string;
  studentName: string;
  classNameBn: string;
  status: 'present' | 'absent' | 'late';
}

export interface HifzRecord {
  id: number;
  madrasaId: number;
  date: string;
  studentId: string;
  studentName: string;
  paraNo: number;
  sabaq: string;
  sabqi: string;
  amukhta: string;
  remarks: string;
}

export interface AccountTransaction {
  id: number;
  madrasaId: number;
  date: string;
  type: 'income' | 'expense';
  title: string;
  category: string;
  amount: number;
}

export interface NoticeRecord {
  id: number;
  madrasaId: number;
  title: string;
  body: string;
  createdAt: string;
}

export interface ReviewRecord {
  id: number;
  reviewerName: string;
  institutionName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ResellerRecord {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  district: string;
  experience: string;
  referralCode: string;
  status: 'pending' | 'approved';
  createdAt: string;
}

export interface LeadRecord {
  id: number;
  sessionId: string;
  name: string;
  mobile: string;
  institute: string;
  createdAt: string;
}

export interface ContactRecord {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface LeaveRequestRecord {
  id: string;
  madrasaId: number;
  studentId: string;
  studentName: string;
  type: 'leave' | 'correction' | 'support';
  title: string;
  details: string;
  fromDate?: string;
  toDate?: string;
  status: 'pending' | 'approved' | 'reviewed';
  createdAt: string;
}

export interface FeeRequestRecord {
  id: string;
  madrasaId: number;
  studentId: string;
  studentName: string;
  title: string;
  amount: number;
  method: string;
  trxId: string;
  status: 'pending' | 'verified';
  createdAt: string;
}

export interface AppDatabase {
  brandName: string;
  domain: string;
  supportEmail: string;
  supportPhone: string;
  packages: PackageItem[];
  madrasas: MadrasaRecord[];
  students: StudentRecord[];
  teachers: TeacherRecord[];
  attendance: AttendanceRecord[];
  hifzLogs: HifzRecord[];
  transactions: AccountTransaction[];
  notices: NoticeRecord[];
  reviews: ReviewRecord[];
  resellers: ResellerRecord[];
  leads: LeadRecord[];
  contacts: ContactRecord[];
  leaveRequests?: LeaveRequestRecord[];
  feeRequests?: FeeRequestRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB: AppDatabase = {
  brandName: 'LEADER MANAGEMENT',
  domain: 'leadermanagement.com',
  supportEmail: 'support@leadermanagement.com',
  supportPhone: '+880 1708038157',
  packages: [
    {
      id: 4,
      name: 'Mini Package',
      nameBn: 'মিনি প্যাকেজ',
      price: 0,
      studentLimit: 100,
      teacherLimit: 5,
      bdOnly: true,
      popular: false,
      features: ['Academic & Admission', 'QR & Biometric Attendance', 'Result & Marksheet', 'Hifz & Sabaq Tracker', 'Accounts & Fees', 'Auto SMS Alerts']
    },
    {
      id: 2,
      name: 'Standard Package',
      nameBn: 'স্ট্যান্ডার্ড প্যাকেজ',
      price: 0,
      studentLimit: 500,
      teacherLimit: 15,
      bdOnly: true,
      popular: false,
      features: ['Academic & Admission', 'QR & Biometric Attendance', 'Befaq & Custom Marksheet', 'Hifz 30-Juz Visual Tracker', 'Complete Accounting', 'Online Admission Portal']
    },
    {
      id: 3,
      name: 'Premium Package',
      nameBn: 'প্রিমিয়াম প্যাকেজ',
      price: 0,
      studentLimit: 1000,
      teacherLimit: 35,
      bdOnly: false,
      popular: true,
      features: ['Unlimited All Modules', 'QR, Biometric & RFID', 'Multi-Design Result & Admit', 'Hifz, Sabaq & Amukhta', 'Payroll & Accounting', 'Google Drive Auto Backup']
    },
    {
      id: 9,
      name: 'Gold Package',
      nameBn: 'গোল্ড প্যাকেজ',
      price: 0,
      studentLimit: 2000,
      teacherLimit: 60,
      bdOnly: false,
      popular: false,
      features: ['All Premium Features', 'Multi-Branch Support', 'Custom Result Templates', 'Hostel & Meal Management', 'Library & Stock', 'Priority Support']
    },
    {
      id: 10,
      name: 'Platinum Package',
      nameBn: 'প্লাটিনাম প্যাকেজ',
      price: 0,
      studentLimit: 3500,
      teacherLimit: 100,
      bdOnly: false,
      popular: false,
      features: ['All Gold Features', 'Dedicated Cloud Partition', 'Custom SMS Sender ID', 'API & Mobile App Sync', 'Bulk Student Import', '24/7 Priority Support']
    },
    {
      id: 11,
      name: 'Enterprise Package',
      nameBn: 'এন্টারপ্রাইজ প্যাকেজ',
      price: 0,
      studentLimit: 10000,
      teacherLimit: 500,
      bdOnly: false,
      popular: false,
      features: ['10,000+ Students Capacity', 'Custom Branding Options', 'All ERP Modules Unlocked', 'Dedicated Account Manager', 'Automated Backup & Audit', 'Lifetime Free Updates']
    }
  ],
  madrasas: [
    {
      id: 1,
      madrasaName: 'আল-ফারুক ইসলামিয়া মাদ্রাসা',
      slug: 'al-farooq',
      phone: '01708038157',
      whatsappNumber: '01708038157',
      email: 'info@leadermanagement.com',
      country: 'BD',
      address: 'মিরপুর-১০, ঢাকা, বাংলাদেশ',
      adminName: 'মাওলানা আব্দুল্লাহ',
      adminUsername: 'admin',
      adminPassword: 'password123',
      packageId: 3,
      packageName: 'Premium Package',
      pricePaid: 0,
      referralCode: '',
      couponCode: '',
      status: 'active',
      createdAt: '2026-01-15T10:00:00.000Z'
    },
    {
      id: 2,
      madrasaName: 'দারুল কুরআন ক্যাডেট মাদ্রাসা',
      slug: 'darul-quran',
      phone: '01700000000',
      whatsappNumber: '01700000000',
      email: 'demo@leadermanagement.com',
      country: 'BD',
      address: 'উত্তরা, ঢাকা, বাংলাদেশ',
      adminName: 'মুফতি আব্দুর রহমান',
      adminUsername: 'demo',
      adminPassword: 'demo123',
      packageId: 2,
      packageName: 'Standard Package',
      pricePaid: 0,
      referralCode: '',
      couponCode: '',
      status: 'active',
      createdAt: '2026-02-01T10:00:00.000Z'
    }
  ],
  students: [
    {
      studentId: 'MM1001',
      regNo: '2026101',
      madrasaId: 1,
      madrasaName: 'আল-ফারুক ইসলামিয়া মাদ্রাসা',
      nameBn: 'মুহাম্মাদ আব্দুল্লাহ আল-মামুন',
      fatherNameBn: 'মুহাম্মাদ ইব্রাহিম খলিল',
      classNameBn: 'মিশকাত জামাত',
      rollNo: '০১',
      phone: '01711223344',
      status: 'active',
      years: ['2026', '2025'],
      categories: [
        { id: 1, name_bn: 'কওমী / কিতাব বিভাগ' },
        { id: 2, name_bn: 'হিফজ ও তাজবীদ বিভাগ' }
      ],
      exams: [
        {
          id: 101,
          year: '2026',
          categoryId: 1,
          exam_name: 'বার্ষিক কেন্দ্রীয় পরীক্ষা ২০২৬',
          is_published: 1,
          subjects: [
            { nameBn: 'মিশকাতুল মাসাবীহ (১ম খণ্ড)', fullMarks: 100, obtainedMarks: 94, grade: 'মুমতায (A+)' },
            { nameBn: 'মিশকাতুল মাসাবীহ (২য় খণ্ড)', fullMarks: 100, obtainedMarks: 91, grade: 'মুমতায (A+)' },
            { nameBn: 'তাফসীরে জালালাইন শরীফ', fullMarks: 100, obtainedMarks: 89, grade: 'মুমতায (A+)' },
            { nameBn: 'হিদায়া আখীরাইন (ফিকহ)', fullMarks: 100, obtainedMarks: 86, grade: 'মুমতায (A+)' },
            { nameBn: 'নূরুল আনওয়ার (উসূলে ফিকহ)', fullMarks: 100, obtainedMarks: 84, grade: 'মুমতায (A+)' },
            { nameBn: 'আরবি সাহিত্য ও ইনশা', fullMarks: 100, obtainedMarks: 88, grade: 'মুমতায (A+)' }
          ]
        },
        {
          id: 102,
          year: '2026',
          categoryId: 2,
          exam_name: 'হিফজ ত্রৈমাসিক মূল্যায়ন ২০২৬',
          is_published: 1,
          subjects: [
            { nameBn: 'সবক ও আমুক্তা (৩০ পারা)', fullMarks: 100, obtainedMarks: 96, grade: 'মুমতায (A+)' },
            { nameBn: 'তাজবীদ ও মাখরাজ', fullMarks: 100, obtainedMarks: 92, grade: 'মুমতায (A+)' },
            { nameBn: 'মাসনূন দোয়া ও আদব', fullMarks: 100, obtainedMarks: 95, grade: 'মুমতায (A+)' }
          ]
        },
        {
          id: 103,
          year: '2025',
          categoryId: 1,
          exam_name: 'বার্ষিক পরীক্ষা ২০২৫',
          is_published: 1,
          subjects: [
            { nameBn: 'শরহে বিকায়া', fullMarks: 100, obtainedMarks: 88, grade: 'মুমতায (A+)' },
            { nameBn: 'মুখতাসারুল মাআনী', fullMarks: 100, obtainedMarks: 85, grade: 'মুমতায (A+)' },
            { nameBn: 'উসূলুশ শাশী', fullMarks: 100, obtainedMarks: 90, grade: 'মুমতায (A+)' }
          ]
        }
      ]
    },
    {
      studentId: 'MM1002',
      regNo: '2026102',
      madrasaId: 1,
      madrasaName: 'আল-ফারুক ইসলামিয়া মাদ্রাসা',
      nameBn: 'হাফেজ সাইফুল ইসলাম',
      fatherNameBn: 'মাওলানা আব্দুস সালাম',
      classNameBn: 'হিফজুল কুরআন (তাকমীল)',
      rollNo: '০৩',
      phone: '01811223344',
      status: 'active',
      years: ['2026'],
      categories: [
        { id: 2, name_bn: 'হিফজ বিভাগ' }
      ],
      exams: [
        {
          id: 201,
          year: '2026',
          categoryId: 2,
          exam_name: 'বার্ষিক হিফজ মুসাবাকাহ ২০২৬',
          is_published: 1,
          subjects: [
            { nameBn: 'কুরআন মাজীদ (১-১৫ পারা)', fullMarks: 100, obtainedMarks: 95, grade: 'মুমতায (A+)' },
            { nameBn: 'কুরআন মাজীদ (১৬-৩০ পারা)', fullMarks: 100, obtainedMarks: 93, grade: 'মুমতায (A+)' },
            { nameBn: 'তাজবীদ ও তারতীল', fullMarks: 100, obtainedMarks: 90, grade: 'মুমতায (A+)' }
          ]
        }
      ]
    }
  ],
  teachers: [
    {
      id: 1,
      madrasaId: 1,
      nameBn: 'মাওলানা আব্দুল্লাহ',
      designation: 'মুহতামিম (অধ্যক্ষ)',
      department: 'কিতাব বিভাগ',
      phone: '01708038157',
      salary: 25000,
      status: 'active'
    },
    {
      id: 2,
      madrasaId: 1,
      nameBn: 'হাফেজ ক্বারী ইউসুফ আলী',
      designation: 'প্রধান হিফজ শিক্ষক',
      department: 'হিফজ বিভাগ',
      phone: '01722334455',
      salary: 18000,
      status: 'active'
    },
    {
      id: 3,
      madrasaId: 1,
      nameBn: 'মুফতি মাহমুদুল হাসান',
      designation: 'মুহাদ্দিস',
      department: 'কিতাব বিভাগ',
      phone: '01911223344',
      salary: 20000,
      status: 'active'
    }
  ],
  attendance: [
    {
      id: 1,
      madrasaId: 1,
      date: '2026-12-14',
      studentId: 'MM1001',
      studentName: 'মুহাম্মাদ আব্দুল্লাহ আল-মামুন',
      classNameBn: 'মিশকাত জামাত',
      status: 'present'
    },
    {
      id: 2,
      madrasaId: 1,
      date: '2026-12-14',
      studentId: 'MM1002',
      studentName: 'হাফেজ সাইফুল ইসলাম',
      classNameBn: 'হিফজুল কুরআন (তাকমীল)',
      status: 'present'
    }
  ],
  hifzLogs: [
    {
      id: 1,
      madrasaId: 1,
      date: '2026-12-14',
      studentId: 'MM1002',
      studentName: 'হাফেজ সাইফুল ইসলাম',
      paraNo: 28,
      sabaq: 'সূরা মুজাদালা ১-১০ আয়াত',
      sabqi: 'পারা ২৭ পূর্ণ',
      amukhta: 'পারা ১-১৫ দোহরানো',
      remarks: 'মুমতায — তাজবীদ চমৎকার'
    }
  ],
  transactions: [
    {
      id: 1,
      madrasaId: 1,
      date: '2026-12-10',
      type: 'income',
      title: 'মাসিক বেতন কালেকশন (মিশকাত জামাত)',
      category: 'শিক্ষার্থী ফি',
      amount: 45000
    },
    {
      id: 2,
      madrasaId: 1,
      date: '2026-12-12',
      type: 'income',
      title: 'ভর্তি ও সেশন ফি',
      category: 'ভর্তি ফি',
      amount: 28000
    },
    {
      id: 3,
      madrasaId: 1,
      date: '2026-12-13',
      type: 'expense',
      title: 'বিদ্যুৎ ও ইউটিলিটি বিল',
      category: 'অফিস খরচ',
      amount: 6500
    }
  ],
  notices: [
    {
      id: 1,
      madrasaId: 1,
      title: 'বার্ষিক পরীক্ষার ফলাফল প্রকাশিত হয়েছে',
      body: 'সকল শিক্ষার্থী ও অভিভাবককে রেজাল্ট পোর্টাল থেকে আইডি দিয়ে মার্কশিট সংগ্রহ করার জন্য অনুরোধ করা হলো।',
      createdAt: '2026-12-14T06:00:00.000Z'
    },
    {
      id: 2,
      madrasaId: 1,
      title: 'নতুন শিক্ষাবর্ষের ভর্তি কার্যক্রম শুরু',
      body: 'আগামী ১লা শাওয়াল থেকে কিতাব, হিফজ ও নূরানী বিভাগে নতুন ভর্তি শুরু হবে।',
      createdAt: '2026-12-12T08:00:00.000Z'
    }
  ],
  reviews: [
    {
      id: 1,
      reviewerName: 'মুফতি গোলাম কিবরিয়া বায়েজিদ',
      institutionName: 'মারকাযুস সালাম আইডিয়াল মাদ্রাসা',
      rating: 5,
      comment: 'LEADER MANAGEMENT সফটওয়্যারটি ব্যবহার করে আমাদের প্রতিষ্ঠানের রেজাল্ট, ছবক ও হিসাব-নিকাশ অনেক সহজ ও ডিজিটাল হয়েছে।',
      createdAt: '2026-03-10T09:00:00.000Z'
    },
    {
      id: 2,
      reviewerName: 'মাওলানা মিজানুর রহমান',
      institutionName: 'দারুল কুরআন ক্যাডেট মাদরাসা',
      rating: 5,
      comment: 'অত্যন্ত সুন্দর ও সুবিন্যস্ত ব্যবস্থাপনা। হিফজ ট্র্যাকার ও অটো এসএমএস ফিচারটি অভিভাবকদের মাঝে দারুণ সাড়া ফেলেছে।',
      createdAt: '2026-04-12T14:30:00.000Z'
    },
    {
      id: 3,
      reviewerName: 'মুফতি সাজ্জাদ হোসাইন',
      institutionName: 'জামিয়াতুল মাআরিফ আল-ইসলামিয়া',
      rating: 5,
      comment: 'এক ক্লিকেই বেফাক ও কাস্টম মার্কশিট তৈরি করা যায় এবং সাপোর্ট টিম খুবই আন্তরিক।',
      createdAt: '2026-05-05T11:20:00.000Z'
    }
  ],
  resellers: [
    {
      id: 1,
      fullName: 'মোঃ তারিকুল ইসলাম',
      phone: '01711000000',
      email: 'tariq@leadermanagement.com',
      district: 'ঢাকা',
      experience: '৫ বছর সফটওয়্যার সেলস অভিজ্ঞতা',
      referralCode: 'RMM11XY',
      status: 'approved',
      createdAt: '2026-02-10T08:00:00.000Z'
    }
  ],
  leads: [],
  contacts: [],
  leaveRequests: [],
  feeRequests: []
};

let cachedDb: AppDatabase | null = null;
let rtdb: Database | null = null;
let lastLocalWriteAt = 0;

function toArray<T>(val: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(val)) return val as T[];
  if (val && typeof val === 'object') return Object.values(val) as T[];
  return fallback;
}

function normalizeDb(raw: Partial<AppDatabase> | null | undefined, useDefaultsForEmpty = false): AppDatabase {
  const src = raw || {};
  const def = DEFAULT_DB;
  const studentsRaw = toArray<StudentRecord>(src.students, useDefaultsForEmpty ? def.students : []);
  const students = studentsRaw.map((s) => ({
    ...s,
    years: toArray<string>(s.years, ['2026']),
    categories: toArray<{ id: number; name_bn: string }>(s.categories, []),
    exams: toArray<StudentRecord['exams'][number]>(s.exams, []).map((ex) => ({
      ...ex,
      subjects: toArray<StudentResultSubject>(ex.subjects, []),
    })),
  }));

  const replaceLegacyPhone = (val: string | undefined): string => {
    if (!val) return '';
    return val
      .replace(/\+?880\s*1832059034/g, '+880 1708038157')
      .replace(/\+?880\s*1601059034/g, '+880 1708038157')
      .replace(/01832059034/g, '01708038157')
      .replace(/01601059034/g, '01708038157');
  };

  return {
    brandName: src.brandName || def.brandName,
    domain: src.domain || def.domain,
    supportEmail: src.supportEmail || def.supportEmail,
    supportPhone: replaceLegacyPhone(src.supportPhone) || def.supportPhone,
    packages: toArray<PackageItem>(src.packages, def.packages),
    madrasas: toArray<MadrasaRecord>(src.madrasas, useDefaultsForEmpty ? def.madrasas : []).map((m) => ({
      ...m,
      phone: replaceLegacyPhone(m.phone),
      whatsappNumber: replaceLegacyPhone(m.whatsappNumber),
    })),
    students,
    teachers: toArray<TeacherRecord>(src.teachers, useDefaultsForEmpty ? def.teachers : []).map((t) => ({
      ...t,
      phone: replaceLegacyPhone(t.phone),
    })),
    attendance: toArray<AttendanceRecord>(src.attendance, []),
    hifzLogs: toArray<HifzRecord>(src.hifzLogs, []),
    transactions: toArray<AccountTransaction>(src.transactions, []),
    notices: toArray<NoticeRecord>(src.notices, []),
    reviews: toArray<ReviewRecord>(src.reviews, useDefaultsForEmpty ? def.reviews : []),
    resellers: toArray<ResellerRecord>(src.resellers, useDefaultsForEmpty ? def.resellers : []),
    leads: toArray<LeadRecord>(src.leads, []),
    contacts: toArray<ContactRecord>(src.contacts, []),
    leaveRequests: toArray<LeaveRequestRecord>(src.leaveRequests, []),
    feeRequests: toArray<FeeRequestRecord>(src.feeRequests, []),
  };
}

function writeLocalDbFile(db: AppDatabase): void {
  try {
    ensureDir();
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.warn('[Store] Failed to persist db.json:', err);
  }
}

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export async function initFirebaseStore(): Promise<void> {
  const localDb = getDb();
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    rtdb = getDatabase(app);
    const rootRef = ref(rtdb, 'leader_management');

    const snapshot = await get(rootRef);
    if (snapshot.exists() && snapshot.val()) {
      const rawRemoteStr = JSON.stringify(snapshot.val());
      const remoteDb = normalizeDb(snapshot.val() as Partial<AppDatabase>, false);
      // Ensure at least seeded madrasas/packages exist if remote node was partially created
      if (!remoteDb.madrasas.length) remoteDb.madrasas = localDb.madrasas;
      if (!remoteDb.packages.length) remoteDb.packages = localDb.packages;
      cachedDb = remoteDb;
      writeLocalDbFile(remoteDb);
      if (rawRemoteStr.includes('1832059034') || rawRemoteStr.includes('1601059034')) {
        lastLocalWriteAt = Date.now();
        await set(rootRef, JSON.parse(JSON.stringify(remoteDb)));
      }
      console.log('[Firebase RTDB] Hydrated store from Firebase Realtime Database.');
    } else {
      const cleanSeed = JSON.parse(JSON.stringify(localDb));
      lastLocalWriteAt = Date.now();
      await set(rootRef, cleanSeed);
      console.log('[Firebase RTDB] Seeded initial data to Firebase Realtime Database.');
    }

    onValue(
      rootRef,
      (snap) => {
        if (!snap.exists() || !snap.val()) return;
        if (Date.now() - lastLocalWriteAt < 1200) return;
        const incoming = normalizeDb(snap.val() as Partial<AppDatabase>, false);
        if (!incoming.madrasas.length) incoming.madrasas = cachedDb?.madrasas || DEFAULT_DB.madrasas;
        if (!incoming.packages.length) incoming.packages = cachedDb?.packages || DEFAULT_DB.packages;
        cachedDb = incoming;
        writeLocalDbFile(incoming);
      },
      (err) => {
        console.warn('[Firebase RTDB] Listener warning:', err);
      }
    );
  } catch (err) {
    console.warn('[Firebase RTDB] Running with local JSON fallback:', err);
  }
}

export function getDb(): AppDatabase {
  if (cachedDb) return cachedDb;
  ensureDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AppDatabase>;
      cachedDb = normalizeDb(parsed, true);
      return cachedDb;
    } catch {
      // Fallback to default seed
    }
  }
  cachedDb = JSON.parse(JSON.stringify(DEFAULT_DB)) as AppDatabase;
  writeLocalDbFile(cachedDb);
  return cachedDb;
}

export function saveDb(db: AppDatabase): void {
  cachedDb = db;
  writeLocalDbFile(db);
  if (rtdb) {
    try {
      lastLocalWriteAt = Date.now();
      const cleanDb = JSON.parse(JSON.stringify(db));
      set(ref(rtdb, 'leader_management'), cleanDb).catch((err) => {
        console.warn('[Firebase RTDB] Sync write error:', err);
      });
    } catch (err) {
      console.warn('[Firebase RTDB] Serialization error:', err);
    }
  }
}

export function isSlugAvailable(slug: string): boolean {
  const clean = slug.trim().toLowerCase();
  if (!clean || clean.length < 3 || !/^[a-z0-9-]+$/.test(clean)) return false;
  const reserved = new Set(['admin', 'api', 'login', 'signup', 'www', 'portal', 'assets', 'uploads', 'result', 'dashboard']);
  if (reserved.has(clean)) return false;
  const db = getDb();
  return !db.madrasas.some(m => m.slug.toLowerCase() === clean);
}

export function isUsernameAvailable(username: string): boolean {
  const clean = username.trim().toLowerCase();
  if (!clean || clean.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(clean)) return false;
  const db = getDb();
  return !db.madrasas.some(m => m.adminUsername.toLowerCase() === clean);
}

export function checkReferral(code: string): { valid: boolean; discountPercent: number; discount_percent: number; message: string } {
  const clean = code.trim().toUpperCase();
  if (!clean) return { valid: false, discountPercent: 0, discount_percent: 0, message: 'রেফারেল কোড লিখুন' };
  const db = getDb();
  const matched = db.resellers.find(r => r.referralCode.toUpperCase() === clean);
  if (matched || ['RMM11XY', 'RSL12AB', 'LEADER25'].includes(clean)) {
    return {
      valid: true,
      discountPercent: 25,
      discount_percent: 25,
      message: 'রেফারেল কোড যাচাই হয়েছে! (সব প্যাকেজ বর্তমানে সম্পূর্ণ ফ্রি ৳০)'
    };
  }
  return { valid: false, discountPercent: 0, discount_percent: 0, message: 'সঠিক রেফারেল কোড পাওয়া যায়নি (যেমন: LEADER25 বা RMM11XY)' };
}

export function checkCoupon(code: string): { valid: boolean; discount_percent: number; message: string } {
  const clean = code.trim().toUpperCase();
  if (['SAVE20', 'FREE100', 'LEADER25', 'WELCOME'].includes(clean)) {
    return {
      valid: true,
      discount_percent: 100,
      message: 'কুপন প্রয়োগ হয়েছে! সকল প্যাকেজ এখন সম্পূর্ণ ফ্রি (৳০)।'
    };
  }
  return { valid: false, discount_percent: 0, message: 'অকার্যকর কুপন কোড। (তবে এখন সব প্যাকেজ কুপন ছাড়াই সম্পূর্ণ ফ্রি!)' };
}
