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
  packageId: number;
  packageName: string;
  pricePaid: number;
  status: 'active' | 'pending' | 'suspended';
  createdAt: string;
}

export interface StudentResultSubject {
  nameBn: string;
  fullMarks: number;
  obtainedMarks: number;
  grade: string;
}

export interface StudentExam {
  id: number;
  year: string;
  categoryId: number;
  exam_name: string;
  is_published: number;
  subjects: StudentResultSubject[];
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
  exams: StudentExam[];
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

export interface LeaderDbSnapshot {
  brandName: string;
  supportEmail: string;
  supportPhone: string;
  madrasas: MadrasaRecord[];
  students: StudentRecord[];
  teachers: TeacherRecord[];
  attendance: AttendanceRecord[];
  hifzLogs: HifzRecord[];
  transactions: AccountTransaction[];
  notices: NoticeRecord[];
  leaveRequests: LeaveRequestRecord[];
  feeRequests: FeeRequestRecord[];
}

export type PortalTab =
  | 'overview'
  | 'attendance'
  | 'hifz'
  | 'results'
  | 'fees'
  | 'notices'
  | 'profile';
