import type { AppDatabase, MadrasaRecord, PackageItem, ReviewRecord, StudentRecord } from './store.ts';
import { firebaseConfig } from './firebaseConfig.ts';

function esc(str: string | number | undefined | null): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function layoutShell(title: string, bodyHtml: string, extraHead = ''): string {
  return `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)} | LEADER MANAGEMENT</title>
  <meta name="theme-color" content="#047857">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="LEADER ERP">
  <link rel="icon" type="image/png" sizes="192x192" href="/pwa-192x192.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.json">
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    :root {
      --primary-color: #047857;
      --secondary-color: #064e3b;
      --accent-color: #10b981;
      --gradient-primary: linear-gradient(135deg, #064e3b 0%, #047857 50%, #10b981 100%);
    }
    body {
      font-family: 'Hind Siliguri', 'Plus Jakarta Sans', sans-serif;
      background: #f8fafc;
      color: #0f172a;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .lp-topbar {
      background: linear-gradient(90deg, #064e3b, #047857);
      color: #fff;
      font-size: 0.82rem;
      padding: 7px 0;
    }
    .lp-topbar a { color: #fff; text-decoration: none; }
    .navbar-glass {
      background: rgba(255,255,255,0.94);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(4,120,87,0.1);
      padding: 12px 0;
    }
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 1.25rem;
      color: #064e3b !important;
      text-decoration: none;
    }
    .btn-custom-solid {
      background: var(--gradient-primary);
      color: #fff !important;
      border: none;
      border-radius: 50px;
      padding: 8px 22px;
      font-weight: 600;
      transition: all 0.25s;
    }
    .btn-custom-solid:hover { opacity: 0.92; transform: translateY(-1px); }
    .btn-custom-outline {
      border: 2px solid var(--primary-color);
      color: var(--primary-color) !important;
      border-radius: 50px;
      padding: 7px 20px;
      font-weight: 600;
      background: transparent;
      transition: all 0.25s;
    }
    .btn-custom-outline:hover { background: var(--primary-color); color: #fff !important; }
    .page-hero {
      background: linear-gradient(135deg, #064e3b 0%, #047857 60%, #0d9488 100%);
      color: #fff;
      padding: 48px 0;
    }
    .card-emerald {
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      box-shadow: 0 10px 30px rgba(15,23,42,0.05);
      background: #fff;
    }
    .footer-mini {
      margin-top: auto;
      background: #0f172a;
      color: #cbd5e1;
      padding: 28px 0;
      font-size: 0.9rem;
    }
    .footer-mini a { color: #94a3b8; text-decoration: none; }
    .footer-mini a:hover { color: #10b981; }
    @media print { .no-print { display: none !important; } body { background: #fff; } }
  </style>
  ${extraHead}
</head>
<body>
  <div class="lp-topbar no-print">
    <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2">
      <div><i class="fas fa-mosque text-warning me-1"></i> কওমী ও আলিয়া মাদ্রাসার পূর্ণাঙ্গ ক্লাউড অটোমেশন</div>
      <div class="d-flex align-items-center gap-3">
        <a href="/result.php"><i class="fas fa-poll me-1"></i> ফলাফল অনুসন্ধান</a>
        <a href="tel:+8801708038157"><i class="fas fa-phone-alt text-warning me-1"></i> +880 1708038157</a>
      </div>
    </div>
  </div>
  <nav class="navbar navbar-expand-lg navbar-glass sticky-top no-print">
    <div class="container">
      <a class="navbar-brand" href="/">
        <img src="/assets/login-logo.png" alt="LEADER MANAGEMENT Logo" width="38" height="42" style="object-fit:contain;" class="rounded-3 shadow-sm">
        <span>LEADER <span style="color: var(--primary-color)">MANAGEMENT</span></span>
      </a>
      <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="mainNav">
        <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
          <li class="nav-item"><a class="nav-link" href="/#features">ফিচারসমূহ</a></li>
          <li class="nav-item"><a class="nav-link" href="/#pricing">প্যাকেজ (ফ্রি)</a></li>
          <li class="nav-item"><a class="nav-link" href="/products.php">প্রোডাক্ট</a></li>
          <li class="nav-item"><a class="nav-link" href="/about.php">আমাদের সম্পর্কে</a></li>
          <li class="nav-item"><a class="nav-link" href="/contact.php">যোগাযোগ</a></li>
          <li class="nav-item ms-lg-2"><a href="/login.php" class="btn btn-custom-outline"><i class="fas fa-sign-in-alt me-1"></i> লগইন</a></li>
          <li class="nav-item"><a href="/signup_madrasa.php" class="btn btn-custom-solid"><i class="fas fa-rocket me-1"></i> ফ্রি রেজিস্ট্রেশন</a></li>
        </ul>
      </div>
    </div>
  </nav>
  <main class="flex-grow-1">
    ${bodyHtml}
  </main>
  <footer class="footer-mini no-print">
    <div class="container d-flex flex-wrap justify-content-between align-items-center gap-3">
      <div>&copy; 2026 <strong class="text-white">LEADER MANAGEMENT</strong>. সর্বস্বত্ব সংরক্ষিত।</div>
      <div class="d-flex flex-wrap gap-3">
        <a href="/">হোম</a>
        <a href="/compare_packages.php">প্যাকেজ তুলনা</a>
        <a href="/review.php">রিভিউ</a>
        <a href="/Privacy.php">গোপনীয়তা নীতি</a>
        <a href="/terms.php">শর্তাবলী</a>
        <a href="/contact.php">যোগাযোগ</a>
      </div>
    </div>
  </footer>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
  <script src="/assets/js/pwa-install.js" defer></script>
</body>
</html>`;
}

export function renderSignupSuccessPage(madrasa: MadrasaRecord): string {
  const body = `
  <section class="page-hero text-center">
    <div class="container">
      <div class="d-inline-flex align-items-center gap-2 bg-white bg-opacity-15 px-3 py-1 rounded-pill mb-3">
        <i class="fas fa-check-circle text-warning"></i> ধাপ ৩ / ৩: অ্যাকাউন্ট সক্রিয় হয়েছে
      </div>
      <h1 class="fw-bold mb-2">অভিনন্দন! আপনার নিবন্ধন সফলভাবে সম্পন্ন হয়েছে</h1>
      <p class="mb-0 text-white-50">LEADER MANAGEMENT ফ্রি প্ল্যান তাৎক্ষণিকভাবে সক্রিয় করা হয়েছে</p>
    </div>
  </section>
  <section class="py-5">
    <div class="container" style="max-width: 720px;">
      <div class="card-emerald p-4 p-md-5">
        <div class="text-center mb-4">
          <div class="bg-success bg-opacity-10 text-success rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style="width:72px;height:72px;">
            <i class="fas fa-check-double fa-2x"></i>
          </div>
          <h3 class="fw-bold text-dark">${esc(madrasa.madrasaName)}</h3>
          <span class="badge bg-success rounded-pill px-3 py-2">${esc(madrasa.packageName)} — ৳0 (সম্পূর্ণ ফ্রি)</span>
        </div>
        <div class="bg-light rounded-4 p-4 border mb-4">
          <div class="row g-3">
            <div class="col-sm-6">
              <div class="small text-muted">পোর্টাল স্লাগ</div>
              <div class="fw-bold text-success">/portal/${esc(madrasa.slug)}</div>
            </div>
            <div class="col-sm-6">
              <div class="small text-muted">অ্যাডমিন ইউজারনেম</div>
              <div class="fw-bold">${esc(madrasa.adminUsername)}</div>
            </div>
            <div class="col-sm-6">
              <div class="small text-muted">অ্যাডমিন নাম</div>
              <div class="fw-bold">${esc(madrasa.adminName)}</div>
            </div>
            <div class="col-sm-6">
              <div class="small text-muted">স্ট্যাটাস</div>
              <div><span class="badge bg-success">Active (তাৎক্ষণিক সক্রিয়)</span></div>
            </div>
          </div>
        </div>
        <div class="d-flex flex-wrap gap-3 justify-content-center">
          <a href="/dashboard.php?u=${encodeURIComponent(madrasa.adminUsername)}" class="btn btn-custom-solid btn-lg px-4">
            <i class="fas fa-tachometer-alt me-2"></i>মূল ড্যাশবোর্ডে প্রবেশ করুন
          </a>
          <a href="/login.php?username=${encodeURIComponent(madrasa.adminUsername)}" class="btn btn-custom-outline btn-lg px-4">
            <i class="fas fa-sign-in-alt me-2"></i>লগইন পেজ
          </a>
          <a href="/" class="btn btn-light border rounded-pill btn-lg px-4">হোমপেজ</a>
        </div>
      </div>
    </div>
  </section>`;
  return layoutShell('নিবন্ধন সফল', body);
}

export function renderLoginPage(error = '', prefillUser = ''): string {
  const body = `
  <section class="py-5">
    <div class="container" style="max-width: 480px;">
      <div class="card-emerald p-4 p-md-5">
        <div class="text-center mb-4">
          <img src="/assets/login-logo.png" alt="LEADER MANAGEMENT" width="60" class="mb-3 rounded-3 shadow-sm">
          <h2 class="fw-bold mb-1">প্রতিষ্ঠান লগইন</h2>
          <p class="text-muted small mb-0">LEADER MANAGEMENT মূল ড্যাশবোর্ডে প্রবেশ করুন</p>
        </div>
        ${error ? `<div class="alert alert-danger rounded-3 py-2 small"><i class="fas fa-exclamation-circle me-1"></i>${esc(error)}</div>` : ''}
        <form action="/login.php" method="POST" id="loginForm">
          <div class="mb-3">
            <label class="form-label fw-semibold">ইউজারনেম অথবা ইমেইল</label>
            <div class="input-group">
              <span class="input-group-text"><i class="fas fa-user text-success"></i></span>
              <input type="text" name="username" class="form-control" value="${esc(prefillUser)}" placeholder="যেমন: admin" required>
            </div>
          </div>
          <div class="mb-3">
            <label class="form-label fw-semibold">পাসওয়ার্ড</label>
            <div class="input-group">
              <span class="input-group-text"><i class="fas fa-lock text-success"></i></span>
              <input type="password" name="password" class="form-control" placeholder="পাসওয়ার্ড লিখুন" required>
            </div>
          </div>
          <button type="submit" class="btn btn-custom-solid w-100 py-2 fs-6 mb-3">
            <i class="fas fa-sign-in-alt me-2"></i>লগইন করুন
          </button>
        </form>
        <div class="bg-light rounded-4 p-3 border small">
          <div class="fw-bold text-dark mb-1"><i class="fas fa-key text-success me-1"></i> ডেমো লগইন তথ্য:</div>
          <div class="mb-2">ইউজারনেম: <code>admin</code> | পাসওয়ার্ড: <code>password123</code></div>
          <form action="/login.php" method="POST">
            <input type="hidden" name="username" value="admin">
            <input type="hidden" name="password" value="password123">
            <button type="submit" class="btn btn-sm btn-outline-success rounded-pill w-100 fw-semibold">
              <i class="fas fa-rocket me-1"></i> ১ ক্লিকে মূল ড্যাশবোর্ড ওপেন করুন
            </button>
          </form>
        </div>
        <div class="text-center mt-4 small d-flex flex-column gap-2">
          <div>নতুন অ্যাকাউন্ট খুলতে চান? <a href="/signup_madrasa.php" class="text-success fw-bold">ফ্রি রেজিস্ট্রেশন করুন</a></div>
          <div>শিক্ষার্থী / অভিভাবক? <a href="/user-panel" class="text-success fw-bold"><i class="fas fa-user-circle me-1"></i>ইউজার প্যানেলে প্রবেশ করুন</a></div>
        </div>
      </div>
    </div>
  </section>`;
  return layoutShell('লগইন', body);
}

export function renderDashboardPage(madrasa: MadrasaRecord, db: AppDatabase): string {
  const mId = madrasa.id;
  const students = db.students.filter(s => s.madrasaId === mId);
  const teachers = db.teachers.filter(t => t.madrasaId === mId);
  const attendance = db.attendance.filter(a => a.madrasaId === mId);
  const hifzLogs = db.hifzLogs.filter(h => h.madrasaId === mId);
  const transactions = db.transactions.filter(tx => tx.madrasaId === mId);
  const notices = db.notices.filter(n => n.madrasaId === mId);

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const presentCount = attendance.filter(a => a.status === 'present').length;

  const pkg = db.packages.find(p => p.id === madrasa.packageId) || db.packages[2];
  const initialDataJson = JSON.stringify({
    madrasa,
    pkg,
    students,
    teachers,
    attendance,
    hifzLogs,
    transactions,
    notices
  }).replace(/</g, '\\u003c');

  const firebaseConfigJson = JSON.stringify(firebaseConfig).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>মূল ড্যাশবোর্ড - ${esc(madrasa.madrasaName)} | LEADER MANAGEMENT</title>
  <meta name="theme-color" content="#047857">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="LEADER ERP">
  <link rel="icon" type="image/png" sizes="192x192" href="/pwa-192x192.png">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="manifest" href="/manifest.json">
  <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    :root {
      --primary-color: #047857;
      --secondary-color: #064e3b;
      --accent-color: #10b981;
      --sidebar-width: 268px;
    }
    body {
      font-family: 'Hind Siliguri', 'Plus Jakarta Sans', sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      margin: 0;
    }
    .erp-topbar {
      height: 62px;
      background: linear-gradient(90deg, #064e3b 0%, #047857 100%);
      color: #fff;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1040;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 20px;
      box-shadow: 0 4px 16px rgba(6, 78, 59, 0.18);
    }
    .erp-sidebar {
      width: var(--sidebar-width);
      background: #0f172a;
      color: #cbd5e1;
      position: fixed;
      top: 62px;
      bottom: 0;
      left: 0;
      z-index: 1030;
      overflow-y: auto;
      padding: 16px 12px 32px;
      transition: transform 0.25s ease;
    }
    .erp-main {
      margin-top: 62px;
      margin-left: var(--sidebar-width);
      padding: 24px;
      min-height: calc(100vh - 62px);
    }
    @media (max-width: 991.98px) {
      .erp-sidebar { transform: translateX(-100%); }
      .erp-sidebar.open { transform: translateX(0); }
      .erp-main { margin-left: 0; padding: 16px; }
    }
    .side-section-label {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: #64748b;
      padding: 12px 12px 6px;
      font-weight: 700;
    }
    .side-nav-btn {
      display: flex;
      align-items: center;
      gap: 11px;
      width: 100%;
      border: none;
      background: transparent;
      color: #cbd5e1;
      padding: 10px 14px;
      border-radius: 10px;
      font-size: 0.94rem;
      font-weight: 500;
      text-align: left;
      transition: all 0.18s ease;
      text-decoration: none;
      margin-bottom: 3px;
    }
    .side-nav-btn i { width: 18px; text-align: center; color: #94a3b8; }
    .side-nav-btn:hover { background: rgba(255,255,255,0.07); color: #fff; }
    .side-nav-btn.active {
      background: linear-gradient(135deg, #047857, #10b981);
      color: #fff;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
    }
    .side-nav-btn.active i { color: #fff; }
    .kpi-card {
      background: #fff;
      border-radius: 16px;
      padding: 20px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
      height: 100%;
    }
    .kpi-icon {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }
    .panel-card {
      background: #fff;
      border-radius: 18px;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
      padding: 22px;
    }
    .tab-pane-section { display: none; }
    .tab-pane-section.active { display: block; }
  </style>
</head>
<body>
  <header class="erp-topbar">
    <div class="d-flex align-items-center gap-3">
      <button class="btn btn-sm btn-outline-light d-lg-none" type="button" onclick="document.getElementById('erpSidebar').classList.toggle('open')">
        <i class="fas fa-bars"></i>
      </button>
      <a href="/" class="d-flex align-items-center gap-2 text-white text-decoration-none fw-bold">
        <img src="/assets/login-logo.png" alt="Logo" width="32" height="36" class="rounded bg-white p-1">
        <span>LEADER MANAGEMENT</span>
      </a>
      <span class="badge bg-warning text-dark d-none d-md-inline-block">${esc(madrasa.packageName)} • ফ্রি (৳০)</span>
    </div>
    <div class="d-flex align-items-center gap-2">
      <span class="small d-none d-sm-inline-block text-white-50 me-2">
        <i class="fas fa-mosque text-warning me-1"></i>${esc(madrasa.madrasaName)}
      </span>
      <a href="/result.php" target="_blank" class="btn btn-sm btn-light text-success fw-bold rounded-pill px-3">
        <i class="fas fa-poll me-1"></i>রেজাল্ট
      </a>
      <a href="/logout.php" onclick="localStorage.removeItem('lm_user')" class="btn btn-sm btn-outline-light rounded-pill px-3">
        <i class="fas fa-sign-out-alt me-1"></i>লগ আউট
      </a>
    </div>
  </header>

  <aside class="erp-sidebar" id="erpSidebar">
    <div class="px-2 pb-3 mb-2 border-bottom border-secondary border-opacity-25">
      <div class="fw-bold text-white small">${esc(madrasa.madrasaName)}</div>
      <div class="text-success small">অ্যাডমিন: ${esc(madrasa.adminName)}</div>
      <div class="text-secondary" style="font-size:0.75rem;">/portal/${esc(madrasa.slug)}</div>
    </div>

    <div class="side-section-label">প্রধান মেনু</div>
    <button class="side-nav-btn active" data-tab="overview"><i class="fas fa-tachometer-alt"></i> মূল ড্যাশবোর্ড</button>
    <button class="side-nav-btn" data-tab="students"><i class="fas fa-user-graduate"></i> শিক্ষার্থী ব্যবস্থাপনা</button>
    <button class="side-nav-btn" data-tab="teachers"><i class="fas fa-chalkboard-teacher"></i> শিক্ষক ও স্টাফ</button>
    <button class="side-nav-btn" data-tab="attendance"><i class="fas fa-user-check"></i> দৈনিক হাজিরা</button>
    <button class="side-nav-btn" data-tab="hifz"><i class="fas fa-quran"></i> হিফজ ও ছবক ট্র্যাকার</button>

    <div class="side-section-label">একাডেমিক ও হিসাব</div>
    <button class="side-nav-btn" data-tab="results"><i class="fas fa-award"></i> পরীক্ষা ও রেজাল্ট</button>
    <button class="side-nav-btn" data-tab="accounts"><i class="fas fa-wallet"></i> হিসাব ও ফি কালেকশন</button>
    <button class="side-nav-btn" data-tab="notices"><i class="fas fa-bullhorn"></i> নোটিশ বোর্ড</button>
    <button class="side-nav-btn" data-tab="settings"><i class="fas fa-cog"></i> প্রতিষ্ঠান সেটিংস</button>

    <div class="side-section-label">দ্রুত লিংক</div>
    <a class="side-nav-btn" href="/user-panel"><i class="fas fa-user-shield"></i> ইউজার প্যানেল (Glass UI)</a>
    <a class="side-nav-btn" href="/result.php"><i class="fas fa-external-link-alt"></i> পাবলিক রেজাল্ট পোর্টাল</a>
    <a class="side-nav-btn" href="/"><i class="fas fa-home"></i> মূল ওয়েবসাইট</a>
  </aside>

  <main class="erp-main">
    <div id="dashToast" class="alert alert-success d-none rounded-3 shadow-sm mb-3 py-2"></div>

    <!-- TAB 1: OVERVIEW -->
    <section id="tab-overview" class="tab-pane-section active">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h3 class="fw-bold mb-1">স্বাগতম, ${esc(madrasa.adminName)}!</h3>
          <p class="text-muted small mb-0">${esc(madrasa.madrasaName)} — LEADER MANAGEMENT মূল ড্যাশবোর্ড</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-success rounded-pill px-3 btn-sm fw-bold" onclick="switchDashTab('students')"><i class="fas fa-user-plus me-1"></i> নতুন শিক্ষার্থী</button>
          <button class="btn btn-outline-success rounded-pill px-3 btn-sm fw-bold" onclick="switchDashTab('attendance')"><i class="fas fa-check-double me-1"></i> হাজিরা নিন</button>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex align-items-center justify-content-between">
            <div>
              <div class="text-muted small fw-semibold">মোট শিক্ষার্থী</div>
              <div class="h2 fw-bold text-dark mt-1 mb-0" id="kpiStudents">${students.length}</div>
              <div class="small text-success">সর্বোচ্চ লিমিট: ${pkg.studentLimit}</div>
            </div>
            <div class="kpi-icon bg-success bg-opacity-10 text-success"><i class="fas fa-user-graduate"></i></div>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex align-items-center justify-content-between">
            <div>
              <div class="text-muted small fw-semibold">শিক্ষক ও স্টাফ</div>
              <div class="h2 fw-bold text-dark mt-1 mb-0" id="kpiTeachers">${teachers.length}</div>
              <div class="small text-primary">সর্বোচ্চ লিমিট: ${pkg.teacherLimit}</div>
            </div>
            <div class="kpi-icon bg-primary bg-opacity-10 text-primary"><i class="fas fa-chalkboard-teacher"></i></div>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex align-items-center justify-content-between">
            <div>
              <div class="text-muted small fw-semibold">আজকের উপস্থিতি</div>
              <div class="h2 fw-bold text-dark mt-1 mb-0" id="kpiPresent">${presentCount}</div>
              <div class="small text-info">রেকর্ডকৃত হাজিরা</div>
            </div>
            <div class="kpi-icon bg-info bg-opacity-10 text-info"><i class="fas fa-user-check"></i></div>
          </div>
        </div>
        <div class="col-sm-6 col-xl-3">
          <div class="kpi-card d-flex align-items-center justify-content-between">
            <div>
              <div class="text-muted small fw-semibold">নিট তহবিল ব্যালেন্স</div>
              <div class="h2 fw-bold text-success mt-1 mb-0" id="kpiBalance">৳${balance.toLocaleString('en-IN')}</div>
              <div class="small text-muted">মোট আয়: ৳${totalIncome.toLocaleString('en-IN')}</div>
            </div>
            <div class="kpi-icon bg-warning bg-opacity-15 text-warning"><i class="fas fa-coins"></i></div>
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-lg-7">
          <div class="panel-card h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0"><i class="fas fa-users text-success me-2"></i>সাম্প্রতিক শিক্ষার্থীবৃন্দ</h5>
              <button class="btn btn-sm btn-outline-success rounded-pill" onclick="switchDashTab('students')">সব দেখুন</button>
            </div>
            <div class="table-responsive">
              <table class="table table-hover align-middle small mb-0">
                <thead class="table-light">
                  <tr><th>আইডি</th><th>নাম</th><th>জামাত / শ্রেণি</th><th>স্ট্যাটাস</th></tr>
                </thead>
                <tbody id="overviewStudentsBody"></tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="panel-card h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="fw-bold mb-0"><i class="fas fa-bullhorn text-warning me-2"></i>নোটিশ বোর্ড</h5>
              <button class="btn btn-sm btn-outline-success rounded-pill" onclick="switchDashTab('notices')">নতুন নোটিশ</button>
            </div>
            <div id="overviewNoticesList"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 2: STUDENTS -->
    <section id="tab-students" class="tab-pane-section">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h4 class="fw-bold mb-0"><i class="fas fa-user-graduate text-success me-2"></i>শিক্ষার্থী ব্যবস্থাপনা</h4>
      </div>
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">নতুন শিক্ষার্থী ভর্তি করুন</h6>
            <form id="addStudentForm">
              <div class="mb-2"><label class="form-label small fw-semibold">শিক্ষার্থীর নাম *</label><input type="text" name="nameBn" class="form-control form-control-sm" placeholder="যেমন: মুহাম্মাদ হাসান" required></div>
              <div class="mb-2"><label class="form-label small fw-semibold">পিতার নাম *</label><input type="text" name="fatherNameBn" class="form-control form-control-sm" placeholder="যেমন: মাওলানা ইব্রাহিম" required></div>
              <div class="row g-2 mb-2">
                <div class="col-7"><label class="form-label small fw-semibold">জামাত / শ্রেণি *</label><input type="text" name="classNameBn" class="form-control form-control-sm" placeholder="যেমন: হিফজ / মিশকাত" required></div>
                <div class="col-5"><label class="form-label small fw-semibold">রোল নং</label><input type="text" name="rollNo" class="form-control form-control-sm" placeholder="০৫"></div>
              </div>
              <div class="mb-3"><label class="form-label small fw-semibold">অভিভাবকের মোবাইল</label><input type="text" name="phone" class="form-control form-control-sm" placeholder="017xxxxxxxx"></div>
              <button type="submit" class="btn btn-success btn-sm w-100 fw-bold py-2"><i class="fas fa-plus-circle me-1"></i> শিক্ষার্থী যুক্ত করুন</button>
            </form>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">শিক্ষার্থীদের তালিকা</h6>
            <div class="table-responsive">
              <table class="table table-hover align-middle small mb-0">
                <thead class="table-light"><tr><th>আইডি</th><th>নাম ও পিতার নাম</th><th>জামাত</th><th>রোল</th><th>ফলাফল</th></tr></thead>
                <tbody id="studentsTableBody"></tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 3: TEACHERS -->
    <section id="tab-teachers" class="tab-pane-section">
      <h4 class="fw-bold mb-3"><i class="fas fa-chalkboard-teacher text-success me-2"></i>শিক্ষক ও স্টাফ ব্যবস্থাপনা</h4>
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">নতুন শিক্ষক / স্টাফ যুক্ত করুন</h6>
            <form id="addTeacherForm">
              <div class="mb-2"><label class="form-label small fw-semibold">শিক্ষকের নাম *</label><input type="text" name="nameBn" class="form-control form-control-sm" required></div>
              <div class="mb-2"><label class="form-label small fw-semibold">পদবী *</label><input type="text" name="designation" class="form-control form-control-sm" placeholder="যেমন: মুহাদ্দিস / হাফেজ" required></div>
              <div class="mb-2"><label class="form-label small fw-semibold">বিভাগ</label><input type="text" name="department" class="form-control form-control-sm" placeholder="কিতাব / হিফজ / নূরানী"></div>
              <div class="row g-2 mb-3">
                <div class="col-6"><label class="form-label small fw-semibold">মোবাইল</label><input type="text" name="phone" class="form-control form-control-sm"></div>
                <div class="col-6"><label class="form-label small fw-semibold">বেতন (৳)</label><input type="number" name="salary" class="form-control form-control-sm" value="15000"></div>
              </div>
              <button type="submit" class="btn btn-success btn-sm w-100 fw-bold py-2"><i class="fas fa-plus-circle me-1"></i> শিক্ষক যুক্ত করুন</button>
            </form>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">শিক্ষক তালিকা</h6>
            <div class="table-responsive">
              <table class="table table-hover align-middle small mb-0">
                <thead class="table-light"><tr><th>নাম</th><th>পদবী</th><th>বিভাগ</th><th>মোবাইল</th><th>বেতন</th></tr></thead>
                <tbody id="teachersTableBody"></tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 4: ATTENDANCE -->
    <section id="tab-attendance" class="tab-pane-section">
      <h4 class="fw-bold mb-3"><i class="fas fa-user-check text-success me-2"></i>দৈনিক হাজিরা (Attendance)</h4>
      <div class="panel-card mb-4">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-bold mb-0">শিক্ষার্থীদের আজকের হাজিরা দিন</h6>
          <span class="badge bg-success-subtle text-success border border-success">${new Date().toISOString().slice(0, 10)}</span>
        </div>
        <div class="table-responsive">
          <table class="table align-middle small mb-0">
            <thead class="table-light"><tr><th>আইডি</th><th>শিক্ষার্থীর নাম</th><th>জামাত</th><th>অ্যাকশন</th></tr></thead>
            <tbody id="attendanceStudentsBody"></tbody>
          </table>
        </div>
      </div>
      <div class="panel-card">
        <h6 class="fw-bold mb-3">সাম্প্রতিক হাজিরা রেকর্ড</h6>
        <div class="table-responsive">
          <table class="table table-sm align-middle small mb-0">
            <thead class="table-light"><tr><th>তারিখ</th><th>আইডি</th><th>নাম</th><th>অবস্থা</th></tr></thead>
            <tbody id="attendanceHistoryBody"></tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- TAB 5: HIFZ & SABAQ -->
    <section id="tab-hifz" class="tab-pane-section">
      <h4 class="fw-bold mb-3"><i class="fas fa-quran text-success me-2"></i>হিফজ ও ছবক ট্র্যাকার</h4>
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">দৈনিক ছবক এন্ট্রি</h6>
            <form id="addHifzForm">
              <div class="mb-2"><label class="form-label small fw-semibold">শিক্ষার্থী *</label><select name="studentId" id="hifzStudentSelect" class="form-select form-select-sm" required></select></div>
              <div class="mb-2"><label class="form-label small fw-semibold">পারা নং (১-৩০)</label><input type="number" name="paraNo" min="1" max="30" class="form-control form-control-sm" value="1" required></div>
              <div class="mb-2"><label class="form-label small fw-semibold">আজকের সবক *</label><input type="text" name="sabaq" class="form-control form-control-sm" placeholder="যেমন: সূরা বাকারা ১-১০ আয়াত" required></div>
              <div class="mb-2"><label class="form-label small fw-semibold">সবকী</label><input type="text" name="sabqi" class="form-control form-control-sm" placeholder="যেমন: শেষ ৩ পৃষ্ঠা"></div>
              <div class="mb-2"><label class="form-label small fw-semibold">আমুক্তা</label><input type="text" name="amukhta" class="form-control form-control-sm" placeholder="যেমন: পারা ১ পূর্ণ"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">মন্তব্য</label><input type="text" name="remarks" class="form-control form-control-sm" placeholder="উত্তম / তাজবীদ সুন্দর"></div>
              <button type="submit" class="btn btn-success btn-sm w-100 fw-bold py-2"><i class="fas fa-save me-1"></i> ছবক সংরক্ষণ করুন</button>
            </form>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">সাম্প্রতিক হিফজ ও ছবক রিপোর্ট</h6>
            <div class="table-responsive">
              <table class="table table-hover align-middle small mb-0">
                <thead class="table-light"><tr><th>তারিখ</th><th>শিক্ষার্থী</th><th>পারা</th><th>সবক</th><th>সবকী / আমুক্তা</th><th>মন্তব্য</th></tr></thead>
                <tbody id="hifzTableBody"></tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 6: EXAMS & RESULTS -->
    <section id="tab-results" class="tab-pane-section">
      <h4 class="fw-bold mb-3"><i class="fas fa-award text-success me-2"></i>পরীক্ষা ও ফলাফল প্রকাশ</h4>
      <div class="row g-4">
        <div class="col-lg-5">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">নতুন ফলাফল / নম্বর যুক্ত করুন</h6>
            <form id="addResultForm">
              <div class="mb-2"><label class="form-label small fw-semibold">শিক্ষার্থী *</label><select name="studentId" id="resultStudentSelect" class="form-select form-select-sm" required></select></div>
              <div class="mb-2"><label class="form-label small fw-semibold">পরীক্ষার নাম *</label><input type="text" name="examName" class="form-control form-control-sm" value="বার্ষিক পরীক্ষা ২০২৬" required></div>
              <div class="mb-2"><label class="form-label small fw-semibold">কিতাব / বিষয়ের নাম *</label><input type="text" name="subjectName" class="form-control form-control-sm" placeholder="যেমন: কুরআন মাজীদ / ফিকহ" required></div>
              <div class="row g-2 mb-3">
                <div class="col-6"><label class="form-label small fw-semibold">পূর্ণমান</label><input type="number" name="fullMarks" class="form-control form-control-sm" value="100" required></div>
                <div class="col-6"><label class="form-label small fw-semibold">প্রাপ্ত নম্বর</label><input type="number" name="obtainedMarks" class="form-control form-control-sm" value="90" required></div>
              </div>
              <button type="submit" class="btn btn-success btn-sm w-100 fw-bold py-2"><i class="fas fa-check-circle me-1"></i> রেজাল্ট প্রকাশ করুন</button>
            </form>
          </div>
        </div>
        <div class="col-lg-7">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">প্রকাশিত ফলাফল ও মার্কশিট</h6>
            <p class="small text-muted">যেকোনো শিক্ষার্থীর আইডি দিয়ে <a href="/result.php" target="_blank" class="text-success fw-bold">পাবলিক রেজাল্ট পোর্টালে</a> সরাসরি মার্কশিট প্রিন্ট করা যাবে।</p>
            <div id="resultsSummaryList"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 7: ACCOUNTS -->
    <section id="tab-accounts" class="tab-pane-section">
      <h4 class="fw-bold mb-3"><i class="fas fa-wallet text-success me-2"></i>হিসাব ও ফি কালেকশন</h4>
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">নতুন আয় / ব্যয় এন্ট্রি</h6>
            <form id="addTxForm">
              <div class="mb-2">
                <label class="form-label small fw-semibold">ধরণ</label>
                <select name="type" class="form-select form-select-sm"><option value="income">আয় (ফি / অনুদান)</option><option value="expense">ব্যয় (বেতন / বিল)</option></select>
              </div>
              <div class="mb-2"><label class="form-label small fw-semibold">বিবরণ *</label><input type="text" name="title" class="form-control form-control-sm" placeholder="যেমন: মাসিক বেতন আদায়" required></div>
              <div class="mb-2"><label class="form-label small fw-semibold">খাত</label><input type="text" name="category" class="form-control form-control-sm" value="শিক্ষার্থী ফি"></div>
              <div class="mb-3"><label class="form-label small fw-semibold">টাকার পরিমাণ (৳) *</label><input type="number" name="amount" class="form-control form-control-sm" required></div>
              <button type="submit" class="btn btn-success btn-sm w-100 fw-bold py-2"><i class="fas fa-save me-1"></i> হিসাব সংরক্ষণ</button>
            </form>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">আর্থিক লেনদেন খাতা</h6>
            <div class="table-responsive">
              <table class="table table-hover align-middle small mb-0">
                <thead class="table-light"><tr><th>তারিখ</th><th>বিবরণ</th><th>খাত</th><th>ধরণ</th><th class="text-end">পরিমাণ</th></tr></thead>
                <tbody id="accountsTableBody"></tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 8: NOTICES -->
    <section id="tab-notices" class="tab-pane-section">
      <h4 class="fw-bold mb-3"><i class="fas fa-bullhorn text-success me-2"></i>নোটিশ বোর্ড</h4>
      <div class="row g-4">
        <div class="col-lg-4">
          <div class="panel-card">
            <h6 class="fw-bold mb-3">নতুন নোটিশ প্রকাশ করুন</h6>
            <form id="addNoticeForm">
              <div class="mb-2"><label class="form-label small fw-semibold">শিরোনাম *</label><input type="text" name="title" class="form-control form-control-sm" required></div>
              <div class="mb-3"><label class="form-label small fw-semibold">বিস্তারিত *</label><textarea name="body" class="form-control form-control-sm" rows="3" required></textarea></div>
              <button type="submit" class="btn btn-success btn-sm w-100 fw-bold py-2">নোটিশ প্রকাশ করুন</button>
            </form>
          </div>
        </div>
        <div class="col-lg-8">
          <div class="panel-card" id="noticesFullList"></div>
        </div>
      </div>
    </section>

    <!-- TAB 9: SETTINGS -->
    <section id="tab-settings" class="tab-pane-section">
      <h4 class="fw-bold mb-3"><i class="fas fa-cog text-success me-2"></i>প্রতিষ্ঠান সেটিংস</h4>
      <div class="panel-card" style="max-width: 640px;">
        <form id="settingsForm">
          <div class="mb-3"><label class="form-label small fw-semibold">প্রতিষ্ঠানের নাম</label><input type="text" name="madrasaName" class="form-control" value="${esc(madrasa.madrasaName)}" required></div>
          <div class="row g-3 mb-3">
            <div class="col-md-6"><label class="form-label small fw-semibold">ফোন নম্বর</label><input type="text" name="phone" class="form-control" value="${esc(madrasa.phone)}"></div>
            <div class="col-md-6"><label class="form-label small fw-semibold">ইমেইল</label><input type="email" name="email" class="form-control" value="${esc(madrasa.email)}"></div>
          </div>
          <div class="mb-3"><label class="form-label small fw-semibold">ঠিকানা</label><textarea name="address" class="form-control" rows="2">${esc(madrasa.address)}</textarea></div>
          <div class="alert alert-success small py-2 mb-3">বর্তমান প্যাকেজ: <strong>${esc(madrasa.packageName)}</strong> — সম্পূর্ণ ফ্রি (৳০)</div>
          <button type="submit" class="btn btn-success fw-bold px-4">তথ্য আপডেট করুন</button>
        </form>
      </div>
    </section>
  </main>

  <script>
    const STATE = ${initialDataJson};
    try { localStorage.setItem('lm_user', STATE.madrasa.adminUsername); } catch(e) {}

    function showToast(msg, isError) {
      const el = document.getElementById('dashToast');
      el.classList.remove('alert-success', 'alert-danger', 'd-none');
      el.classList.add(isError ? 'alert-danger' : 'alert-success');
      el.textContent = msg;
      setTimeout(() => el.classList.add('d-none'), 3500);
    }

    function switchDashTab(tabName) {
      document.querySelectorAll('.tab-pane-section').forEach(s => s.classList.remove('active'));
      document.querySelectorAll('.side-nav-btn[data-tab]').forEach(b => b.classList.remove('active'));
      const sec = document.getElementById('tab-' + tabName);
      const btn = document.querySelector('.side-nav-btn[data-tab="' + tabName + '"]');
      if (sec) sec.classList.add('active');
      if (btn) btn.classList.add('active');
      document.getElementById('erpSidebar')?.classList.remove('open');
    }

    document.querySelectorAll('.side-nav-btn[data-tab]').forEach(btn => {
      btn.addEventListener('click', () => switchDashTab(btn.getAttribute('data-tab')));
    });

    function escH(s) {
      const d = document.createElement('div');
      d.textContent = s == null ? '' : String(s);
      return d.innerHTML;
    }

    function renderAll() {
      // KPIs
      document.getElementById('kpiStudents').textContent = STATE.students.length;
      document.getElementById('kpiTeachers').textContent = STATE.teachers.length;
      document.getElementById('kpiPresent').textContent = STATE.attendance.filter(a => a.status === 'present').length;
      const inc = STATE.transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const exp = STATE.transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      document.getElementById('kpiBalance').textContent = '৳' + (inc - exp).toLocaleString('en-IN');

      // Overview students
      document.getElementById('overviewStudentsBody').innerHTML = STATE.students.length ? STATE.students.slice(0, 6).map(s =>
        '<tr><td class="fw-bold text-success">' + escH(s.studentId) + '</td><td>' + escH(s.nameBn) + '</td><td>' + escH(s.classNameBn) + '</td><td><span class="badge bg-success-subtle text-success">সক্রিয়</span></td></tr>'
      ).join('') : '<tr><td colspan="4" class="text-center text-muted py-3">এখনো কোনো শিক্ষার্থী যুক্ত করা হয়নি</td></tr>';

      // Students table + dropdowns
      document.getElementById('studentsTableBody').innerHTML = STATE.students.length ? STATE.students.map(s =>
        '<tr><td class="fw-bold text-success">' + escH(s.studentId) + '</td><td><div class="fw-semibold">' + escH(s.nameBn) + '</div><div class="text-muted" style="font-size:0.75rem;">পিতা: ' + escH(s.fatherNameBn) + '</div></td><td>' + escH(s.classNameBn) + '</td><td>' + escH(s.rollNo) + '</td><td><a href="/result.php" target="_blank" class="btn btn-xs btn-outline-success btn-sm py-0 px-2">মার্কশিট</a></td></tr>'
      ).join('') : '<tr><td colspan="5" class="text-center text-muted py-3">শিক্ষার্থী যুক্ত করতে বাম পাশের ফর্ম ব্যবহার করুন</td></tr>';

      const hifzSel = document.getElementById('hifzStudentSelect');
      const resSel = document.getElementById('resultStudentSelect');
      const prevHifz = hifzSel.value;
      const prevRes = resSel.value;
      const stuOpts = STATE.students.map(s => '<option value="' + escH(s.studentId) + '">' + escH(s.studentId + ' - ' + s.nameBn) + '</option>').join('');
      hifzSel.innerHTML = stuOpts || '<option value="">প্রথমে শিক্ষার্থী যুক্ত করুন</option>';
      resSel.innerHTML = stuOpts || '<option value="">প্রথমে শিক্ষার্থী যুক্ত করুন</option>';
      if (prevHifz && STATE.students.some(s => s.studentId === prevHifz)) hifzSel.value = prevHifz;
      if (prevRes && STATE.students.some(s => s.studentId === prevRes)) resSel.value = prevRes;

      // Teachers
      document.getElementById('teachersTableBody').innerHTML = STATE.teachers.length ? STATE.teachers.map(t =>
        '<tr><td class="fw-semibold">' + escH(t.nameBn) + '</td><td>' + escH(t.designation) + '</td><td>' + escH(t.department) + '</td><td>' + escH(t.phone) + '</td><td class="fw-bold">৳' + Number(t.salary || 0).toLocaleString('en-IN') + '</td></tr>'
      ).join('') : '<tr><td colspan="5" class="text-center text-muted py-3">কোনো শিক্ষক যুক্ত নেই</td></tr>';

      // Attendance
      document.getElementById('attendanceStudentsBody').innerHTML = STATE.students.length ? STATE.students.map(s =>
        '<tr><td class="fw-bold">' + escH(s.studentId) + '</td><td>' + escH(s.nameBn) + '</td><td>' + escH(s.classNameBn) + '</td><td>' +
        '<button class="btn btn-sm btn-success me-1 py-0 px-2" data-stu="' + escH(s.studentId) + '" data-status="present" onclick="markAtt(this.dataset.stu,this.dataset.status)">উপস্থিত</button>' +
        '<button class="btn btn-sm btn-outline-danger py-0 px-2" data-stu="' + escH(s.studentId) + '" data-status="absent" onclick="markAtt(this.dataset.stu,this.dataset.status)">অনুপস্থিত</button>' +
        '</td></tr>'
      ).join('') : '<tr><td colspan="4" class="text-center text-muted py-3">শিক্ষার্থী নেই</td></tr>';

      document.getElementById('attendanceHistoryBody').innerHTML = STATE.attendance.slice().reverse().slice(0, 12).map(a =>
        '<tr><td>' + escH(a.date) + '</td><td>' + escH(a.studentId) + '</td><td>' + escH(a.studentName) + '</td><td><span class="badge ' + (a.status === 'present' ? 'bg-success' : 'bg-danger') + '">' + (a.status === 'present' ? 'উপস্থিত' : 'অনুপস্থিত') + '</span></td></tr>'
      ).join('') || '<tr><td colspan="4" class="text-center text-muted">রেকর্ড নেই</td></tr>';

      // Hifz
      document.getElementById('hifzTableBody').innerHTML = STATE.hifzLogs.slice().reverse().map(h =>
        '<tr><td>' + escH(h.date) + '</td><td class="fw-semibold">' + escH(h.studentName) + '</td><td><span class="badge bg-success">পারা ' + escH(h.paraNo) + '</span></td><td>' + escH(h.sabaq) + '</td><td>' + escH(h.sabqi + ' / ' + h.amukhta) + '</td><td class="text-muted">' + escH(h.remarks) + '</td></tr>'
      ).join('') || '<tr><td colspan="6" class="text-center text-muted py-3">কোনো ছবক রেকর্ড নেই</td></tr>';

      // Results summary
      const resHtml = STATE.students.flatMap(s => s.exams.map(ex =>
        '<div class="p-3 rounded-3 border bg-light mb-2 d-flex justify-content-between align-items-center flex-wrap gap-2">' +
        '<div><div class="fw-bold">' + escH(s.nameBn) + ' (' + escH(s.studentId) + ')</div><div class="small text-muted">' + escH(ex.exam_name) + ' • ' + ex.subjects.length + 'টি বিষয়</div></div>' +
        '<a href="/result.php?madrasa_id=' + STATE.madrasa.id + '&student_id_input=' + encodeURIComponent(s.studentId) + '&academic_year=' + encodeURIComponent(ex.year) + '&category_id=' + ex.categoryId + '&exam_id=' + ex.id + '" target="_blank" class="btn btn-sm btn-success rounded-pill px-3"><i class="fas fa-eye me-1"></i> মার্কশিট দেখুন</a>' +
        '</div>'
      )).join('');
      document.getElementById('resultsSummaryList').innerHTML = resHtml || '<div class="text-muted small">এখনো কোনো ফলাফল যুক্ত করা হয়নি।</div>';

      // Accounts
      document.getElementById('accountsTableBody').innerHTML = STATE.transactions.slice().reverse().map(tx =>
        '<tr><td>' + escH(tx.date) + '</td><td class="fw-semibold">' + escH(tx.title) + '</td><td>' + escH(tx.category) + '</td><td><span class="badge ' + (tx.type === 'income' ? 'bg-success' : 'bg-danger') + '">' + (tx.type === 'income' ? 'আয়' : 'ব্যয়') + '</span></td><td class="text-end fw-bold">৳' + Number(tx.amount).toLocaleString('en-IN') + '</td></tr>'
      ).join('') || '<tr><td colspan="5" class="text-center text-muted py-3">কোনো লেনদেন নেই</td></tr>';

      // Notices
      const noticesHtml = STATE.notices.slice().reverse().map(n =>
        '<div class="p-3 rounded-3 bg-light border mb-2"><div class="fw-bold text-dark">' + escH(n.title) + '</div><div class="small text-secondary mt-1">' + escH(n.body) + '</div></div>'
      ).join('') || '<div class="text-muted small">কোনো নোটিশ নেই</div>';
      document.getElementById('overviewNoticesList').innerHTML = noticesHtml;
      document.getElementById('noticesFullList').innerHTML = '<h6 class="fw-bold mb-3">প্রকাশিত নোটিশসমূহ</h6>' + noticesHtml;
    }

    async function postDash(endpoint, payload) {
      try {
        const r = await fetch('/api/dashboard/' + endpoint + '?u=' + encodeURIComponent(STATE.madrasa.adminUsername), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await r.json();
        if (!r.ok || !data.success) {
          showToast(data.error || 'তথ্য সংরক্ষণ করা যায়নি, আবার চেষ্টা করুন।', true);
        }
        return data;
      } catch (err) {
        showToast('নেটওয়ার্ক ত্রুটি হয়েছে, আবার চেষ্টা করুন।', true);
        return { success: false };
      }
    }

    document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const res = await postDash('students', fd);
      if (res.success) {
        STATE.students.unshift(res.student);
        e.target.reset();
        renderAll();
        showToast('নতুন শিক্ষার্থী সফলভাবে যুক্ত হয়েছে! আইডি: ' + res.student.studentId);
      }
    });

    document.getElementById('addTeacherForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const res = await postDash('teachers', fd);
      if (res.success) {
        STATE.teachers.push(res.teacher);
        e.target.reset();
        renderAll();
        showToast('নতুন শিক্ষক যুক্ত করা হয়েছে!');
      }
    });

    window.markAtt = async function(studentId, status) {
      const res = await postDash('attendance', { studentId, status });
      if (res.success) {
        STATE.attendance.push(res.record);
        renderAll();
        showToast('হাজিরা সংরক্ষণ করা হয়েছে!');
      }
    };

    document.getElementById('addHifzForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const res = await postDash('hifz', fd);
      if (res.success) {
        STATE.hifzLogs.push(res.record);
        e.target.reset();
        renderAll();
        showToast('হিফজ ও ছবক রিপোর্ট সংরক্ষিত হয়েছে!');
      }
    });

    document.getElementById('addResultForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const res = await postDash('results', fd);
      if (res.success) {
        const idx = STATE.students.findIndex(s => s.studentId === res.student.studentId);
        if (idx >= 0) STATE.students[idx] = res.student;
        e.target.reset();
        renderAll();
        showToast('পরীক্ষার নম্বর ও রেজাল্ট যুক্ত হয়েছে!');
      }
    });

    document.getElementById('addTxForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const res = await postDash('accounts', fd);
      if (res.success) {
        STATE.transactions.push(res.record);
        e.target.reset();
        renderAll();
        showToast('হিসাব সফলভাবে যুক্ত হয়েছে!');
      }
    });

    document.getElementById('addNoticeForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const res = await postDash('notices', fd);
      if (res.success) {
        STATE.notices.push(res.record);
        e.target.reset();
        renderAll();
        showToast('নতুন নোটিশ প্রকাশিত হয়েছে!');
      }
    });

    document.getElementById('settingsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(e.target));
      const res = await postDash('settings', fd);
      if (res.success) {
        STATE.madrasa = res.madrasa;
        showToast('প্রতিষ্ঠানের তথ্য আপডেট হয়েছে!');
      }
    });

    renderAll();
  </script>
  <script type="module">
    import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
    import { getDatabase, ref, onValue } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js';
    let lastSyncHash = JSON.stringify({
      m: STATE.madrasa, s: STATE.students, t: STATE.teachers,
      a: STATE.attendance, h: STATE.hifzLogs, tx: STATE.transactions, n: STATE.notices
    });
    try {
      const fbCfg = ${firebaseConfigJson};
      const fbApp = getApps().length ? getApps()[0] : initializeApp(fbCfg);
      const fbDb = getDatabase(fbApp);
      const toArr = (v) => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
      onValue(ref(fbDb, 'leader_management'), (snap) => {
        if (!snap.exists()) return;
        const d = snap.val() || {};
        const mId = STATE.madrasa.id;
        const nextMadrasa = toArr(d.madrasas).find(m => m && m.id === mId) || STATE.madrasa;
        const nextStudents = toArr(d.students).filter(s => s && s.madrasaId === mId).map(s => ({
          ...s,
          exams: toArr(s.exams).map(ex => ({ ...ex, subjects: toArr(ex.subjects) }))
        }));
        const nextTeachers = toArr(d.teachers).filter(t => t && t.madrasaId === mId);
        const nextAtt = toArr(d.attendance).filter(a => a && a.madrasaId === mId);
        const nextHifz = toArr(d.hifzLogs).filter(h => h && h.madrasaId === mId);
        const nextTx = toArr(d.transactions).filter(tx => tx && tx.madrasaId === mId);
        const nextNotices = toArr(d.notices).filter(n => n && n.madrasaId === mId);

        const nextHash = JSON.stringify({
          m: nextMadrasa, s: nextStudents, t: nextTeachers,
          a: nextAtt, h: nextHifz, tx: nextTx, n: nextNotices
        });
        if (nextHash === lastSyncHash) return;
        lastSyncHash = nextHash;

        STATE.madrasa = nextMadrasa;
        STATE.students = nextStudents;
        STATE.teachers = nextTeachers;
        STATE.attendance = nextAtt;
        STATE.hifzLogs = nextHifz;
        STATE.transactions = nextTx;
        STATE.notices = nextNotices;
        renderAll();
      });
    } catch (err) {
      console.warn('Realtime sync standby:', err);
    }
  </script>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
  <script src="/assets/js/pwa-install.js" defer></script>
</body>
</html>`;
}

export function renderMarksheetPage(student: StudentRecord, examId: number): string {
  const exam = student.exams.find(e => e.id === examId) || student.exams[0];
  const totalFull = exam.subjects.reduce((s, x) => s + x.fullMarks, 0);
  const totalObtained = exam.subjects.reduce((s, x) => s + x.obtainedMarks, 0);
  const percentage = totalFull > 0 ? ((totalObtained / totalFull) * 100).toFixed(1) : '0';
  const rows = exam.subjects.map((sub, i) => `
    <tr>
      <td class="text-center">${i + 1}</td>
      <td class="fw-semibold">${esc(sub.nameBn)}</td>
      <td class="text-center">${sub.fullMarks}</td>
      <td class="text-center fw-bold text-success">${sub.obtainedMarks}</td>
      <td class="text-center"><span class="badge bg-success-subtle text-success border border-success">${esc(sub.grade)}</span></td>
    </tr>
  `).join('');

  const body = `
  <section class="py-5">
    <div class="container" style="max-width: 860px;">
      <div class="d-flex justify-content-between align-items-center mb-3 no-print">
        <a href="/result.php" class="btn btn-custom-outline"><i class="fas fa-arrow-left me-1"></i> নতুন অনুসন্ধান</a>
        <button onclick="window.print()" class="btn btn-custom-solid"><i class="fas fa-print me-2"></i> মার্কশিট প্রিন্ট করুন</button>
      </div>
      <div class="card-emerald p-4 p-md-5 border-success border-2">
        <div class="text-center border-bottom pb-4 mb-4">
          <img src="/assets/login-logo.png" alt="Logo" width="54" class="mb-2">
          <h2 class="fw-bold text-success mb-1">${esc(student.madrasaName)}</h2>
          <div class="text-muted fw-semibold">${esc(exam.exam_name)} — একাডেমিক ট্রান্সক্রিপ্ট</div>
          <div class="small text-muted mt-1">পরিচালনায়: LEADER MANAGEMENT</div>
        </div>
        <div class="row g-3 bg-light p-3 rounded-4 border mb-4 small">
          <div class="col-sm-6"><strong>শিক্ষার্থীর নাম:</strong> ${esc(student.nameBn)}</div>
          <div class="col-sm-6"><strong>স্টুডেন্ট আইডি:</strong> ${esc(student.studentId)} (নিবন্ধন: ${esc(student.regNo)})</div>
          <div class="col-sm-6"><strong>পিতার নাম:</strong> ${esc(student.fatherNameBn)}</div>
          <div class="col-sm-6"><strong>জামাত / শ্রেণি:</strong> ${esc(student.classNameBn)} (রোল: ${esc(student.rollNo)})</div>
        </div>
        <div class="table-responsive mb-4">
          <table class="table table-bordered align-middle mb-0">
            <thead class="table-success">
              <tr>
                <th class="text-center" style="width:60px;">ক্রমিক</th>
                <th>বিষয়ের নাম</th>
                <th class="text-center">পূর্ণমান</th>
                <th class="text-center">প্রাপ্ত নম্বর</th>
                <th class="text-center">গ্রেড / বিভাগ</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
            <tfoot class="table-light fw-bold">
              <tr>
                <td colspan="2" class="text-end">সর্বমোট নম্বর:</td>
                <td class="text-center">${totalFull}</td>
                <td class="text-center text-success">${totalObtained}</td>
                <td class="text-center">${percentage}% (মুমতায)</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div class="d-flex justify-content-between align-items-end pt-4 mt-4 border-top small text-muted">
          <div>প্রকাশের তারিখ: ${new Date().toLocaleDateString('bn-BD')}</div>
          <div class="text-center">
            <div style="border-top: 1px solid #475569; width: 160px; padding-top: 4px;">মুহতামিম / অধ্যক্ষের স্বাক্ষর</div>
          </div>
        </div>
      </div>
    </div>
  </section>`;
  return layoutShell('মার্কশিট - ' + student.nameBn, body);
}

export function renderComparePackagesPage(packages: PackageItem[]): string {
  const cols = packages.map(p => `
    <div class="col-md-6 col-lg-4">
      <div class="card-emerald p-4 h-100 d-flex flex-column ${p.popular ? 'border-success border-2' : ''}">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h4 class="fw-bold mb-0">${esc(p.nameBn)}</h4>
          ${p.popular ? '<span class="badge bg-warning text-dark">জনপ্রিয়</span>' : '<span class="badge bg-success-subtle text-success">ফ্রি</span>'}
        </div>
        <div class="display-6 fw-bold text-success my-2">৳0 <span class="fs-6 text-muted fw-normal">/ বছর</span></div>
        <div class="small text-success fw-semibold mb-3">বর্তমানে সকল সুবিধা সম্পূর্ণ ফ্রি</div>
        <ul class="list-unstyled small flex-grow-1">
          <li class="mb-2"><i class="fas fa-check-circle text-success me-2"></i>ছাত্র লিমিট: <strong>${p.studentLimit}</strong></li>
          <li class="mb-2"><i class="fas fa-check-circle text-success me-2"></i>শিক্ষক লিমিট: <strong>${p.teacherLimit}</strong></li>
          ${p.features.map(f => `<li class="mb-2"><i class="fas fa-check-circle text-success me-2"></i>${esc(f)}</li>`).join('')}
        </ul>
        <a href="/signup_madrasa.php?package=${p.id}" class="btn btn-custom-solid w-100 mt-3">ফ্রি শুরু করুন</a>
      </div>
    </div>
  `).join('');

  return layoutShell('প্যাকেজ তুলনা', `
    <section class="page-hero text-center">
      <div class="container">
        <h1 class="fw-bold mb-2">সকল প্যাকেজ তুলনা — সম্পূর্ণ ফ্রি (৳০)</h1>
        <p class="mb-0 text-white-50">আপনার প্রতিষ্ঠানের আকার অনুযায়ী যেকোনো প্যাকেজ একদম ফ্রি-তে বেছে নিন</p>
      </div>
    </section>
    <section class="py-5"><div class="container"><div class="row g-4">${cols}</div></div></section>
  `);
}

export function renderProductsPage(): string {
  return layoutShell('ডিজিটাল প্রোডাক্ট ও সেবা', `
    <section class="page-hero text-center">
      <div class="container">
        <h1 class="fw-bold mb-2">LEADER MANAGEMENT ডিজিটাল প্রোডাক্টসমূহ</h1>
        <p class="mb-0 text-white-50">বর্তমানে আমাদের সকল সফটওয়্যার ও প্রোডাক্ট সম্পূর্ণ ফ্রি</p>
      </div>
    </section>
    <section class="py-5">
      <div class="container">
        <div class="row g-4">
          <div class="col-md-4">
            <div class="card-emerald p-4 h-100 d-flex flex-column">
              <i class="fas fa-mosque fa-3x text-success mb-3"></i>
              <h4 class="fw-bold">LEADER MANAGEMENT ERP</h4>
              <p class="text-muted small flex-grow-1">কওমী ও আলিয়া মাদ্রাসার হাজিরা, হিফজ ও ছবক ট্র্যাকার, রেজাল্ট ও অ্যাকাউন্টিংয়ের পূর্ণাঙ্গ ক্লাউড সমাধান।</p>
              <div class="d-flex justify-content-between align-items-center pt-3 border-top">
                <span class="badge bg-success px-3 py-2">ফ্রি (৳০)</span>
                <a href="/signup_madrasa.php" class="btn btn-custom-solid btn-sm">শুরু করুন</a>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card-emerald p-4 h-100 d-flex flex-column">
              <i class="fas fa-microphone-alt fa-3x text-success mb-3"></i>
              <h4 class="fw-bold">PC Voice Typing Software</h4>
              <p class="text-muted small flex-grow-1">বাংলা, আরবি ও ইংরেজিতে দ্রুত ভয়েস টাইপিং করার আধুনিক ডেস্কটপ টুল।</p>
              <div class="d-flex justify-content-between align-items-center pt-3 border-top">
                <span class="badge bg-success px-3 py-2">ফ্রি (৳০)</span>
                <a href="/contact.php" class="btn btn-custom-solid btn-sm">সংগ্রহ করুন</a>
              </div>
            </div>
          </div>
          <div class="col-md-4" id="somiti">
            <div class="card-emerald p-4 h-100 d-flex flex-column">
              <i class="fas fa-users-cog fa-3x text-success mb-3"></i>
              <h4 class="fw-bold">সমিতি ম্যানেজমেন্ট সিস্টেম</h4>
              <p class="text-muted small flex-grow-1">সমিতি, সঞ্চয় ও আর্থিক হিসাব পরিচালনার জন্য আধুনিক ক্লাউড প্ল্যাটফর্ম।</p>
              <div class="d-flex justify-content-between align-items-center pt-3 border-top">
                <span class="badge bg-success px-3 py-2">ফ্রি (৳০)</span>
                <a href="/signup_madrasa.php" class="btn btn-custom-solid btn-sm">রেজিস্ট্রেশন</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `);
}

export function renderAboutPage(): string {
  return layoutShell('আমাদের সম্পর্কে', `
    <section class="page-hero text-center">
      <div class="container">
        <h1 class="fw-bold mb-2">LEADER MANAGEMENT সম্পর্কে</h1>
        <p class="mb-0 text-white-50">আধুনিক শিক্ষা ও প্রতিষ্ঠান ব্যবস্থাপনার নির্ভরযোগ্য ডিজিটাল অংশীদার</p>
      </div>
    </section>
    <section class="py-5">
      <div class="container" style="max-width: 860px;">
        <div class="card-emerald p-4 p-md-5">
          <h3 class="fw-bold text-success mb-3">আমাদের লক্ষ্য ও উদ্দেশ্য</h3>
          <p class="text-secondary lh-lg">LEADER MANAGEMENT বাংলাদেশের কওমী ও আলিয়া মাদ্রাসা এবং শিক্ষাপ্রতিষ্ঠানগুলোর জন্য একটি পূর্ণাঙ্গ, নিরাপদ ও ব্যবহারবান্ধব ক্লাউড অটোমেশন সিস্টেম। হাজিরা, হিফজ ছবক ট্র্যাকিং, বেফাক ও কাস্টম রেজাল্ট, ফি কালেকশন ও অটো এসএমএস সহ প্রতিটি কাজকে সহজ ও স্বচ্ছ করাই আমাদের মূল লক্ষ্য।</p>
          <p class="text-secondary lh-lg mb-4">সকল প্রতিষ্ঠানের ডিজিটাল রূপান্তর সহজতর করতে বর্তমানে LEADER MANAGEMENT-এর সকল প্যাকেজ সম্পূর্ণ ফ্রি (৳০) রাখা হয়েছে।</p>
          <a href="/signup_madrasa.php" class="btn btn-custom-solid">ফ্রি অ্যাকাউন্ট তৈরি করুন</a>
        </div>
      </div>
    </section>
  `);
}

export function renderResellerApplyPage(successCode = ''): string {
  return layoutShell('রিসেলার পার্টনার', `
    <section class="page-hero text-center">
      <div class="container">
        <h1 class="fw-bold mb-2">রিসেলার পার্টনার প্রোগ্রাম</h1>
        <p class="mb-0 text-white-50">LEADER MANAGEMENT-এর অফিসিয়াল পার্টনার হিসেবে কাজ শুরু করুন</p>
      </div>
    </section>
    <section class="py-5">
      <div class="container" style="max-width: 660px;">
        <div class="card-emerald p-4 p-md-5">
          ${successCode ? `
            <div class="alert alert-success rounded-4 p-4 text-center">
              <i class="fas fa-check-circle fa-3x mb-2"></i>
              <h4 class="fw-bold">আবেদন সফলভাবে গৃহীত হয়েছে!</h4>
              <p class="mb-2">আপনার রেফারেল কোড তৈরি হয়েছে:</p>
              <div class="badge bg-success fs-5 px-4 py-2">${esc(successCode)}</div>
            </div>
          ` : `
            <h4 class="fw-bold mb-3">পার্টনার আবেদন ফর্ম</h4>
            <form action="/reseller_apply.php" method="POST">
              <div class="mb-3"><label class="form-label fw-semibold">পূর্ণ নাম *</label><input type="text" name="fullName" class="form-control" required></div>
              <div class="row g-3 mb-3">
                <div class="col-md-6"><label class="form-label fw-semibold">মোবাইল নম্বর *</label><input type="text" name="phone" class="form-control" required></div>
                <div class="col-md-6"><label class="form-label fw-semibold">ইমেইল *</label><input type="email" name="email" class="form-control" required></div>
              </div>
              <div class="mb-3"><label class="form-label fw-semibold">জেলা *</label><input type="text" name="district" class="form-control" required></div>
              <div class="mb-3"><label class="form-label fw-semibold">অভিজ্ঞতা (ঐচ্ছিক)</label><textarea name="experience" class="form-control" rows="2"></textarea></div>
              <button type="submit" class="btn btn-custom-solid w-100 py-2">আবেদন জমা দিন</button>
            </form>
          `}
        </div>
      </div>
    </section>
  `);
}

export function renderResellerLoginPage(error = '', approvedReseller?: { fullName: string; referralCode: string; district: string }): string {
  if (approvedReseller) {
    return layoutShell('রিসেলার ড্যাশবোর্ড', `
      <section class="py-5">
        <div class="container" style="max-width: 640px;">
          <div class="card-emerald p-4 p-md-5 text-center">
            <span class="badge bg-success mb-2">অ্যাপ্রুভড পার্টনার</span>
            <h2 class="fw-bold">${esc(approvedReseller.fullName)}</h2>
            <p class="text-muted">জেলা: ${esc(approvedReseller.district)}</p>
            <div class="bg-light p-4 rounded-4 border my-3">
              <div class="small text-muted">আপনার ইউনিক রেফারেল কোড</div>
              <div class="display-6 fw-bold text-success">${esc(approvedReseller.referralCode)}</div>
            </div>
            <a href="/signup_madrasa.php" class="btn btn-custom-solid">নতুন প্রতিষ্ঠান নিবন্ধন করুন</a>
          </div>
        </div>
      </section>
    `);
  }
  return layoutShell('রিসেলার লগইন', `
    <section class="py-5">
      <div class="container" style="max-width: 460px;">
        <div class="card-emerald p-4 p-md-5">
          <h3 class="fw-bold text-center mb-3">রিসেলার পার্টনার লগইন</h3>
          ${error ? `<div class="alert alert-danger small">${esc(error)}</div>` : ''}
          <form action="/reseller_login.php" method="POST">
            <div class="mb-3"><label class="form-label">রেফারেল কোড বা মোবাইল নম্বর</label><input type="text" name="code" class="form-control" placeholder="যেমন: RMM11XY" required></div>
            <button type="submit" class="btn btn-custom-solid w-100">প্রবেশ করুন</button>
          </form>
          <div class="text-center mt-3 small">নতুন পার্টনার হতে চাইলে <a href="/reseller_apply.php" class="text-success fw-bold">আবেদন করুন</a></div>
        </div>
      </div>
    </section>
  `);
}

export function renderReviewsPage(reviews: ReviewRecord[], submitted = false): string {
  const cards = reviews.map(r => `
    <div class="col-md-4">
      <div class="card-emerald p-4 h-100">
        <div class="text-warning mb-2">${'★'.repeat(r.rating)}</div>
        <p class="fst-italic text-secondary small">"${esc(r.comment)}"</p>
        <div class="fw-bold text-dark mt-3">${esc(r.reviewerName)}</div>
        <div class="small text-muted">${esc(r.institutionName)}</div>
      </div>
    </div>
  `).join('');

  return layoutShell('গ্রাহক রিভিউ', `
    <section class="page-hero text-center">
      <div class="container">
        <h1 class="fw-bold mb-2">গ্রাহক রিভিউ ও মতামত</h1>
        <p class="mb-0 text-white-50">LEADER MANAGEMENT ব্যবহারকারী সম্মানিত প্রতিষ্ঠানসমূহের অভিজ্ঞতা</p>
      </div>
    </section>
    <section class="py-5">
      <div class="container">
        ${submitted ? `<div class="alert alert-success rounded-4 mb-4"><i class="fas fa-check-circle me-2"></i>ধন্যবাদ! আপনার মূল্যবান মতামত যুক্ত হয়েছে।</div>` : ''}
        <div class="row g-4 mb-5">${cards}</div>
        <div class="card-emerald p-4 p-md-5 mx-auto" style="max-width: 640px;">
          <h4 class="fw-bold mb-3">আপনার রিভিউ দিন</h4>
          <form action="/review.php" method="POST">
            <div class="row g-3 mb-3">
              <div class="col-md-6"><label class="form-label">আপনার নাম *</label><input type="text" name="reviewerName" class="form-control" required></div>
              <div class="col-md-6"><label class="form-label">প্রতিষ্ঠানের নাম *</label><input type="text" name="institutionName" class="form-control" required></div>
            </div>
            <div class="mb-3"><label class="form-label">রেটিং</label><select name="rating" class="form-select"><option value="5">৫ ★ (অসাধারণ)</option><option value="4">৪ ★ (ভালো)</option></select></div>
            <div class="mb-3"><label class="form-label">মতামত *</label><textarea name="comment" class="form-control" rows="3" required></textarea></div>
            <button type="submit" class="btn btn-custom-solid">রিভিউ প্রকাশ করুন</button>
          </form>
        </div>
      </div>
    </section>
  `);
}

export function renderContactPage(submitted = false): string {
  return layoutShell('যোগাযোগ', `
    <section class="page-hero text-center">
      <div class="container">
        <h1 class="fw-bold mb-2">আমাদের সাথে যোগাযোগ করুন</h1>
        <p class="mb-0 text-white-50">যেকোনো প্রশ্ন বা সহায়তার জন্য আমরা সর্বদা প্রস্তুত</p>
      </div>
    </section>
    <section class="py-5">
      <div class="container" style="max-width: 820px;">
        <div class="row g-4">
          <div class="col-md-5">
            <div class="card-emerald p-4 h-100">
              <h5 class="fw-bold text-success mb-3">সরাসরি যোগাযোগ</h5>
              <p class="small mb-2"><i class="fas fa-map-marker-alt text-success me-2"></i> ঢাকা, বাংলাদেশ</p>
              <p class="small mb-2"><i class="fas fa-phone-alt text-success me-2"></i> +880 1708038157</p>
              <p class="small mb-3"><i class="fas fa-envelope text-success me-2"></i> support@leadermanagement.com</p>
              <a href="https://wa.me/8801708038157" target="_blank" class="btn btn-success rounded-pill w-100"><i class="fab fa-whatsapp me-1"></i> WhatsApp চ্যাট</a>
            </div>
          </div>
          <div class="col-md-7">
            <div class="card-emerald p-4">
              ${submitted ? `<div class="alert alert-success rounded-4"><i class="fas fa-check-circle me-2"></i>আপনার বার্তা সফলভাবে পাঠানো হয়েছে!</div>` : ''}
              <h5 class="fw-bold mb-3">মেসেজ পাঠান</h5>
              <form action="/contact.php" method="POST">
                <div class="mb-2"><label class="form-label small">নাম *</label><input type="text" name="name" class="form-control" required></div>
                <div class="row g-2 mb-2">
                  <div class="col-6"><label class="form-label small">মোবাইল *</label><input type="text" name="phone" class="form-control" required></div>
                  <div class="col-6"><label class="form-label small">ইমেইল</label><input type="email" name="email" class="form-control"></div>
                </div>
                <div class="mb-2"><label class="form-label small">বিষয়</label><input type="text" name="subject" class="form-control"></div>
                <div class="mb-3"><label class="form-label small">বিস্তারিত বার্তা *</label><textarea name="message" class="form-control" rows="3" required></textarea></div>
                <button type="submit" class="btn btn-custom-solid w-100">বার্তা পাঠান</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  `);
}

export function renderPrivacyPage(): string {
  return layoutShell('গোপনীয়তা নীতি', `
    <section class="py-5"><div class="container" style="max-width: 820px;"><div class="card-emerald p-4 p-md-5">
      <h2 class="fw-bold text-success mb-3">গোপনীয়তা নীতি (Privacy Policy)</h2>
      <p class="text-secondary">LEADER MANAGEMENT ব্যবহারকারীদের এবং শিক্ষাপ্রতিষ্ঠানগুলোর সকল তথ্যের সর্বোচ্চ গোপনীয়তা ও নিরাপত্তা নিশ্চিত করে। নিবন্ধনের সময় প্রদত্ত প্রতিষ্ঠানের তথ্য, শিক্ষার্থী ও শিক্ষকদের ডেটা সম্পূর্ণ এনক্রিপ্টেড অবস্থায় সংরক্ষিত থাকে এবং তৃতীয় পক্ষের সাথে শেয়ার করা হয় না।</p>
      <a href="/" class="btn btn-custom-outline mt-3">হোমপেজে ফিরুন</a>
    </div></div></section>
  `);
}

export function renderTermsPage(): string {
  return layoutShell('শর্তাবলী', `
    <section class="py-5"><div class="container" style="max-width: 820px;"><div class="card-emerald p-4 p-md-5">
      <h2 class="fw-bold text-success mb-3">সেবার শর্তাবলী (Terms & Conditions)</h2>
      <p class="text-secondary">LEADER MANAGEMENT প্ল্যাটফর্ম ব্যবহারের মাধ্যমে আপনি সম্মত হচ্ছেন যে আপনার প্রতিষ্ঠানের সঠিক তথ্য প্রদান করবেন এবং শিক্ষাপ্রতিষ্ঠানের বৈধ প্রশাসনিক কাজে সফটওয়্যারটি ব্যবহার করবেন। বর্তমানে সকল প্যাকেজ সম্পূর্ণ ফ্রি (৳০) হিসেবে প্রদান করা হচ্ছে।</p>
      <a href="/" class="btn btn-custom-outline mt-3">হোমপেজে ফিরুন</a>
    </div></div></section>
  `);
}

export function renderPwaInstallGuidePage(): string {
  return layoutShell('PWA ইন্সটল গাইড', `
    <section class="py-5"><div class="container" style="max-width: 820px;"><div class="card-emerald p-4 p-md-5">
      <h2 class="fw-bold text-success mb-3"><i class="fas fa-mobile-screen-button me-2"></i>LEADER MANAGEMENT অ্যাপ ইনস্টল গাইড</h2>
      <div class="row g-4 mt-2">
        <div class="col-md-6">
          <div class="p-3 bg-light rounded-4 border h-100">
            <h5 class="fw-bold"><i class="fab fa-android text-success me-2"></i>Android / Chrome</h5>
            <ol class="small text-secondary mb-0">
              <li>ব্রাউজারের উপরের ডানদিকের থ্রি-ডট (⋮) মেনুতে ক্লিক করুন।</li>
              <li><strong>"Add to Home screen"</strong> বা <strong>"Install App"</strong> সিলেক্ট করুন।</li>
              <li>হোম স্ক্রিনে LEADER MANAGEMENT আইকন যুক্ত হয়ে যাবে।</li>
            </ol>
          </div>
        </div>
        <div class="col-md-6">
          <div class="p-3 bg-light rounded-4 border h-100">
            <h5 class="fw-bold"><i class="fab fa-apple text-dark me-2"></i>iPhone / Safari</h5>
            <ol class="small text-secondary mb-0">
              <li>Safari ব্রাউজারের নিচের Share আইকনে ট্যাপ করুন।</li>
              <li>নিচে স্ক্রোল করে <strong>"Add to Home Screen"</strong> নির্বাচন করুন।</li>
              <li>"Add" চাপলেই অ্যাপ হিসেবে ব্যবহার করতে পারবেন।</li>
            </ol>
          </div>
        </div>
      </div>
    </div></div></section>
  `);
}
