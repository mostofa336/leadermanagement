import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, onValue, get, set, type Database } from 'firebase/database';
import type {
  AccountTransaction,
  AttendanceRecord,
  FeeRequestRecord,
  HifzRecord,
  LeaderDbSnapshot,
  LeaveRequestRecord,
  MadrasaRecord,
  NoticeRecord,
  StudentExam,
  StudentRecord,
  StudentResultSubject,
  TeacherRecord,
} from './types';

// Mirrors /server/firebaseConfig.ts (Admin Panel Firebase config) so User Panel
// connects directly to the same Firebase project and RTDB instance in real time.
export const adminFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCoB3874mg-sbEkGmj-DdYwpApS3y6mako',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'leader-management-728eb.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://leader-management-728eb-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'leader-management-728eb',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'leader-management-728eb.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '565769766774',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:565769766774:web:d0e6d23d3b1fd5c9929c57',
};

const ROOT_PATH = 'leader_management';
const SUPPORT_WA = '01708038157';

let dbInstance: Database | null = null;

export function getPortalDatabase(): Database {
  if (!dbInstance) {
    const app = getApps().length > 0 ? getApps()[0] : initializeApp(adminFirebaseConfig);
    dbInstance = getDatabase(app);
  }
  return dbInstance;
}

function toArray<T>(val: unknown): T[] {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter((item): item is T => item !== null && item !== undefined);
  if (typeof val === 'object') {
    return Object.values(val as Record<string, T>).filter(
      (item): item is T => item !== null && item !== undefined
    );
  }
  return [];
}

function normalizeStudent(raw: StudentRecord): StudentRecord {
  const exams = toArray<StudentExam>(raw.exams).map((ex) => ({
    ...ex,
    subjects: toArray<StudentResultSubject>(ex.subjects),
  }));
  return {
    ...raw,
    years: toArray<string>(raw.years),
    categories: toArray<{ id: number; name_bn: string }>(raw.categories),
    exams,
  };
}

export function normalizeSnapshot(raw: Record<string, unknown> | null): LeaderDbSnapshot {
  const src = raw || {};
  return {
    brandName: typeof src.brandName === 'string' && src.brandName ? src.brandName : 'LEADER MANAGEMENT',
    supportEmail:
      typeof src.supportEmail === 'string' && src.supportEmail
        ? src.supportEmail
        : 'support@leadermanagement.com',
    supportPhone: SUPPORT_WA,
    madrasas: toArray<MadrasaRecord>(src.madrasas),
    students: toArray<StudentRecord>(src.students).map(normalizeStudent),
    teachers: toArray<TeacherRecord>(src.teachers),
    attendance: toArray<AttendanceRecord>(src.attendance),
    hifzLogs: toArray<HifzRecord>(src.hifzLogs),
    transactions: toArray<AccountTransaction>(src.transactions),
    notices: toArray<NoticeRecord>(src.notices),
    leaveRequests: toArray<LeaveRequestRecord>(src.leaveRequests),
    feeRequests: toArray<FeeRequestRecord>(src.feeRequests),
  };
}

export function subscribeLeaderDb(
  onData: (snapshot: LeaderDbSnapshot) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getPortalDatabase();
  const rootRef = ref(db, ROOT_PATH);
  let seededChecked = false;

  const unsubscribe = onValue(
    rootRef,
    async (snap) => {
      const val = snap.val() as Record<string, unknown> | null;
      if (!val && !seededChecked) {
        seededChecked = true;
        try {
          await fetch('/api/health');
        } catch {
          // Ignore cold-ping error; listener will still emit normalized state if reconnected
        }
        return;
      }
      onData(normalizeSnapshot(val));
    },
    (error) => {
      if (onError) onError(error);
    }
  );

  return unsubscribe;
}

export async function submitLeaveRequest(request: Omit<LeaveRequestRecord, 'id' | 'status' | 'createdAt'>): Promise<LeaveRequestRecord> {
  const db = getPortalDatabase();
  const listRef = ref(db, `${ROOT_PATH}/leaveRequests`);
  const snap = await get(listRef);
  const existing = toArray<LeaveRequestRecord>(snap.val());

  const entry: LeaveRequestRecord = {
    ...request,
    id: `LR-${Date.now().toString(36).toUpperCase()}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  await set(listRef, [entry, ...existing]);
  return entry;
}

export async function submitFeeRequest(
  request: Omit<FeeRequestRecord, 'id' | 'status' | 'createdAt'>
): Promise<FeeRequestRecord> {
  const db = getPortalDatabase();
  const listRef = ref(db, `${ROOT_PATH}/feeRequests`);
  const snap = await get(listRef);
  const existing = toArray<FeeRequestRecord>(snap.val());

  const entry: FeeRequestRecord = {
    ...request,
    id: `FEE-${Date.now().toString(36).toUpperCase()}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  await set(listRef, [entry, ...existing]);
  return entry;
}

export async function updateStudentPhone(studentId: string, newPhone: string): Promise<boolean> {
  const db = getPortalDatabase();
  const studentsRef = ref(db, `${ROOT_PATH}/students`);
  const snap = await get(studentsRef);
  const students = toArray<StudentRecord>(snap.val());

  let updated = false;
  const next = students.map((student) => {
    if (student.studentId.toUpperCase() === studentId.toUpperCase()) {
      updated = true;
      return { ...student, phone: newPhone.trim() };
    }
    return student;
  });

  if (updated) {
    await set(studentsRef, next);
  }
  return updated;
}

export const WHATSAPP_DISPLAY = '01708038157';
export const WHATSAPP_URL = 'https://wa.me/8801708038157';
