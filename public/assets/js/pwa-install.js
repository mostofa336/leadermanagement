// LEADER MANAGEMENT PWA Installer & Offline Connectivity Indicator
class PWAInstaller {
    constructor() {
        this.deferredPrompt = null;
        this.installBanner = null;
        this.installBtn = null;
        this.iosModal = null;
        this.offlineBanner = null;
        this.wasOffline = !navigator.onLine;
        this.isStandalone =
            window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
        this.isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');
        this.init();
    }

    init() {
        this.injectStyles();
        this.registerServiceWorker();
        this.initConnectivityIndicator();

        if (this.isStandalone) {
            return;
        }

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showFloatingInstallButton();
            if (this.shouldShowInstallBanner()) {
                this.showInstallBanner();
            }
        });

        window.addEventListener('appinstalled', () => {
            this.deferredPrompt = null;
            this.isStandalone = true;
            this.hideInstallBanner();
            this.hideFloatingInstallButton();
            this.showToast('সফলভাবে ইনস্টল হয়েছে!', 'LEADER MANAGEMENT অ্যাপ এখন আপনার ডিভাইসে প্রস্তুত');
        });

        if (this.isIOS) {
            this.showFloatingInstallButton();
        }
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker
                .register('/sw.js', { scope: '/' })
                .then((registration) => {
                    registration.addEventListener('updatefound', () => {
                        const newWorker = registration.installing;
                        if (!newWorker) return;
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                console.log('PWA: Updated service worker ready');
                            }
                        });
                    });
                })
                .catch((error) => {
                    console.error('PWA: Service Worker registration failed:', error);
                });
        }
    }

    initConnectivityIndicator() {
        const updateStatus = () => {
            if (!navigator.onLine) {
                this.wasOffline = true;
                this.showOfflineBanner();
            } else {
                this.hideOfflineBanner();
                if (this.wasOffline) {
                    this.wasOffline = false;
                    this.showToast('ইন্টারনেট সংযোগ ফিরে এসেছে', 'Firebase রিয়েলটাইম সিঙ্ক সক্রিয় হয়েছে');
                }
            }
        };
        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
        updateStatus();
    }

    showOfflineBanner() {
        if (!this.offlineBanner) {
            const el = document.createElement('div');
            el.id = 'pwa-offline-indicator';
            el.className = 'pwa-offline-indicator';
            el.innerHTML =
                '<span class="pwa-offline-dot"></span>' +
                '<span>অফলাইন মোড — ক্যাশ করা ডেটা ব্যবহৃত হচ্ছে</span>';
            document.body.appendChild(el);
            this.offlineBanner = el;
        }
        this.offlineBanner.style.display = 'flex';
    }

    hideOfflineBanner() {
        if (this.offlineBanner) {
            this.offlineBanner.style.display = 'none';
        }
    }

    showFloatingInstallButton() {
        if (this.isStandalone) return;
        if (!this.installBtn) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'pwa-floating-install-btn';
            btn.className = 'pwa-floating-install-btn';
            btn.innerHTML =
                '<i class="fas fa-mobile-alt"></i><span>' +
                (this.isIOS ? 'iOS অ্যাপ ইনস্টল' : 'অ্যাপ ইনস্টল করুন') +
                '</span>';
            btn.addEventListener('click', () => {
                if (this.deferredPrompt) {
                    this.installApp();
                } else if (this.isIOS) {
                    this.showIOSInstallModal();
                }
            });
            document.body.appendChild(btn);
            this.installBtn = btn;
        }
        this.installBtn.style.display = 'inline-flex';
    }

    hideFloatingInstallButton() {
        if (this.installBtn) {
            this.installBtn.style.display = 'none';
        }
    }

    showInstallBanner() {
        if (this.isStandalone) return;
        if (!this.installBanner) {
            this.createInstallBanner();
        }
        this.installBanner.style.display = 'block';
        requestAnimationFrame(() => this.installBanner.classList.add('show'));
    }

    hideInstallBanner() {
        if (this.installBanner) {
            this.installBanner.classList.remove('show');
            setTimeout(() => {
                if (this.installBanner) this.installBanner.style.display = 'none';
            }, 300);
        }
    }

    createInstallBanner() {
        const bannerHTML = `
            <div id="pwa-install-banner" class="pwa-install-banner">
                <div class="pwa-banner-content">
                    <img src="/pwa-192x192.png" alt="LEADER MANAGEMENT" width="42" height="42" style="border-radius:10px;flex-shrink:0;">
                    <div class="pwa-banner-text">
                        <h6>LEADER MANAGEMENT অ্যাপ ইনস্টল করুন</h6>
                        <p>এক ক্লিকে সরাসরি মোবাইল বা ডেস্কটপ থেকে ব্যবহার করুন</p>
                    </div>
                    <div class="pwa-banner-actions">
                        <button id="pwa-install-btn" type="button" class="pwa-install-btn">
                            <i class="fas fa-download"></i> ইনস্টল
                        </button>
                        <button id="pwa-dismiss-btn" type="button" class="pwa-dismiss-btn" aria-label="Close">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', bannerHTML);
        this.installBanner = document.getElementById('pwa-install-banner');
        document.getElementById('pwa-install-btn').addEventListener('click', () => this.installApp());
        document.getElementById('pwa-dismiss-btn').addEventListener('click', () => {
            this.hideInstallBanner();
            try { localStorage.setItem('pwa-install-dismissed', String(Date.now())); } catch (e) {}
        });
    }

    showIOSInstallModal() {
        if (!this.iosModal) {
            const modalHTML = `
                <div id="pwa-ios-modal" class="pwa-ios-backdrop">
                    <div class="pwa-ios-card">
                        <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
                            <img src="/apple-touch-icon.png" alt="LEADER ERP" width="44" height="44" style="border-radius:10px;">
                            <div>
                                <h6 style="margin:0;font-weight:700;color:#064e3b;">iPhone / iPad-এ ইনস্টল করুন</h6>
                                <small style="color:#64748b;">LEADER MANAGEMENT App</small>
                            </div>
                        </div>
                        <p style="font-size:0.9rem;color:#334155;line-height:1.6;margin-bottom:14px;">
                            ১. Safari ব্রাউজারের নিচে <strong>Share (তীর চিহ্ন)</strong> বাটনে ট্যাপ করুন।<br>
                            ২. স্ক্রল করে <strong>"Add to Home Screen"</strong> সিলেক্ট করে <strong>Add</strong> দিন।
                        </p>
                        <button type="button" id="pwa-ios-close" class="pwa-install-btn" style="width:100%;justify-content:center;">বুঝেছি</button>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            this.iosModal = document.getElementById('pwa-ios-modal');
            document.getElementById('pwa-ios-close').addEventListener('click', () => {
                this.iosModal.style.display = 'none';
            });
            this.iosModal.addEventListener('click', (e) => {
                if (e.target === this.iosModal) this.iosModal.style.display = 'none';
            });
        }
        this.iosModal.style.display = 'flex';
    }

    async installApp() {
        if (!this.deferredPrompt) {
            if (this.isIOS) this.showIOSInstallModal();
            return;
        }
        try {
            await this.deferredPrompt.prompt();
            const { outcome } = await this.deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                this.hideInstallBanner();
                this.hideFloatingInstallButton();
            } else {
                this.hideInstallBanner();
                try { localStorage.setItem('pwa-install-dismissed', String(Date.now())); } catch (e) {}
            }
            this.deferredPrompt = null;
        } catch (error) {
            console.error('PWA: Error during installation:', error);
        }
    }

    showToast(title, subtitle) {
        const toast = document.createElement('div');
        toast.className = 'pwa-success-toast';
        toast.innerHTML = '<h6>' + title + '</h6><p>' + subtitle + '</p>';
        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 4500);
    }

    shouldShowInstallBanner() {
        try {
            const dismissed = localStorage.getItem('pwa-install-dismissed');
            if (!dismissed) return true;
            return Date.now() - parseInt(dismissed, 10) > 24 * 60 * 60 * 1000;
        } catch (e) {
            return true;
        }
    }

    injectStyles() {
        if (document.getElementById('pwa-installer-styles')) return;
        const styleSheet = document.createElement('style');
        styleSheet.id = 'pwa-installer-styles';
        styleSheet.textContent = `
            .pwa-install-banner {
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                background: #ffffff;
                border-top: 2px solid #047857;
                box-shadow: 0 -6px 24px rgba(15, 23, 42, 0.14);
                z-index: 9998;
                transform: translateY(100%);
                transition: transform 0.3s ease;
                display: none;
            }
            .pwa-install-banner.show { transform: translateY(0); }
            .pwa-banner-content {
                display: flex;
                align-items: center;
                padding: 12px 16px;
                max-width: 1140px;
                margin: 0 auto;
                gap: 12px;
            }
            .pwa-banner-text { flex: 1; }
            .pwa-banner-text h6 { margin: 0; color: #064e3b; font-weight: 700; font-size: 0.96rem; }
            .pwa-banner-text p { margin: 2px 0 0; color: #475569; font-size: 0.84rem; }
            .pwa-banner-actions { display: flex; gap: 8px; flex-shrink: 0; }
            .pwa-install-btn {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                background: linear-gradient(135deg, #064e3b, #047857);
                border: none;
                color: #fff;
                padding: 8px 18px;
                border-radius: 50px;
                font-size: 0.88rem;
                font-weight: 600;
                cursor: pointer;
            }
            .pwa-dismiss-btn {
                border: 1px solid #cbd5e1;
                background: #f8fafc;
                color: #475569;
                width: 34px;
                height: 34px;
                border-radius: 50%;
                cursor: pointer;
            }
            .pwa-floating-install-btn {
                position: fixed;
                bottom: 20px;
                left: 20px;
                z-index: 9997;
                display: none;
                align-items: center;
                gap: 8px;
                background: linear-gradient(135deg, #064e3b, #047857);
                color: #fff;
                border: 1px solid rgba(255,255,255,0.25);
                padding: 10px 18px;
                border-radius: 50px;
                font-size: 0.88rem;
                font-weight: 600;
                box-shadow: 0 6px 20px rgba(4, 120, 87, 0.35);
                cursor: pointer;
            }
            .pwa-offline-indicator {
                position: fixed;
                bottom: 16px;
                left: 16px;
                z-index: 10001;
                display: none;
                align-items: center;
                gap: 8px;
                background: #d97706;
                color: #fff;
                padding: 8px 14px;
                border-radius: 50px;
                font-size: 0.82rem;
                font-weight: 600;
                box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
            }
            .pwa-offline-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #fff;
                animation: pwaPulse 1.4s infinite;
            }
            @keyframes pwaPulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.35; }
            }
            .pwa-ios-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(15, 23, 42, 0.55);
                z-index: 10002;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 16px;
            }
            .pwa-ios-card {
                width: 100%;
                max-width: 380px;
                background: #fff;
                border-radius: 18px;
                padding: 20px;
                box-shadow: 0 20px 45px rgba(15, 23, 42, 0.25);
            }
            .pwa-success-toast {
                position: fixed;
                top: 20px;
                right: 20px;
                background: #047857;
                color: #fff;
                padding: 12px 16px;
                border-radius: 12px;
                box-shadow: 0 6px 20px rgba(0,0,0,0.18);
                z-index: 10000;
                transform: translateX(120%);
                transition: transform 0.3s ease;
                max-width: 300px;
            }
            .pwa-success-toast.show { transform: translateX(0); }
            .pwa-success-toast h6 { margin: 0 0 3px; font-weight: 700; font-size: 0.92rem; }
            .pwa-success-toast p { margin: 0; font-size: 0.82rem; opacity: 0.92; }
        `;
        document.head.appendChild(styleSheet);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.pwaInstaller = new PWAInstaller();
});
