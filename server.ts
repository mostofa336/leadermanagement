import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import {
  getDb,
  saveDb,
  initFirebaseStore,
  isSlugAvailable,
  isUsernameAvailable,
  checkReferral,
  checkCoupon,
} from './server/store.ts';
import { firebaseConfig } from './server/firebaseConfig.ts';
import {
  renderSignupSuccessPage,
  renderLoginPage,
  renderDashboardPage,
  renderMarksheetPage,
  renderComparePackagesPage,
  renderProductsPage,
  renderAboutPage,
  renderResellerApplyPage,
  renderResellerLoginPage,
  renderReviewsPage,
  renderContactPage,
  renderPrivacyPage,
  renderTermsPage,
  renderPwaInstallGuidePage,
} from './server/pages.ts';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Resolve public/site dir cleanly for both dev and prod builds
function resolvePublicDir(): string {
  const distPath = path.resolve(process.cwd(), 'dist');
  const publicPath = path.resolve(process.cwd(), 'public');
  if (isProd && fs.existsSync(path.join(distPath, 'site'))) {
    return distPath;
  }
  return publicPath;
}

function sendSiteFile(res: Response, filename: string) {
  const baseDir = resolvePublicDir();
  const filePath = path.join(baseDir, 'site', filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).send('Page not found');
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.sendFile(filePath);
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie || '';
  const out: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  }
  return out;
}

function setSessionCookie(req: Request, res: Response, username: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = isHttps
    ? 'Path=/; HttpOnly; SameSite=None; Secure'
    : 'Path=/; HttpOnly; SameSite=Lax';
  res.setHeader('Set-Cookie', `lm_user=${encodeURIComponent(username)}; ${attrs}`);
}

function clearSessionCookie(req: Request, res: Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = isHttps
    ? 'Path=/; Max-Age=0; HttpOnly; SameSite=None; Secure'
    : 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  res.setHeader('Set-Cookie', `lm_user=; ${attrs}`);
}

function resolveActiveMadrasa(req: Request) {
  const db = getDb();
  const cookies = parseCookies(req);
  const username = String(req.query.u || cookies.lm_user || '').trim();
  if (!username) return null;
  return db.madrasas.find(m => m.adminUsername.toLowerCase() === username.toLowerCase()) || null;
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  const staticDir = resolvePublicDir();
  app.use('/assets', express.static(path.join(staticDir, 'assets')));
  app.use('/uploads', express.static(path.join(staticDir, 'uploads')));
  for (const iconFile of ['pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png', 'apple-touch-icon.png']) {
    app.get(`/${iconFile}`, (_req, res) => {
      const iconPath = path.join(staticDir, iconFile);
      if (fs.existsSync(iconPath)) {
        return res.sendFile(iconPath);
      }
      return res.status(404).end();
    });
  }
  app.get('/manifest.json', (_req, res) => {
    const mPath = path.join(staticDir, 'manifest.json');
    if (fs.existsSync(mPath)) {
      res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
      return res.sendFile(mPath);
    }
    return res.status(404).json({ error: 'manifest not found' });
  });
  app.get('/sw.js', (_req, res) => {
    const swPath = path.join(staticDir, 'sw.js');
    if (fs.existsSync(swPath)) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Service-Worker-Allowed', '/');
      return res.sendFile(swPath);
    }
    return res.status(404).type('application/javascript').send('// sw not found');
  });
  app.get('/api/firebase-config', (_req, res) => {
    res.json(firebaseConfig);
  });

  // 1. Landing Page Routes (bn / en / ar / ur)
  const handleLanding = (req: Request, res: Response) => {
    const lang = String(req.query.lang || 'bn').toLowerCase();
    if (lang === 'en') return sendSiteFile(res, 'index-en.html');
    if (lang === 'ar') return sendSiteFile(res, 'index-ar.html');
    if (lang === 'ur') return sendSiteFile(res, 'index-ur.html');
    return sendSiteFile(res, 'index.html');
  };
  app.get('/', handleLanding);
  app.get('/index.html', handleLanding);
  app.get('/index.php', handleLanding);
  app.get('/landing.php', handleLanding);

  // 2. Signup Page + Inline AJAX checks
  app.get(['/signup_madrasa.php', '/signup_madrasa.php.html'], (req: Request, res: Response) => {
    const ajaxCheck = String(req.query.ajax_check || '');
    const value = String(req.query.value || '');
    if (ajaxCheck === 'slug') {
      const ok = isSlugAvailable(value);
      return res.json({
        available: ok,
        message: ok ? 'স্লাগটি ব্যবহারের জন্য উন্মুক্ত!' : 'এই স্লাগটি ইতিমধ্যে ব্যবহৃত হয়েছে অথবা সঠিক নয়।',
      });
    }
    if (ajaxCheck === 'username') {
      const ok = isUsernameAvailable(value);
      return res.json({
        available: ok,
        message: ok ? 'ইউজারনেমটি খালি আছে!' : 'এই ইউজারনেমটি নেওয়া হয়ে গেছে।',
      });
    }
    if (ajaxCheck === 'referral') {
      return res.json(checkReferral(value));
    }
    const lang = String(req.query.lang || 'bn').toLowerCase();
    return sendSiteFile(res, lang === 'en' ? 'signup-en.html' : 'signup-bn.html');
  });

  app.get('/ajax_check_slug.php', (req: Request, res: Response) => {
    if (req.query.slug) {
      const ok = isSlugAvailable(String(req.query.slug));
      return res.json({ available: ok, message: ok ? 'Available!' : 'Already taken or invalid.' });
    }
    if (req.query.username) {
      const ok = isUsernameAvailable(String(req.query.username));
      return res.json({ available: ok, message: ok ? 'Available!' : 'Already taken or invalid.' });
    }
    return res.json({ available: false });
  });

  app.get('/ajax_check_coupon.php', (req: Request, res: Response) => {
    const code = String(req.query.code || '');
    return res.json(checkCoupon(code));
  });

  app.post('/process_signup.php', (req: Request, res: Response) => {
    const db = getDb();
    const b = req.body || {};
    const madrasaName = String(b.madrasa_name || '').trim() || 'নতুন প্রতিষ্ঠান';
    const rawSlug = String(b.slug || '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '-') || `inst-${Date.now()}`;
    const adminUsername = String(b.admin_username || '').trim() || `admin_${Date.now()}`;
    const pkgId = Number(b.package_id || 3);
    const pkg = db.packages.find(p => p.id === pkgId) || db.packages[2];

    const newRecord = {
      id: (db.madrasas[db.madrasas.length - 1]?.id || 0) + 1,
      madrasaName,
      slug: isSlugAvailable(rawSlug) ? rawSlug : `${rawSlug}-${Date.now().toString().slice(-4)}`,
      phone: String(b.phone || '').trim(),
      whatsappNumber: String(b.whatsapp_number || b.phone || '').trim(),
      email: String(b.email || '').trim(),
      country: String(b.country || 'BD').trim(),
      address: String(b.address || '').trim(),
      adminName: String(b.admin_name || 'Admin').trim(),
      adminUsername: isUsernameAvailable(adminUsername) ? adminUsername : `${adminUsername}_${Date.now().toString().slice(-3)}`,
      adminPassword: String(b.admin_password || '123456'),
      packageId: pkg.id,
      packageName: pkg.name,
      pricePaid: 0,
      referralCode: String(b.referral_code || '').trim(),
      couponCode: String(b.coupon_code || '').trim(),
      status: 'active' as const,
      createdAt: new Date().toISOString(),
    };

    db.madrasas.push(newRecord);
    saveDb(db);

    setSessionCookie(req, res, newRecord.adminUsername);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(renderSignupSuccessPage(newRecord));
  });

  // 3. Result Search & Marksheet Routes
  app.get(['/result.php', '/result.php.html'], (req: Request, res: Response) => {
    const db = getDb();
    const ajaxAction = String(req.query.ajax_action || '');
    const input = String(req.query.student_id_input || '').trim().toUpperCase();

    if (ajaxAction === 'verify_student') {
      const student = db.students.find(
        s => s.studentId.toUpperCase() === input || s.regNo.toUpperCase() === input
      );
      if (!student) {
        return res.json({
          error: true,
          message: 'স্টুডেন্ট আইডিটি পাওয়া যায়নি। ডেমো দেখতে MM1001 অথবা MM1002 ব্যবহার করুন।',
        });
      }
      return res.json({
        madrasa_id: student.madrasaId,
        matched_by: 'student_id',
        student_id: student.studentId,
        reg_no: student.regNo,
        name_bn: student.nameBn,
        status: student.status,
      });
    }

    if (ajaxAction === 'get_years') {
      const student = db.students.find(s => s.studentId.toUpperCase() === input || s.regNo.toUpperCase() === input);
      return res.json(student ? student.years : ['2026']);
    }

    if (ajaxAction === 'get_categories') {
      const student = db.students.find(s => s.studentId.toUpperCase() === input || s.regNo.toUpperCase() === input);
      return res.json(student ? student.categories : []);
    }

    if (ajaxAction === 'get_exams') {
      const student = db.students.find(s => s.studentId.toUpperCase() === input || s.regNo.toUpperCase() === input);
      const year = String(req.query.academic_year || '');
      const catId = Number(req.query.category_id || 0);
      if (!student) return res.json([]);
      const exams = student.exams
        .filter(e => (!year || e.year === year) && (!catId || e.categoryId === catId))
        .map(e => ({ id: e.id, exam_name: e.exam_name, is_published: e.is_published }));
      return res.json(exams);
    }

    // Full marksheet view when form submitted
    if (input && req.query.exam_id) {
      const student = db.students.find(s => s.studentId.toUpperCase() === input || s.regNo.toUpperCase() === input);
      if (student) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.send(renderMarksheetPage(student, Number(req.query.exam_id)));
      }
    }

    return sendSiteFile(res, 'result.html');
  });

  // 4. Auth & Main Dashboard Routes
  app.get('/login.php', (req: Request, res: Response) => {
    const cookies = parseCookies(req);
    const db = getDb();
    if (cookies.lm_user && !req.query.username && !req.query.switch) {
      const found = db.madrasas.find(m => m.adminUsername === cookies.lm_user);
      if (found) {
        return res.redirect(`/dashboard.php?u=${encodeURIComponent(found.adminUsername)}`);
      }
    }
    return res.send(renderLoginPage('', String(req.query.username || '')));
  });

  app.post('/login.php', (req: Request, res: Response) => {
    const db = getDb();
    const u = String(req.body?.username || '').trim();
    const p = String(req.body?.password || '').trim();
    const found = db.madrasas.find(
      m => (m.adminUsername.toLowerCase() === u.toLowerCase() || m.email.toLowerCase() === u.toLowerCase()) && m.adminPassword === p
    );
    if (!found) {
      return res.status(401).send(renderLoginPage('ইউজারনেম বা পাসওয়ার্ড সঠিক নয়। ডেমো হিসেবে admin / password123 ব্যবহার করুন।', u));
    }
    setSessionCookie(req, res, found.adminUsername);
    return res.redirect(303, `/dashboard.php?u=${encodeURIComponent(found.adminUsername)}`);
  });

  app.all(['/dashboard.php', '/dashboard'], (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) {
      return res.redirect('/login.php');
    }
    setSessionCookie(req, res, found.adminUsername);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(renderDashboardPage(found, getDb()));
  });

  app.post('/api/dashboard/students', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const b = req.body || {};
    const nextNum = 1001 + db.students.length;
    const student = {
      studentId: `MM${nextNum}`,
      regNo: `2026${101 + db.students.length}`,
      madrasaId: found.id,
      madrasaName: found.madrasaName,
      nameBn: String(b.nameBn || '').trim(),
      fatherNameBn: String(b.fatherNameBn || '').trim(),
      classNameBn: String(b.classNameBn || '').trim(),
      rollNo: String(b.rollNo || String(db.students.length + 1)).trim(),
      phone: String(b.phone || '').trim(),
      status: 'active' as const,
      years: ['2026'],
      categories: [{ id: 1, name_bn: 'কওমী / সাধারণ বিভাগ' }],
      exams: [],
    };
    db.students.push(student);
    saveDb(db);
    return res.json({ success: true, student });
  });

  app.post('/api/dashboard/teachers', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const b = req.body || {};
    const teacher = {
      id: (db.teachers[db.teachers.length - 1]?.id || 0) + 1,
      madrasaId: found.id,
      nameBn: String(b.nameBn || '').trim(),
      designation: String(b.designation || '').trim(),
      department: String(b.department || 'সাধারণ').trim(),
      phone: String(b.phone || '').trim(),
      salary: Number(b.salary || 0),
      status: 'active' as const,
    };
    db.teachers.push(teacher);
    saveDb(db);
    return res.json({ success: true, teacher });
  });

  app.post('/api/dashboard/attendance', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const studentId = String(req.body?.studentId || '').trim();
    const status = req.body?.status === 'absent' ? 'absent' as const : 'present' as const;
    const stu = db.students.find(s => s.studentId === studentId && s.madrasaId === found.id);
    if (!stu) return res.status(404).json({ success: false, error: 'Student not found' });
    const record = {
      id: (db.attendance[db.attendance.length - 1]?.id || 0) + 1,
      madrasaId: found.id,
      date: new Date().toISOString().slice(0, 10),
      studentId: stu.studentId,
      studentName: stu.nameBn,
      classNameBn: stu.classNameBn,
      status,
    };
    db.attendance.push(record);
    saveDb(db);
    return res.json({ success: true, record });
  });

  app.post('/api/dashboard/hifz', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const b = req.body || {};
    const stu = db.students.find(s => s.studentId === String(b.studentId || '') && s.madrasaId === found.id);
    const record = {
      id: (db.hifzLogs[db.hifzLogs.length - 1]?.id || 0) + 1,
      madrasaId: found.id,
      date: new Date().toISOString().slice(0, 10),
      studentId: stu?.studentId || String(b.studentId || ''),
      studentName: stu?.nameBn || 'শিক্ষার্থী',
      paraNo: Number(b.paraNo || 1),
      sabaq: String(b.sabaq || '').trim(),
      sabqi: String(b.sabqi || '').trim(),
      amukhta: String(b.amukhta || '').trim(),
      remarks: String(b.remarks || '').trim(),
    };
    db.hifzLogs.push(record);
    saveDb(db);
    return res.json({ success: true, record });
  });

  app.post('/api/dashboard/results', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const b = req.body || {};
    const stu = db.students.find(s => s.studentId === String(b.studentId || '') && s.madrasaId === found.id);
    if (!stu) return res.status(404).json({ success: false, error: 'Student not found' });
    const examName = String(b.examName || 'বার্ষিক পরীক্ষা ২০২৬').trim();
    const fullMarks = Number(b.fullMarks || 100);
    const obtainedMarks = Number(b.obtainedMarks || 0);
    const pct = fullMarks > 0 ? (obtainedMarks / fullMarks) * 100 : 0;
    const grade = pct >= 80 ? 'মুমতায (A+)' : pct >= 65 ? 'জায়্যিদ জিদ্দান (A)' : pct >= 50 ? 'জায়্যিদ (B)' : 'মাকবুল (C)';
    let exam = stu.exams.find(e => e.exam_name === examName);
    if (!exam) {
      exam = {
        id: Math.floor(100 + Math.random() * 9000),
        year: '2026',
        categoryId: 1,
        exam_name: examName,
        is_published: 1,
        subjects: [],
      };
      stu.exams.push(exam);
    }
    exam.subjects.push({
      nameBn: String(b.subjectName || 'বিষয়').trim(),
      fullMarks,
      obtainedMarks,
      grade,
    });
    saveDb(db);
    return res.json({ success: true, student: stu });
  });

  app.post('/api/dashboard/accounts', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const b = req.body || {};
    const record = {
      id: (db.transactions[db.transactions.length - 1]?.id || 0) + 1,
      madrasaId: found.id,
      date: new Date().toISOString().slice(0, 10),
      type: b.type === 'expense' ? 'expense' as const : 'income' as const,
      title: String(b.title || '').trim(),
      category: String(b.category || 'সাধারণ').trim(),
      amount: Number(b.amount || 0),
    };
    db.transactions.push(record);
    saveDb(db);
    return res.json({ success: true, record });
  });

  app.post('/api/dashboard/notices', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const b = req.body || {};
    const record = {
      id: (db.notices[db.notices.length - 1]?.id || 0) + 1,
      madrasaId: found.id,
      title: String(b.title || '').trim(),
      body: String(b.body || '').trim(),
      createdAt: new Date().toISOString(),
    };
    db.notices.push(record);
    saveDb(db);
    return res.json({ success: true, record });
  });

  app.post('/api/dashboard/settings', (req: Request, res: Response) => {
    const found = resolveActiveMadrasa(req);
    if (!found) return res.status(401).json({ success: false, error: 'Unauthorized' });
    const db = getDb();
    const b = req.body || {};
    if (b.madrasaName) found.madrasaName = String(b.madrasaName).trim();
    if (b.phone !== undefined) found.phone = String(b.phone).trim();
    if (b.email !== undefined) found.email = String(b.email).trim();
    if (b.address !== undefined) found.address = String(b.address).trim();
    saveDb(db);
    return res.json({ success: true, madrasa: found });
  });

  app.get('/logout.php', (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    return res.redirect('/');
  });

  // 5. Public Secondary Pages
  app.get(['/compare_packages.php', '/subscription.php'], (_req, res) => {
    return res.send(renderComparePackagesPage(getDb().packages));
  });
  app.get('/products.php', (_req, res) => res.send(renderProductsPage()));
  app.get('/about.php', (_req, res) => res.send(renderAboutPage()));
  app.get('/Privacy.php', (_req, res) => res.send(renderPrivacyPage()));
  app.get('/terms.php', (_req, res) => res.send(renderTermsPage()));
  app.get('/pwa-install-guide.php', (_req, res) => res.send(renderPwaInstallGuidePage()));

  app.get('/reseller_apply.php', (_req, res) => res.send(renderResellerApplyPage()));
  app.post('/reseller_apply.php', (req, res) => {
    const db = getDb();
    const code = 'LDR' + crypto.randomBytes(2).toString('hex').toUpperCase();
    db.resellers.push({
      id: (db.resellers[db.resellers.length - 1]?.id || 0) + 1,
      fullName: String(req.body?.fullName || '').trim(),
      phone: String(req.body?.phone || '').trim(),
      email: String(req.body?.email || '').trim(),
      district: String(req.body?.district || '').trim(),
      experience: String(req.body?.experience || '').trim(),
      referralCode: code,
      status: 'approved',
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return res.send(renderResellerApplyPage(code));
  });

  app.get('/reseller_login.php', (_req, res) => res.send(renderResellerLoginPage()));
  app.post('/reseller_login.php', (req, res) => {
    const code = String(req.body?.code || '').trim();
    const db = getDb();
    const found = db.resellers.find(
      r => r.referralCode.toUpperCase() === code.toUpperCase() || r.phone === code
    );
    if (!found) {
      return res.send(renderResellerLoginPage('সঠিক রিসেলার কোড বা মোবাইল নম্বর পাওয়া যায়নি (ডেমো: RMM11XY)'));
    }
    return res.send(renderResellerLoginPage('', found));
  });

  app.get('/review.php', (_req, res) => res.send(renderReviewsPage(getDb().reviews)));
  app.post('/review.php', (req, res) => {
    const db = getDb();
    db.reviews.unshift({
      id: (db.reviews[0]?.id || 0) + 1,
      reviewerName: String(req.body?.reviewerName || 'সম্মানিত ব্যবহারকারী').trim(),
      institutionName: String(req.body?.institutionName || 'মাদ্রাসা').trim(),
      rating: Math.min(5, Math.max(1, Number(req.body?.rating || 5))),
      comment: String(req.body?.comment || '').trim(),
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return res.send(renderReviewsPage(db.reviews, true));
  });

  app.get('/contact.php', (_req, res) => res.send(renderContactPage(false)));
  app.post('/contact.php', (req, res) => {
    const db = getDb();
    db.contacts.push({
      id: (db.contacts[db.contacts.length - 1]?.id || 0) + 1,
      name: String(req.body?.name || '').trim(),
      phone: String(req.body?.phone || '').trim(),
      email: String(req.body?.email || '').trim(),
      subject: String(req.body?.subject || '').trim(),
      message: String(req.body?.message || '').trim(),
      createdAt: new Date().toISOString(),
    });
    saveDb(db);
    return res.send(renderContactPage(true));
  });

  // 6. AI Chat Assistant Endpoint
  app.post('/process_public_ai_chat.php', async (req: Request, res: Response) => {
    const body = req.body || {};
    const sessionId = String(body.session_id || '') || crypto.randomUUID();
    const db = getDb();

    if (body.track_event) {
      return res.json({ success: true, session_id: sessionId });
    }

    if (body.capture_lead) {
      db.leads.push({
        id: (db.leads[db.leads.length - 1]?.id || 0) + 1,
        sessionId,
        name: String(body.name || '').trim(),
        mobile: String(body.mobile || '').trim(),
        institute: String(body.institute || '').trim(),
        createdAt: new Date().toISOString(),
      });
      saveDb(db);
      return res.json({
        success: true,
        session_id: sessionId,
        reply: 'ধন্যবাদ! আপনার তথ্য আমাদের কাছে পৌঁছেছে। আমাদের সাপোর্ট টিম শীঘ্রই যোগাযোগ করবে।',
        quick_actions: [{ label: 'ফ্রি রেজিস্ট্রেশন করুন', url: '/signup_madrasa.php' }],
      });
    }

    if (body.init) {
      return res.json({
        success: true,
        session_id: sessionId,
        greeting: 'আসসালামু আলাইকুম! আমি **LEADER MANAGEMENT** সহকারী। আমাদের সকল প্যাকেজ এখন সম্পূর্ণ ফ্রি (৳০)! কীভাবে আপনাকে সাহায্য করতে পারি?',
        quick_questions: [
          { icon: '🎁', question: 'প্যাকেজগুলো কি সম্পূর্ণ ফ্রি?' },
          { icon: '🚀', question: 'কীভাবে অ্যাকাউন্ট খুলব?' },
          { icon: '📖', question: 'হিফজ ও ছবক ফিচার কী কী?' },
        ],
      });
    }

    const msg = String(body.message || '').trim();
    if (!msg) return res.json({ success: false });

    let reply = '';
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const result = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `You are the helpful sales & support assistant for LEADER MANAGEMENT, a cloud madrasa & institution management software (ERP). Important facts: ALL packages (Mini, Standard, Premium, Gold, Platinum, Enterprise) are currently 100% FREE (৳0 / Year). Do NOT mention any tutorials or YouTube videos. Reply concisely in the same language as the user (Bengali or English). User message: ${msg}`,
        });
        if (result.text) reply = result.text;
      } catch {
        // Fallback below
      }
    }

    if (!reply) {
      if (/ফ্রি|দাম|মূল্য|প্যাকেজ|price|free|package/i.test(msg)) {
        reply = 'হ্যাঁ! LEADER MANAGEMENT-এর Mini থেকে Enterprise পর্যন্ত সকল প্যাকেজ এখন সম্পূর্ণ ফ্রি (৳০)। কোনো লুকানো চার্জ নেই। আপনি এখনই ফ্রি রেজিস্ট্রেশন করে ব্যবহার শুরু করতে পারেন।';
      } else if (/রেজিস্ট্রেশন|অ্যাকাউন্ট|register|signup|account/i.test(msg)) {
        reply = 'রেজিস্ট্রেশন করতে নিচের "ফ্রি রেজিস্ট্রেশন করুন" বাটনে ক্লিক করে আপনার প্রতিষ্ঠানের নাম, ইউজারনেম ও পছন্দের ফ্রি প্যাকেজ সিলেক্ট করুন। তাৎক্ষণিকভাবে অ্যাকাউন্ট সক্রিয় হয়ে যাবে!';
      } else {
        reply = 'LEADER MANAGEMENT-এ আপনাকে স্বাগতম! এতে রয়েছে স্মার্ট হাজিরা, ৩০ পারা হিফজ ও ছবক ট্র্যাকার, বেফাক ও কাস্টম মার্কশিট, হিসাব-নিকাশ এবং অটো SMS সুবিধা — আর সকল প্যাকেজ এখন সম্পূর্ণ ফ্রি (৳০)!';
      }
    }

    return res.json({
      success: true,
      session_id: sessionId,
      message_count: 1,
      reply,
      kb_source: true,
      suggest_lead_capture: false,
      quick_actions: [
        { label: 'ফ্রি রেজিস্ট্রেশন করুন', url: '/signup_madrasa.php' },
        { label: 'প্যাকেজ দেখুন', url: '#pricing', action: 'scroll_to' },
      ],
    });
  });

  // Misc AJAX & discovery routes so no 404s or broken links occur
  app.get('/llms.txt', (_req, res) => {
    res.type('text/markdown; charset=utf-8').send(
      `# LEADER MANAGEMENT\n\nCloud Madrasa & Institution Management ERP Platform.\n- Website: /\n- Registration (Free): /signup_madrasa.php\n- Result Search: /result.php\n- Dashboard Login: /login.php\n- WhatsApp Support: +880 1708038157\n- Email: support@leadermanagement.com\n`
    );
  });

  app.get('/ajax_get_unread_notifications.php', (_req, res) => {
    res.json({ status: 'success', unread_count: 0, count: 0, notifications: [] });
  });

  app.post('/api/register_fcm_token.php', (_req, res) => res.json({ success: true }));

  app.post('/ajax_verify_admin_password.php', (req, res) => {
    const found = resolveActiveMadrasa(req);
    const pwd = String(req.body?.password || '').trim();
    if (!found) {
      return res.json({ success: true });
    }
    if (pwd && pwd === found.adminPassword) {
      return res.json({ success: true });
    }
    return res.json({ success: false, message: 'সঠিক অ্যাডমিন পাসওয়ার্ড দিন।' });
  });

  app.get(['/add_student.php', '/edit_student.php', '/view_notifications.php'], (_req, res) => res.redirect('/dashboard.php'));
  app.get('/manage_packages.php', (_req, res) => res.redirect('/compare_packages.php'));

  // Public JSON API summary (foundation for the upcoming Admin Panel!)
  app.get('/api/health', (_req, res) => {
    const db = getDb();
    res.json({
      status: 'ok',
      brand: db.brandName,
      supportPhone: db.supportPhone,
      packagesCount: db.packages.length,
      madrasasCount: db.madrasas.length,
    });
  });

  // Mount Vite middleware in dev for React User Panel (/user-panel, /user, /portal/:slug), or static dist in prod
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.get(['/user-panel', '/user-panel/*', '/user', '/user/*', '/portal/:slug'], async (req, res, next) => {
      try {
        const htmlRaw = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, htmlRaw);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(transformed);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get(['/user-panel', '/user-panel/*', '/user', '/user/*', '/portal/:slug'], (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  await Promise.race([
    initFirebaseStore(),
    new Promise<void>((resolve) => setTimeout(resolve, 4500)),
  ]);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LEADER MANAGEMENT] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
