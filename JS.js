// ==========================================
// PART 1 / 3 : CONFIG, STATE, FIREBASE & CMS RENDERER
// ==========================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
    getFirestore,
    collection,
    addDoc,
    doc,
    getDoc,
    setDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    limit
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCGu7FQpJ9Roiu3phwsY0hM3ebi4LmOPZ8",
    authDomain: "irada-academy.firebaseapp.com",
    projectId: "irada-academy",
    storageBucket: "irada-academy.firebasestorage.app",
    messagingSenderId: "47703054253",
    appId: "1:47703054253:web:2031add4cde9360e3df324",
    measurementId: "G-BDHWJ4M3MX"
};

const APP_DATA_ID = "irada-academy-platform";

const DEFAULT_SITE_CONFIG = {
    texts: {
        title: "أكاديمية إرادة",
        subtitle: "دروس خصوصية أونلاين • مع الأستاذ محمود",
        waDisplay: "01150717973",
        waIntl: "201150717973",
        welcomeTitle: "السلام عليكم ورحمة الله وبركاته",
        welcomeSubtitle: "أتشرف بوجودكم في أكاديمية إرادة للتعليم الأونلاين",
        quote: "\"بإرادة قوية، يصبح طلب العلم وسيلة لتحقيق أعظم الطموحات وبناء مستقبل مشرق.\" 🔥☀️",
        heroDesc: "نقدم دروساً خصوصية أونلاين بمتابعة فردية متميزة لأبنائنا في مختلف الدول. يرجى تعبئة البيانات التالية، وسيتواصل معكم الأستاذ محمود مباشرة لتحديد المواعيد المناسبة.",
        submitText: "إرسال الطلب عبر واتساب وحفظ البيانات",
        footerText: "جميع الحقوق محفوظة © أكاديمية إرادة للتعليم الأونلاين — الأستاذ محمود"
    },
    labels: {
        parentName: "اسم ولي الأمر",
        parentPhone: "رقم الواتساب أو التليجرام",
        referralSource: "كيف عرفت الأستاذ محمود / الأكاديمية؟",
        referralDetails: "اسم المُوصي أو تفاصيل إضافية (اختياري)",
        suggestedPrice: "المبلغ المقترح للحصة الواحدة",
        notes: "ملاحظات إضافية (اختياري)"
    },
    badges: [
        "متابعة فردية متميزة",
        "مرونة في المواعيد",
        "مناسبة للمغتربين بالخارج"
    ],
    studentCards: [
        { id: "parent_card", builtin: true, visible: true, title: "1. بيانات ولي الأمر", subtitle: "بيانات التواصل الأساسية لتنسيق الحصص", fields: [] },
        { id: "students_card", builtin: true, visible: true, title: "2. بيانات الطلاب والمواد المطلوبة", subtitle: "يمكنك تسجيل أكثر من طالب في نفس الطلب", fields: [] },
        { id: "details_card", builtin: true, visible: true, title: "3. تفاصيل الحصة والملاحظات", subtitle: "الميزانية المقترحة وأي ملاحظات حول المنهج أو المواعيد", fields: [] }
    ],
    teacherCards: [
        { id: "teacher_main", builtin: true, visible: true, title: "بيانات المدرس والتخصص", subtitle: "أكمل بياناتك بدقة للانضمام إلى فريق مدرسي أكاديمية إرادة", fields: [] }
    ]
};

const GRADE_GROUPS = [
    {
        label: "المنهج الإماراتي (الصف الأول إلى الثاني عشر)",
        grades: [
            "الصف الأول (إماراتي)", "الصف الثاني (إماراتي)", "الصف الثالث (إماراتي)",
            "الصف الرابع (إماراتي)", "الصف الخامس (إماراتي)", "الصف السادس (إماراتي)",
            "الصف السابع (إماراتي)", "الصف الثامن (إماراتي)", "الصف التاسع (إماراتي)",
            "الصف العاشر (إماراتي)", "الصف الحادي عشر (إماراتي)", "الصف الثاني عشر (إماراتي)"
        ]
    },
    {
        label: "المنهج السعودي - المرحلة الابتدائية",
        grades: [
            "الصف الأول (سعودي)", "الصف الثاني (سعودي)", "الصف الثالث (سعودي)",
            "الصف الرابع (سعودي)", "الصف الخامس (سعودي)", "الصف السادس (سعودي)"
        ]
    },
    {
        label: "المرحلة المتوسطة والثانوية",
        grades: ["الصف الأول متوسط", "الصف الثاني متوسط", "الصف الثالث متوسط", "المرحلة الثانوية"]
    },
    { label: "أخرى", grades: ["أخرى"] }
];

const SUBJECTS = [
    { id: "arabic", label: "اللغة العربية", icon: "fa-pen-nib" },
    { id: "math", label: "الحساب / الرياضيات", icon: "fa-calculator" },
    { id: "english", label: "اللغة الإنجليزية", icon: "fa-language" },
    { id: "quran", label: "القرآن الكريم", icon: "fa-book-quran" },
    { id: "science", label: "العلوم", icon: "fa-flask" },
    { id: "chemistry", label: "الكيمياء", icon: "fa-atom" },
    { id: "physics", label: "الفيزياء", icon: "fa-bolt" },
    { id: "biology", label: "الأحياء", icon: "fa-dna" },
    { id: "ministerial", label: "وزاري", icon: "fa-award" },
    { id: "advanced", label: "متقدم", icon: "fa-graduation-cap" },
    { id: "other", label: "أخرى", icon: "fa-plus" }
];

const CURRENCY_LABELS = {
    AED: "درهم إماراتي", SAR: "ريال سعودي", KWD: "دينار كويتي", QAR: "ريال قطري",
    USD: "دولار أمريكي", EUR: "يورو", GBP: "جنيه إسترليني", EGP: "جنيه مصري"
};

const STATUS_STYLES = {
    "جديد": "bg-amber-100 text-amber-800 border-amber-200",
    "تم التواصل": "bg-blue-100 text-blue-800 border-blue-200",
    "مشترك حالي": "bg-emerald-100 text-emerald-800 border-emerald-200",
    "مؤجل": "bg-slate-200 text-slate-700 border-slate-300"
};

const TEACHER_STATUS_STYLES = {
    "متاح": "bg-emerald-100 text-emerald-800 border-emerald-200",
    "قيد المراجعة": "bg-sky-100 text-sky-800 border-sky-200",
    "مشغول": "bg-amber-100 text-amber-800 border-amber-200"
};

// Global App State
let db = null;
let auth = null;
let currentUser = null;
let isFirebaseReady = false;
let isAdminSession = false;
let teacherAuthMode = "login"; // 'login' | 'signup'
let siteConfig = deepClone(DEFAULT_SITE_CONFIG);
let registrationsData = [];
let teachersData = [];
let currentTeacherDoc = null;
let unsubscribeRegSnapshot = null;
let unsubscribeTeachersSnapshot = null;
let unsubscribeSiteConfig = null;
let studentCounter = 0;
let pendingDelete = { type: null, id: null };

// Utility Helpers
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

function normalizeSiteConfig(raw) {
    const base = deepClone(DEFAULT_SITE_CONFIG);
    if (!raw || typeof raw !== 'object') return base;
    return {
        texts: { ...base.texts, ...(raw.texts || {}) },
        labels: { ...base.labels, ...(raw.labels || {}) },
        badges: Array.isArray(raw.badges) ? raw.badges : base.badges,
        studentCards: Array.isArray(raw.studentCards) && raw.studentCards.length > 0 ? raw.studentCards : base.studentCards,
        teacherCards: Array.isArray(raw.teacherCards) && raw.teacherCards.length > 0 ? raw.teacherCards : base.teacherCards
    };
}

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function formatPhoneForWa(rawPhone) {
    let digits = String(rawPhone || '').replace(/[^0-9]/g, '');
    if (digits.startsWith('01') && digits.length === 11) digits = '20' + digits.substring(1);
    else if (digits.startsWith('00')) digits = digits.substring(2);
    return digits;
}

function getAcademyWaNumber() {
    return formatPhoneForWa(siteConfig.texts.waIntl || "201150717973");
}

function showToast(message, type = "success") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const colors = type === "error" ? "bg-rose-600 text-white" : type === "info" ? "bg-navy-900 text-white" : "bg-emerald-700 text-white";
    const icon = type === "error" ? "fa-circle-exclamation" : type === "info" ? "fa-circle-info" : "fa-circle-check";
    toast.className = `${colors} px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-bold pointer-events-auto animate-fade-in`;
    toast.innerHTML = `<i class="fa-solid ${icon} text-base shrink-0"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 3800);
}

function copyTextToClipboard(text, successMsg) {
    navigator.clipboard?.writeText(text).then(() => showToast(successMsg, "success")).catch(() => {
        const t = document.createElement('textarea');
        t.value = text;
        document.body.appendChild(t);
        t.select();
        document.execCommand('copy');
        document.body.removeChild(t);
        showToast(successMsg, "success");
    });
}

function populateSubjectFilterDropdowns() {
    const optionsHtml = SUBJECTS.map(s => `<option value="${s.label}">${s.label}</option>`).join('');
    document.getElementById('admin-filter-subject').innerHTML = `<option value="الكل">كل المواد</option>${optionsHtml}`;
    document.getElementById('teacher-filter-subject').innerHTML = `<option value="الكل">كل التخصصات</option>${optionsHtml}`;
}

// Firestore References
function getSiteConfigDoc() {
    return doc(db, 'artifacts', APP_DATA_ID, 'public', 'data', 'site_config', 'main');
}
function getRegistrationsCollection() {
    return collection(db, 'artifacts', APP_DATA_ID, 'public', 'data', 'registrations');
}
function getTeachersCollection() {
    return collection(db, 'artifacts', APP_DATA_ID, 'public', 'data', 'teachers');
}
function getTeacherDoc(uid) {
    return doc(db, 'artifacts', APP_DATA_ID, 'public', 'data', 'teachers', uid);
}

// Firebase Initialization & Real-time Site Config Listener
function initFirebase() {
    try {
        const app = initializeApp(FIREBASE_CONFIG);
        db = getFirestore(app);
        auth = getAuth(app);
        auth.languageCode = 'ar';
        isFirebaseReady = true;

        unsubscribeSiteConfig = onSnapshot(getSiteConfigDoc(), (snap) => {
            siteConfig = snap.exists() ? normalizeSiteConfig(snap.data()) : deepClone(DEFAULT_SITE_CONFIG);
            applySiteConfigToDOM();
            if (isAdminSession) renderCmsPanel();
            if (!document.getElementById('teacher-portal-view').classList.contains('hidden')) {
                populateTeacherCustomFieldValues(currentTeacherDoc?.customFields || {});
            }
        }, (err) => {
            console.warn("Site config read error:", err);
            applySiteConfigToDOM();
        });

        onAuthStateChanged(auth, (user) => {
            currentUser = user;
            if (!user) {
                isAdminSession = false;
                currentTeacherDoc = null;
                stopAdminSubscriptions();
                if (!document.getElementById('admin-view').classList.contains('hidden') ||
                    !document.getElementById('teacher-portal-view').classList.contains('hidden')) {
                    showPublicView();
                }
            }
        });
    } catch (error) {
        console.error("Firebase init error:", error);
        showToast("تعذر الاتصال بـ Firebase، تأكد من الاتصال بالإنترنت.", "error");
        applySiteConfigToDOM();
    }
}

// Dynamic Custom Fields & Cards Rendering Helpers
function buildCustomFieldInputHTML(field, formScope) {
    const reqMark = field.required ? '<span class="text-rose-500">*</span>' : '';
    const reqAttr = field.required ? 'required' : '';
    const baseCls = "custom-dynamic-input w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 outline-none text-sm bg-slate-50/50 focus:bg-white";
    const dataAttrs = `data-scope="${formScope}" data-field-id="${escapeHtml(field.id)}" data-field-label="${escapeHtml(field.label)}"`;

    let controlHtml = '';
    if (field.type === 'textarea') {
        controlHtml = `<textarea rows="2" ${dataAttrs} ${reqAttr} placeholder="${escapeHtml(field.placeholder || '')}" class="${baseCls} resize-y"></textarea>`;
    } else if (field.type === 'select') {
        const opts = (field.options || []).map(o => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`).join('');
        controlHtml = `<select ${dataAttrs} ${reqAttr} class="${baseCls}"><option value="">-- اختر --</option>${opts}</select>`;
    } else {
        const inputType = ['number', 'date'].includes(field.type) ? field.type : 'text';
        controlHtml = `<input type="${inputType}" ${dataAttrs} ${reqAttr} placeholder="${escapeHtml(field.placeholder || '')}" class="${baseCls}">`;
    }

    const spanCls = field.type === 'textarea' ? 'md:col-span-2' : '';
    return `
        <div class="${spanCls}">
            <label class="block text-sm font-bold text-slate-700 mb-1.5">${escapeHtml(field.label)} ${reqMark}</label>
            ${controlHtml}
        </div>
    `;
}

function collectCustomFieldsFromScope(formScope) {
    const inputs = document.querySelectorAll(`.custom-dynamic-input[data-scope="${formScope}"]`);
    const result = {};
    for (const inp of inputs) {
        const label = inp.dataset.fieldLabel || inp.dataset.fieldId;
        const val = inp.value.trim();
        if (inp.required && !val) {
            showToast(`يرجى تعبئة الحقل المطلوب: "${label}"`, "error");
            inp.focus();
            return null;
        }
        if (val) result[label] = val;
    }
    return result;
}

function setTextOrHide(elId, value, wrapperId = null) {
    const el = document.getElementById(elId);
    if (!el) return;
    const trimmed = (value || '').trim();
    const targetToHide = wrapperId ? document.getElementById(wrapperId) : el;
    if (!trimmed) {
        if (targetToHide) targetToHide.classList.add('hidden');
    } else {
        if (targetToHide) targetToHide.classList.remove('hidden');
        el.textContent = trimmed;
    }
}

function applySiteConfigToDOM() {
    const t = siteConfig.texts;
    const l = siteConfig.labels;

    // 1. Texts & WhatsApp
    setTextOrHide('site-title', t.title);
    setTextOrHide('site-subtitle', t.subtitle);
    setTextOrHide('site-welcome-title', t.welcomeTitle, 'site-welcome-title-wrap');
    setTextOrHide('site-welcome-subtitle', t.welcomeSubtitle);
    setTextOrHide('site-quote', t.quote, 'site-quote-wrap');
    setTextOrHide('site-hero-desc', t.heroDesc);
    setTextOrHide('submit-btn-text', t.submitText || 'إرسال الطلب');
    setTextOrHide('site-footer-text', t.footerText);

    const waIntl = getAcademyWaNumber();
    const waDisp = (t.waDisplay || '').trim();
    const waGreet = encodeURIComponent(`السلام عليكم ورحمة الله وبركاته، أرغب في الاستفسار عن ${t.title || 'أكاديمية إرادة'}.`);
    const waHref = `https://wa.me/${waIntl}?text=${waGreet}`;
    document.getElementById('site-header-whatsapp-btn').href = waHref;
    document.getElementById('site-whatsapp-display').textContent = waDisp;
    document.getElementById('site-footer-whatsapp-link').href = `https://wa.me/${waIntl}`;
    document.getElementById('site-footer-whatsapp-num').textContent = waDisp;
    document.getElementById('floating-whatsapp-btn').href = waHref;

    // 2. Default Field Labels
    setTextOrHide('label-parent-name', l.parentName);
    setTextOrHide('label-parent-phone', l.parentPhone);
    setTextOrHide('label-referral-source', l.referralSource);
    setTextOrHide('label-referral-details', l.referralDetails);
    setTextOrHide('label-suggested-price', l.suggestedPrice);
    setTextOrHide('label-notes', l.notes);

    // 3. Hero Badges
    const badgesEl = document.getElementById('site-badges-container');
    badgesEl.innerHTML = (siteConfig.badges || []).filter(b => b.trim()).map(b => `
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] sm:text-xs font-semibold text-emerald-50">
            <i class="fa-solid fa-check-circle text-gold-400"></i>
            ${escapeHtml(b)}
        </span>
    `).join('');

    // 4. Student Form Cards (Built-in + Custom Extra Cards)
    const extraStudentContainer = document.getElementById('custom-cards-student-container');
    extraStudentContainer.innerHTML = '';

    (siteConfig.studentCards || []).forEach(card => {
        if (card.builtin) {
            const map = {
                parent_card: { sec: 'section-parent-card', title: 'site-card-parent-title', sub: 'site-card-parent-sub', fields: 'custom-fields-parent_card' },
                students_card: { sec: 'section-students-card', title: 'site-card-students-title', sub: 'site-card-students-sub', fields: 'custom-fields-students_card' },
                details_card: { sec: 'section-details-card', title: 'site-card-details-title', sub: 'site-card-details-sub', fields: 'custom-fields-details_card' }
            }[card.id];
            if (!map) return;
            document.getElementById(map.sec)?.classList.toggle('hidden', card.visible === false);
            setTextOrHide(map.title, card.title);
            setTextOrHide(map.sub, card.subtitle);
            const fContainer = document.getElementById(map.fields);
            if (fContainer) {
                fContainer.innerHTML = (card.fields || []).map(f => buildCustomFieldInputHTML(f, 'student')).join('');
            }
        } else if (card.visible !== false) {
            const sec = document.createElement('section');
            sec.className = "bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden animate-fade-in";
            sec.innerHTML = `
                <div class="bg-slate-50/80 border-b border-slate-100 px-5 sm:px-7 py-4 flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                        <i class="fa-solid fa-rectangle-list"></i>
                    </div>
                    <div>
                        ${card.title ? `<h2 class="text-base sm:text-lg font-bold text-navy-900">${escapeHtml(card.title)}</h2>` : ''}
                        ${card.subtitle ? `<p class="text-xs text-slate-500">${escapeHtml(card.subtitle)}</p>` : ''}
                    </div>
                </div>
                <div class="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${(card.fields || []).map(f => buildCustomFieldInputHTML(f, 'student')).join('') || '<p class="text-xs text-slate-400">لا توجد حقول داخل هذا الكارت بعد.</p>'}
                </div>
            `;
            extraStudentContainer.appendChild(sec);
        }
    });

    // 5. Teacher Portal Cards (Built-in + Custom Extra Cards)
    const extraTeacherContainer = document.getElementById('custom-cards-teacher-container');
    extraTeacherContainer.innerHTML = '';

    (siteConfig.teacherCards || []).forEach(card => {
        if (card.builtin && card.id === 'teacher_main') {
            setTextOrHide('site-card-teacher-main-title', card.title);
            setTextOrHide('site-card-teacher-main-sub', card.subtitle);
            const fContainer = document.getElementById('custom-fields-teacher_main');
            if (fContainer) {
                fContainer.innerHTML = (card.fields || []).map(f => buildCustomFieldInputHTML(f, 'teacher')).join('');
            }
        } else if (card.visible !== false) {
            const sec = document.createElement('section');
            sec.className = "bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden animate-fade-in";
            sec.innerHTML = `
                <div class="bg-slate-50/80 border-b border-slate-100 px-5 sm:px-7 py-4 flex items-center gap-3">
                    <div class="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
                        <i class="fa-solid fa-rectangle-list"></i>
                    </div>
                    <div>
                        ${card.title ? `<h2 class="text-base sm:text-lg font-bold text-navy-900">${escapeHtml(card.title)}</h2>` : ''}
                        ${card.subtitle ? `<p class="text-xs text-slate-500">${escapeHtml(card.subtitle)}</p>` : ''}
                    </div>
                </div>
                <div class="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${(card.fields || []).map(f => buildCustomFieldInputHTML(f, 'teacher')).join('') || '<p class="text-xs text-slate-400">لا توجد حقول داخل هذا الكارت بعد.</p>'}
                </div>
            `;
            extraTeacherContainer.appendChild(sec);
        }
    });
}
// ==========================================
// PART 2 / 3 : TEACHER PORTAL, ADMIN AUTH & STUDENT FORM
// ==========================================

function hideAllViews() {
    document.getElementById('public-view').classList.add('hidden');
    document.getElementById('teacher-portal-view').classList.add('hidden');
    document.getElementById('teacher-portal-view').classList.remove('flex');
    document.getElementById('admin-view').classList.add('hidden');
    document.getElementById('admin-view').classList.remove('flex');
}

function showPublicView() {
    hideAllViews();
    document.getElementById('public-view').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function openTeacherPortal(user) {
    document.getElementById('teacher-auth-modal').classList.add('hidden');
    hideAllViews();
    const portal = document.getElementById('teacher-portal-view');
    portal.classList.remove('hidden');
    portal.classList.add('flex');
    document.getElementById('teacher-portal-email').textContent = user.email || '';
    await loadCurrentTeacherProfile(user);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openAdminDashboard(user) {
    document.getElementById('admin-login-modal').classList.add('hidden');
    hideAllViews();
    isAdminSession = true;
    const view = document.getElementById('admin-view');
    view.classList.remove('hidden');
    view.classList.add('flex');
    document.getElementById('admin-logged-email').textContent = user.email || '';
    subscribeAdminCollections();
    renderCmsPanel();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function stopAdminSubscriptions() {
    if (unsubscribeRegSnapshot) { unsubscribeRegSnapshot(); unsubscribeRegSnapshot = null; }
    if (unsubscribeTeachersSnapshot) { unsubscribeTeachersSnapshot(); unsubscribeTeachersSnapshot = null; }
    registrationsData = [];
    teachersData = [];
}

// ------------------------------------------
// Teacher Auth Modal (Signup / Login)
// ------------------------------------------
const teacherAuthModal = document.getElementById('teacher-auth-modal');

function setTeacherAuthMode(mode) {
    teacherAuthMode = mode;
    const loginTab = document.getElementById('teacher-auth-tab-login');
    const signupTab = document.getElementById('teacher-auth-tab-signup');
    const confirmWrap = document.getElementById('teacher-auth-confirm-wrap');
    const submitBtn = document.getElementById('teacher-auth-submit-btn');
    const forgotBtn = document.getElementById('teacher-forgot-pass-btn');

    document.getElementById('teacher-auth-error').classList.add('hidden');
    document.getElementById('teacher-auth-success').classList.add('hidden');

    if (mode === 'signup') {
        signupTab.className = "py-2 rounded-lg text-xs font-extrabold bg-white text-navy-900 shadow-sm cursor-pointer";
        loginTab.className = "py-2 rounded-lg text-xs font-bold text-slate-500 hover:text-navy-900 cursor-pointer";
        confirmWrap.classList.remove('hidden');
        submitBtn.textContent = "إنشاء حساب مدرس والانتقال للاستمارة";
        forgotBtn.classList.add('hidden');
    } else {
        loginTab.className = "py-2 rounded-lg text-xs font-extrabold bg-white text-navy-900 shadow-sm cursor-pointer";
        signupTab.className = "py-2 rounded-lg text-xs font-bold text-slate-500 hover:text-navy-900 cursor-pointer";
        confirmWrap.classList.add('hidden');
        submitBtn.textContent = "دخول لتعديل طلبي";
        forgotBtn.classList.remove('hidden');
    }
}

document.getElementById('teacher-auth-tab-login').addEventListener('click', () => setTeacherAuthMode('login'));
document.getElementById('teacher-auth-tab-signup').addEventListener('click', () => setTeacherAuthMode('signup'));

document.getElementById('open-teacher-portal-btn').addEventListener('click', () => {
    if (currentUser && !isAdminSession) {
        openTeacherPortal(currentUser);
    } else {
        document.getElementById('teacher-auth-form').reset();
        setTeacherAuthMode('login');
        teacherAuthModal.classList.remove('hidden');
        setTimeout(() => document.getElementById('teacher-auth-email').focus(), 100);
    }
});

document.getElementById('close-teacher-auth-modal').addEventListener('click', () => teacherAuthModal.classList.add('hidden'));
document.getElementById('cancel-teacher-auth-modal').addEventListener('click', () => teacherAuthModal.classList.add('hidden'));
teacherAuthModal.addEventListener('click', (e) => { if (e.target === teacherAuthModal) teacherAuthModal.classList.add('hidden'); });

document.getElementById('toggle-teacher-pass-btn').addEventListener('click', () => {
    const inp = document.getElementById('teacher-auth-password');
    const icon = document.querySelector('#toggle-teacher-pass-btn i');
    inp.type = inp.type === 'password' ? 'text' : 'password';
    icon.className = inp.type === 'password' ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
});

document.getElementById('teacher-auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('teacher-auth-error');
    const okBox = document.getElementById('teacher-auth-success');
    errBox.classList.add('hidden');
    okBox.classList.add('hidden');

    if (!isFirebaseReady) {
        errBox.textContent = "تعذر الاتصال بـ Firebase.";
        errBox.classList.remove('hidden');
        return;
    }

    const email = document.getElementById('teacher-auth-email').value.trim();
    const password = document.getElementById('teacher-auth-password').value;
    const confirmPass = document.getElementById('teacher-auth-confirm-password').value;
    const btn = document.getElementById('teacher-auth-submit-btn');

    if (teacherAuthMode === 'signup') {
        if (password.length < 6) {
            errBox.textContent = "كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل.";
            errBox.classList.remove('hidden');
            return;
        }
        if (password !== confirmPass) {
            errBox.textContent = "كلمتا المرور غير متطابقتين.";
            errBox.classList.remove('hidden');
            return;
        }
    }

    btn.disabled = true;
    const oldText = btn.textContent;
    btn.textContent = "جاري التحقق...";

    try {
        let cred;
        if (teacherAuthMode === 'signup') {
            cred = await createUserWithEmailAndPassword(auth, email, password);
            showToast("تم إنشاء حسابك بنجاح! أكمل بيانات طلب الانضمام الآن.", "success");
        } else {
            cred = await signInWithEmailAndPassword(auth, email, password);
            showToast("أهلاً بك في لوحة الأستاذ!", "success");
        }
        currentUser = cred.user;
        isAdminSession = false;
        await openTeacherPortal(cred.user);
    } catch (err) {
        console.error("Teacher auth error:", err.code);
        let msg = "تأكد من صحة البريد الإلكتروني وكلمة المرور.";
        if (err.code === 'auth/email-already-in-use') {
            msg = "هذا البريد مسجل بالفعل! لا يمكنك التسجيل مرة أخرى؛ تم تحويلك لتسجيل الدخول لتعديل طلبك.";
            setTeacherAuthMode('login');
            document.getElementById('teacher-auth-email').value = email;
        } else if (err.code === 'auth/weak-password') {
            msg = "كلمة المرور ضعيفة، استخدم 6 أحرف على الأقل.";
        } else if (err.code === 'auth/invalid-email') {
            msg = "صيغة البريد الإلكتروني غير صحيحة.";
        }
        errBox.textContent = msg;
        errBox.classList.remove('hidden');
    } finally {
        btn.disabled = false;
        btn.textContent = oldText;
    }
});

document.getElementById('teacher-forgot-pass-btn').addEventListener('click', async () => {
    const errBox = document.getElementById('teacher-auth-error');
    const okBox = document.getElementById('teacher-auth-success');
    errBox.classList.add('hidden');
    okBox.classList.add('hidden');

    const email = document.getElementById('teacher-auth-email').value.trim();
    if (!email) {
        errBox.textContent = "اكتب بريدك الإلكتروني أولاً ثم اضغط نسيت كلمة المرور.";
        errBox.classList.remove('hidden');
        return;
    }
    try {
        await sendPasswordResetEmail(auth, email);
        okBox.textContent = "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.";
        okBox.classList.remove('hidden');
    } catch {
        errBox.textContent = "تعذر إرسال رابط الاستعادة، تأكد من البريد الإلكتروني.";
        errBox.classList.remove('hidden');
    }
});

// ------------------------------------------
// Teacher Portal Logic (Single Submission, Edit-Only Afterwards)
// ------------------------------------------
function initPortalTeacherSubjectCheckboxes() {
    const container = document.getElementById('portal-teacher-subjects-container');
    container.innerHTML = SUBJECTS.map(sub => `
        <label class="cursor-pointer block">
            <input type="checkbox" value="${sub.label}" data-sub-id="${sub.id}" class="portal-teacher-sub-checkbox sr-only">
            <div class="subject-card border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2 transition hover:border-emerald-300 bg-slate-50/40">
                <div class="flex items-center gap-2 min-w-0">
                    <i class="fa-solid ${sub.icon} text-emerald-600 text-sm shrink-0"></i>
                    <span class="text-xs font-bold truncate">${sub.label}</span>
                </div>
                <span class="check-icon w-5 h-5 rounded-md border border-slate-300 flex items-center justify-center text-[10px] text-transparent shrink-0 transition">
                    <i class="fa-solid fa-check"></i>
                </span>
            </div>
        </label>
    `).join('');

    const otherCb = container.querySelector('input[data-sub-id="other"]');
    otherCb.addEventListener('change', () => {
        document.getElementById('portal-teacher-other-subject-wrap').classList.toggle('hidden', !otherCb.checked);
    });
}

function populateTeacherCustomFieldValues(customFieldsMap) {
    document.querySelectorAll('.custom-dynamic-input[data-scope="teacher"]').forEach(inp => {
        const label = inp.dataset.fieldLabel || inp.dataset.fieldId;
        inp.value = customFieldsMap[label] || '';
    });
}

function buildTeacherPortalWaUrl(data) {
    const customLines = Object.entries(data.customFields || {}).map(([k, v]) => `▪️ *${k}:* ${v}`).join('\n');
    const msg =
        `السلام عليكم ورحمة الله وبركاته،
بيانات المدرس في *${siteConfig.texts.title || 'أكاديمية إرادة'}*:

👨‍🏫 *الاسم:* ${data.name}
📧 *البريد:* ${data.email || ''}
📱 *الواتساب:* ${data.phone}
📚 *المواد:* ${(data.subjects || []).join('، ')}
🎓 *المراحل:* ${data.grades}${data.rate ? `\n💰 *أجر الحصة:* ${data.rate}` : ''}${data.notes ? `\n📝 *ملاحظات:* ${data.notes}` : ''}${customLines ? `\n\n${customLines}` : ''}`;
    return `https://wa.me/${getAcademyWaNumber()}?text=${encodeURIComponent(msg)}`;
}

async function loadCurrentTeacherProfile(user) {
    const form = document.getElementById('portal-teacher-form');
    form.reset();
    document.querySelectorAll('.portal-teacher-sub-checkbox').forEach(cb => cb.checked = false);
    document.getElementById('portal-teacher-other-subject-wrap').classList.add('hidden');

    const banner = document.getElementById('teacher-status-banner');
    const submitText = document.getElementById('portal-teacher-submit-text');
    const waBtn = document.getElementById('portal-teacher-whatsapp-btn');

    try {
        const snap = await getDoc(getTeacherDoc(user.uid));
        if (snap.exists()) {
            currentTeacherDoc = { id: snap.id, ...snap.data() };
            banner.classList.remove('hidden');

            const st = currentTeacherDoc.status || 'قيد المراجعة';
            const badge = document.getElementById('teacher-status-badge');
            badge.textContent = st;
            badge.className = `px-3 py-1 rounded-full text-xs font-extrabold border ${TEACHER_STATUS_STYLES[st] || TEACHER_STATUS_STYLES['قيد المراجعة']}`;

            document.getElementById('portal-teacher-name').value = currentTeacherDoc.name || '';
            document.getElementById('portal-teacher-phone').value = currentTeacherDoc.phone || '';
            document.getElementById('portal-teacher-grades').value = currentTeacherDoc.grades || '';
            document.getElementById('portal-teacher-rate').value = currentTeacherDoc.rate || '';
            document.getElementById('portal-teacher-notes').value = currentTeacherDoc.notes || '';

            (currentTeacherDoc.subjects || []).forEach(sub => {
                const match = document.querySelector(`.portal-teacher-sub-checkbox[value="${CSS.escape(sub)}"]`);
                if (match) match.checked = true;
                else {
                    const otherCb = document.querySelector('.portal-teacher-sub-checkbox[data-sub-id="other"]');
                    if (otherCb) {
                        otherCb.checked = true;
                        document.getElementById('portal-teacher-other-subject-wrap').classList.remove('hidden');
                        document.getElementById('portal-teacher-other-subject').value = sub.replace(/^أخرى\s*\(|\)$/g, '');
                    }
                }
            });

            populateTeacherCustomFieldValues(currentTeacherDoc.customFields || {});
            submitText.textContent = "حفظ التعديلات على طلبي الحالي";
            waBtn.href = buildTeacherPortalWaUrl(currentTeacherDoc);
            waBtn.classList.remove('hidden');
        } else {
            currentTeacherDoc = null;
            banner.classList.add('hidden');
            waBtn.classList.add('hidden');
            submitText.textContent = "تقديم طلب الانضمام وحفظ البيانات";
            populateTeacherCustomFieldValues({});
        }
    } catch (err) {
        console.error("Load teacher profile error:", err);
        showToast("تعذر تحميل بياناتك؛ تأكد من تحديث قواعد Firestore Rules.", "error");
    }
}

document.getElementById('portal-teacher-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser || !db) return;

    const name = document.getElementById('portal-teacher-name').value.trim();
    const phone = document.getElementById('portal-teacher-phone').value.trim();
    const grades = document.getElementById('portal-teacher-grades').value.trim();
    const rate = document.getElementById('portal-teacher-rate').value.trim();
    const notes = document.getElementById('portal-teacher-notes').value.trim();
    const otherSub = document.getElementById('portal-teacher-other-subject').value.trim();

    if (!name || !phone) {
        showToast("يرجى إدخال الاسم ورقم الواتساب.", "error");
        return;
    }

    const checkedSubs = Array.from(document.querySelectorAll('.portal-teacher-sub-checkbox:checked'));
    const subjects = checkedSubs.map(cb => cb.dataset.subId === 'other' ? (otherSub ? `أخرى (${otherSub})` : 'أخرى') : cb.value);
    if (subjects.length === 0) {
        showToast("يرجى اختيار مادة واحدة على الأقل.", "error");
        return;
    }
    if (!grades) {
        showToast("يرجى كتابة المراحل أو المناهج.", "error");
        return;
    }

    const customFields = collectCustomFieldsFromScope('teacher');
    if (customFields === null) return;

    const isUpdate = Boolean(currentTeacherDoc);
    const payload = {
        uid: currentUser.uid,
        email: currentUser.email || '',
        name,
        phone,
        subjects,
        grades,
        rate,
        notes,
        customFields,
        status: isUpdate ? (currentTeacherDoc.status || "قيد المراجعة") : "قيد المراجعة",
        source: "لوحة الأستاذ",
        createdAt: isUpdate ? (currentTeacherDoc.createdAt || Date.now()) : Date.now(),
        updatedAt: Date.now()
    };

    const btn = document.getElementById('portal-teacher-submit-btn');
    btn.disabled = true;

    try {
        await setDoc(getTeacherDoc(currentUser.uid), payload, { merge: true });
        currentTeacherDoc = { id: currentUser.uid, ...payload };
        showToast(isUpdate ? "تم حفظ التعديلات على طلبك بنجاح!" : "تم تسجيل طلبك بنجاح! يمكنك تعديله في أي وقت من هنا.", "success");
        await loadCurrentTeacherProfile(currentUser);
        if (!isUpdate) {
            window.open(buildTeacherPortalWaUrl(payload), '_blank', 'noopener,noreferrer');
        }
    } catch (err) {
        console.error("Save teacher portal error:", err);
        showToast("حدث خطأ أثناء حفظ البيانات؛ تأكد من تحديث Firestore Rules.", "error");
    } finally {
        btn.disabled = false;
    }
});

document.getElementById('teacher-portal-home-btn').addEventListener('click', showPublicView);
document.getElementById('teacher-portal-reset-pass-btn').addEventListener('click', async () => {
    if (!auth || !currentUser?.email) return;
    try {
        await sendPasswordResetEmail(auth, currentUser.email);
        showToast(`تم إرسال رابط تغيير كلمة المرور إلى ${currentUser.email}`, "success");
    } catch {
        showToast("تعذر إرسال رابط تغيير كلمة المرور حالياً.", "error");
    }
});
document.getElementById('teacher-portal-logout-btn').addEventListener('click', async () => {
    if (auth) await signOut(auth);
    currentUser = null;
    currentTeacherDoc = null;
    showToast("تم تسجيل الخروج بنجاح.", "info");
    showPublicView();
});

// ------------------------------------------
// Admin Login Modal & Guard
// ------------------------------------------
const adminLoginModal = document.getElementById('admin-login-modal');

document.getElementById('open-admin-portal-btn').addEventListener('click', () => {
    if (currentUser && isAdminSession) {
        openAdminDashboard(currentUser);
    } else {
        document.getElementById('admin-login-form').reset();
        document.getElementById('login-error-msg').classList.add('hidden');
        document.getElementById('reset-success-msg').classList.add('hidden');
        adminLoginModal.classList.remove('hidden');
        setTimeout(() => document.getElementById('admin-email').focus(), 100);
    }
});

document.getElementById('close-login-modal').addEventListener('click', () => adminLoginModal.classList.add('hidden'));
document.getElementById('cancel-login-modal').addEventListener('click', () => adminLoginModal.classList.add('hidden'));
adminLoginModal.addEventListener('click', (e) => { if (e.target === adminLoginModal) adminLoginModal.classList.add('hidden'); });

document.getElementById('toggle-password-btn').addEventListener('click', () => {
    const inp = document.getElementById('admin-password');
    const icon = document.querySelector('#toggle-password-btn i');
    inp.type = inp.type === 'password' ? 'text' : 'password';
    icon.className = inp.type === 'password' ? 'fa-regular fa-eye' : 'fa-regular fa-eye-slash';
});

document.getElementById('admin-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('login-error-msg');
    const okBox = document.getElementById('reset-success-msg');
    errBox.classList.add('hidden');
    okBox.classList.add('hidden');

    const email = document.getElementById('admin-email').value.trim();
    const password = document.getElementById('admin-password').value;
    const btn = document.getElementById('login-submit-btn');
    btn.disabled = true;
    btn.textContent = "جاري التحقق من صلاحية الأدمن...";

    try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        // Verify this user actually has Admin Firestore read permissions
        await getDocs(query(getRegistrationsCollection(), limit(1)));
        currentUser = cred.user;
        showToast("مرحباً بك في لوحة الأدمن!", "success");
        openAdminDashboard(cred.user);
    } catch (err) {
        console.error("Admin login error:", err.code);
        let msg = "بيانات الدخول غير صحيحة.";
        if (err.code === 'permission-denied') {
            msg = "هذا الحساب ليس لديه صلاحية الأدمن! إذا كنت مدرساً ادخل من «لوحة الأستاذ».";
            await signOut(auth);
        } else if (err.code === 'auth/too-many-requests') {
            msg = "تم حظر المحاولات مؤقتاً لكثرة المحاولات الخاطئة.";
        }
        errBox.textContent = msg;
        errBox.classList.remove('hidden');
    } finally {
        btn.disabled = false;
        btn.textContent = "دخول لوحة الأدمن";
    }
});

document.getElementById('forgot-password-btn').addEventListener('click', async () => {
    const errBox = document.getElementById('login-error-msg');
    const okBox = document.getElementById('reset-success-msg');
    errBox.classList.add('hidden');
    okBox.classList.add('hidden');

    const email = document.getElementById('admin-email').value.trim();
    if (!email) {
        errBox.textContent = "اكتب البريد الإلكتروني للأدمن أولاً.";
        errBox.classList.remove('hidden');
        return;
    }
    try {
        await sendPasswordResetEmail(auth, email);
        okBox.textContent = "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني بنجاح.";
        okBox.classList.remove('hidden');
    } catch {
        errBox.textContent = "تعذر إرسال رابط التغيير، تأكد من صحة البريد.";
        errBox.classList.remove('hidden');
    }
});

document.getElementById('admin-reset-pass-btn').addEventListener('click', async () => {
    if (!auth || !currentUser?.email) return;
    try {
        await sendPasswordResetEmail(auth, currentUser.email);
        showToast(`تم إرسال رابط تغيير كلمة المرور إلى ${currentUser.email}`, "success");
    } catch {
        showToast("تعذر إرسال رابط تغيير كلمة المرور.", "error");
    }
});

document.getElementById('back-to-form-btn').addEventListener('click', showPublicView);
document.getElementById('logout-btn').addEventListener('click', async () => {
    stopAdminSubscriptions();
    isAdminSession = false;
    if (auth) await signOut(auth);
    currentUser = null;
    showToast("تم تسجيل الخروج بنجاح.", "info");
    showPublicView();
});

// ------------------------------------------
// Public Student Registration Form
// ------------------------------------------
function buildGradeOptionsHtml() {
    return GRADE_GROUPS.map(g => `<optgroup label="${g.label}">${g.grades.map(gr => `<option value="${gr}">${gr}</option>`).join('')}</optgroup>`).join('');
}

function addStudentCard(isFirst = false) {
    studentCounter++;
    const idx = studentCounter;
    const container = document.getElementById('students-container');
    const card = document.createElement('div');
    card.className = "student-card bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden animate-fade-in";

    const subjectCards = SUBJECTS.map(sub => `
        <label class="cursor-pointer block">
            <input type="checkbox" name="subjects-${idx}" value="${sub.label}" data-sub-id="${sub.id}" class="subject-checkbox sr-only">
            <div class="subject-card border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2 transition hover:border-emerald-300 bg-slate-50/40">
                <div class="flex items-center gap-2 min-w-0">
                    <i class="fa-solid ${sub.icon} text-emerald-600 text-sm shrink-0"></i>
                    <span class="text-xs sm:text-sm font-bold truncate">${sub.label}</span>
                </div>
                <span class="check-icon w-5 h-5 rounded-md border border-slate-300 flex items-center justify-center text-[10px] text-transparent shrink-0 transition">
                    <i class="fa-solid fa-check"></i>
                </span>
            </div>
        </label>
    `).join('');

    card.innerHTML = `
        <div class="bg-slate-50/80 border-b border-slate-100 px-5 sm:px-7 py-3.5 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
                <span class="w-7 h-7 rounded-lg bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center student-number-badge">1</span>
                <h3 class="text-sm sm:text-base font-bold text-navy-900 student-title">بيانات الطالب</h3>
            </div>
            ${!isFirst ? `<button type="button" class="remove-student-btn text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer"><i class="fa-solid fa-trash-can"></i><span>حذف الطالب</span></button>` : ''}
        </div>
        <div class="p-5 sm:p-7 space-y-5">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-1.5">اسم الطالب <span class="text-rose-500">*</span></label>
                    <input type="text" class="student-name w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-emerald-600 outline-none text-sm bg-slate-50/50 focus:bg-white" required placeholder="مثال: يوسف أحمد">
                </div>
                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-1.5">الصف الدراسي <span class="text-rose-500">*</span></label>
                    <select class="student-grade w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-emerald-600 outline-none text-sm bg-slate-50/50 focus:bg-white">${buildGradeOptionsHtml()}</select>
                    <div class="other-grade-wrapper hidden mt-2.5">
                        <input type="text" class="other-grade-input w-full px-4 py-2.5 rounded-xl border border-emerald-300 text-sm" placeholder="اكتب الصف الدراسي...">
                    </div>
                </div>
            </div>
            <div>
                <label class="block text-sm font-bold text-slate-700 mb-2">المواد المطلوبة <span class="text-rose-500">*</span></label>
                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">${subjectCards}</div>
                <div class="other-subject-wrapper hidden mt-3">
                    <input type="text" class="other-subject-input w-full px-4 py-2.5 rounded-xl border border-emerald-300 text-sm" placeholder="اكتب اسم المادة الأخرى...">
                </div>
            </div>
        </div>
    `;

    const gradeSelect = card.querySelector('.student-grade');
    gradeSelect.addEventListener('change', () => card.querySelector('.other-grade-wrapper').classList.toggle('hidden', gradeSelect.value !== 'أخرى'));
    const otherCb = card.querySelector('input[data-sub-id="other"]');
    otherCb.addEventListener('change', () => card.querySelector('.other-subject-wrapper').classList.toggle('hidden', !otherCb.checked));
    card.querySelector('.remove-student-btn')?.addEventListener('click', () => { card.remove(); renumberStudentCards(); });

    container.appendChild(card);
    renumberStudentCards();
}

function renumberStudentCards() {
    const cards = document.querySelectorAll('#students-container .student-card');
    cards.forEach((c, i) => {
        c.querySelector('.student-number-badge').textContent = i + 1;
        c.querySelector('.student-title').textContent = cards.length > 1 ? `بيانات الطالب رقم ${i + 1}` : 'بيانات الطالب';
    });
}

document.getElementById('country-code').addEventListener('change', (e) => {
    const customInput = document.getElementById('custom-country-code');
    customInput.classList.toggle('hidden', e.target.value !== 'custom');
    if (e.target.value === 'custom') customInput.focus();
});

document.getElementById('add-student-btn').addEventListener('click', () => addStudentCard(false));

function buildWhatsAppOrderUrl(record) {
    const priceStr = record.suggestedPrice ? `${record.suggestedPrice} ${CURRENCY_LABELS[record.currency] || record.currency}` : "غير محدد";
    const studentsText = record.students.map((s, i) => `${i + 1}- *${s.name}* (${s.grade})\n   المواد: ${s.subjects.join('، ')}`).join('\n');
    const sourceStr = `${record.referralSource}${record.referralDetails ? ` (${record.referralDetails})` : ''}`;
    const customLines = Object.entries(record.customFields || {}).map(([k, v]) => `▪️ *${k}:* ${v}`).join('\n');

    const waMessage =
        `السلام عليكم ورحمة الله وبركاته،
تم تسجيل طلب جديد في *${siteConfig.texts.title || 'أكاديمية إرادة'}*:

👤 *ولي الأمر:* ${record.parentName}
📱 *رقم التواصل:* ${record.phone}
📣 *مصدر المعرفة:* ${sourceStr}
💰 *المبلغ المقترح للحصة:* ${priceStr}

📚 *بيانات الطلاب (${record.students.length}):*
${studentsText}${record.notes ? `\n\n📝 *ملاحظات:* ${record.notes}` : ''}${customLines ? `\n\n${customLines}` : ''}`;

    return `https://wa.me/${getAcademyWaNumber()}?text=${encodeURIComponent(waMessage)}`;
}

document.getElementById('registration-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const parentName = document.getElementById('parent-name').value.trim();
    const ccSel = document.getElementById('country-code').value;
    const countryCode = ccSel === 'custom' ? (document.getElementById('custom-country-code').value.trim() || '+') : ccSel;
    const rawPhone = document.getElementById('parent-phone').value.trim().replace(/\s+/g, '');

    if (!parentName) { showToast("يرجى إدخال اسم ولي الأمر.", "error"); return; }
    if (!rawPhone || rawPhone.length < 6) { showToast("يرجى إدخال رقم واتساب صحيح.", "error"); return; }

    const students = [];
    const cards = document.querySelectorAll('#students-container .student-card');
    for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const name = card.querySelector('.student-name').value.trim();
        const rawGrade = card.querySelector('.student-grade').value;
        const otherGrade = card.querySelector('.other-grade-input').value.trim();
        const grade = rawGrade === 'أخرى' ? (otherGrade ? `أخرى (${otherGrade})` : 'أخرى') : rawGrade;
        const otherSub = card.querySelector('.other-subject-input').value.trim();
        const subjects = Array.from(card.querySelectorAll('.subject-checkbox:checked')).map(cb =>
            cb.dataset.subId === 'other' ? (otherSub ? `أخرى (${otherSub})` : 'أخرى') : cb.value
        );
        if (!name) { showToast(`يرجى إدخال اسم الطالب رقم ${i + 1}.`, "error"); return; }
        if (subjects.length === 0) { showToast(`يرجى اختيار مادة واحدة على الأقل للطالب "${name}".`, "error"); return; }
        students.push({ name, grade, subjects });
    }

    const customFields = collectCustomFieldsFromScope('student');
    if (customFields === null) return;

    const record = {
        parentName,
        phone: `${countryCode}${rawPhone.replace(/^0+/, '')}`,
        referralSource: document.getElementById('referral-source').value,
        referralDetails: document.getElementById('referral-details').value.trim(),
        students,
        suggestedPrice: document.getElementById('suggested-price').value.trim() ? Number(document.getElementById('suggested-price').value.trim()) : null,
        currency: document.getElementById('currency').value,
        notes: document.getElementById('notes').value.trim(),
        customFields,
        status: "جديد",
        assignedTeacherId: "",
        createdAt: Date.now()
    };

    const waUrl = buildWhatsAppOrderUrl(record);
    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    try {
        if (db) await addDoc(getRegistrationsCollection(), record);
        showConfirmationScreen(record, waUrl);
        showToast("تم حفظ الطلب بنجاح!", "success");
    } catch (err) {
        console.error("Save reg error:", err);
        showToast("تم تجهيز رسالة واتساب، لكن تعذر الحفظ السحابي.", "error");
        showConfirmationScreen(record, waUrl);
    } finally {
        submitBtn.disabled = false;
    }
});

function showConfirmationScreen(record, waUrl) {
    document.getElementById('registration-form').classList.add('hidden');
    document.getElementById('confirmation-screen').classList.remove('hidden');
    const customHtml = Object.entries(record.customFields || {}).map(([k, v]) => `
        <div class="flex justify-between border-b border-slate-200 pb-1.5">
            <span class="text-slate-500">${escapeHtml(k)}:</span>
            <span class="font-bold text-navy-900">${escapeHtml(v)}</span>
        </div>
    `).join('');
    document.getElementById('confirmation-summary').innerHTML = `
        <div class="flex justify-between border-b border-slate-200 pb-2"><span class="text-slate-500">ولي الأمر:</span><span class="font-bold">${escapeHtml(record.parentName)}</span></div>
        <div class="flex justify-between border-b border-slate-200 pb-2"><span class="text-slate-500">رقم التواصل:</span><span class="font-bold" dir="ltr">${escapeHtml(record.phone)}</span></div>
        ${customHtml}
        <div class="space-y-2 pt-1">
            ${record.students.map((st, i) => `<div class="bg-white border border-slate-200 rounded-xl p-2.5"><div class="font-bold">${i + 1}. ${escapeHtml(st.name)} (${escapeHtml(st.grade)})</div><div class="text-xs text-emerald-700 mt-1">${st.subjects.map(escapeHtml).join('، ')}</div></div>`).join('')}
        </div>
    `;
    document.getElementById('confirm-whatsapp-btn').href = waUrl;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('new-registration-btn').addEventListener('click', () => {
    document.getElementById('registration-form').reset();
    document.getElementById('custom-country-code').classList.add('hidden');
    document.getElementById('students-container').innerHTML = '';
    studentCounter = 0;
    addStudentCard(true);
    document.getElementById('confirmation-screen').classList.add('hidden');
    document.getElementById('registration-form').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
});
// ==========================================
// PART 3 / 3 : ADMIN DASHBOARD, CMS BUILDER & EXCEL EXPORTS
// ==========================================

function subscribeAdminCollections() {
    if (!db || !currentUser || !isAdminSession) return;

    if (unsubscribeRegSnapshot) unsubscribeRegSnapshot();
    unsubscribeRegSnapshot = onSnapshot(getRegistrationsCollection(), (snap) => {
        registrationsData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        registrationsData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        renderDashboard();
    }, (err) => console.error("Reg snapshot error:", err));

    if (unsubscribeTeachersSnapshot) unsubscribeTeachersSnapshot();
    unsubscribeTeachersSnapshot = onSnapshot(getTeachersCollection(), (snap) => {
        teachersData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        teachersData.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        renderTeachers();
        renderDashboard();
    }, (err) => console.error("Teachers snapshot error:", err));
}

// Admin Tabs Navigation
const adminTabs = {
    requests: { btn: document.getElementById('tab-requests-btn'), panel: document.getElementById('admin-tab-requests') },
    teachers: { btn: document.getElementById('tab-teachers-btn'), panel: document.getElementById('admin-tab-teachers') },
    cms: { btn: document.getElementById('tab-cms-btn'), panel: document.getElementById('admin-tab-cms') }
};

function setActiveAdminTab(activeKey) {
    Object.entries(adminTabs).forEach(([key, { btn, panel }]) => {
        const isActive = key === activeKey;
        panel.classList.toggle('hidden', !isActive);
        btn.className = isActive
            ? "admin-tab-btn px-4 py-3 text-xs sm:text-sm font-bold border-b-2 border-emerald-400 text-emerald-400 flex items-center gap-2 transition cursor-pointer"
            : "admin-tab-btn px-4 py-3 text-xs sm:text-sm font-bold border-b-2 border-transparent text-slate-300 hover:text-white flex items-center gap-2 transition cursor-pointer";
    });
    if (activeKey === 'teachers') renderTeachers();
    if (activeKey === 'cms') renderCmsPanel();
}

adminTabs.requests.btn.addEventListener('click', () => setActiveAdminTab('requests'));
adminTabs.teachers.btn.addEventListener('click', () => setActiveAdminTab('teachers'));
adminTabs.cms.btn.addEventListener('click', () => setActiveAdminTab('cms'));

document.getElementById('copy-link-btn').addEventListener('click', () => {
    copyTextToClipboard(window.location.origin + window.location.pathname, "تم نسخ رابط الموقع بنجاح!");
});

// ------------------------------------------
// Admin Tab 1: Students Database
// ------------------------------------------
document.getElementById('admin-search').addEventListener('input', renderDashboard);
document.getElementById('admin-filter-subject').addEventListener('change', renderDashboard);
document.getElementById('admin-filter-status').addEventListener('change', renderDashboard);

function renderDashboard() {
    let totalStudents = 0, newRequests = 0;
    const subjectCounts = {};
    registrationsData.forEach(reg => {
        if (reg.status === "جديد") newRequests++;
        (reg.students || []).forEach(st => {
            totalStudents++;
            (st.subjects || []).forEach(sub => {
                const k = sub.startsWith('أخرى') ? 'أخرى' : sub;
                subjectCounts[k] = (subjectCounts[k] || 0) + 1;
            });
        });
    });

    let topSubject = "-", maxC = 0;
    Object.entries(subjectCounts).forEach(([s, c]) => { if (c > maxC) { maxC = c; topSubject = s; } });

    document.getElementById('kpi-total-requests').textContent = registrationsData.length;
    document.getElementById('kpi-total-students').textContent = totalStudents;
    document.getElementById('kpi-new-requests').textContent = newRequests;
    document.getElementById('kpi-top-subject').textContent = topSubject;
    document.getElementById('tab-requests-count').textContent = registrationsData.length;
    document.getElementById('tab-teachers-count').textContent = teachersData.length;

    const q = document.getElementById('admin-search').value.trim().toLowerCase();
    const subF = document.getElementById('admin-filter-subject').value;
    const stF = document.getElementById('admin-filter-status').value;

    const filtered = registrationsData.filter(reg => {
        if (stF !== "الكل" && reg.status !== stF) return false;
        if (subF !== "الكل" && !(reg.students || []).some(st => (st.subjects || []).some(s => s.includes(subF)))) return false;
        if (q) {
            const match = (reg.parentName || '').toLowerCase().includes(q) || (reg.phone || '').toLowerCase().includes(q) ||
                (reg.students || []).some(st => (st.name || '').toLowerCase().includes(q) || (st.grade || '').toLowerCase().includes(q));
            if (!match) return false;
        }
        return true;
    });

    const list = document.getElementById('registrations-list');
    if (filtered.length === 0) {
        list.innerHTML = `<div class="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400 font-bold">لا توجد طلبات مطابقة للبحث</div>`;
        return;
    }

    list.innerHTML = filtered.map(reg => {
        const dateStr = reg.createdAt ? new Date(reg.createdAt).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }) : '';
        const priceDisplay = reg.suggestedPrice ? `${reg.suggestedPrice} ${CURRENCY_LABELS[reg.currency] || reg.currency}` : 'غير محدد';
        const statusClass = STATUS_STYLES[reg.status] || STATUS_STYLES["جديد"];
        const assignedTeacher = teachersData.find(t => t.id === reg.assignedTeacherId);
        const teacherOptions = [`<option value="">-- بدون مدرس --</option>`, ...teachersData.map(t => `<option value="${t.id}" ${reg.assignedTeacherId === t.id ? 'selected' : ''}>${escapeHtml(t.name)}</option>`)].join('');

        let forwardBtn = '';
        if (assignedTeacher) {
            const stSum = (reg.students || []).map((s, i) => `${i + 1}- ${s.name} (${s.grade}) - ${(s.subjects || []).join('، ')}`).join('\n');
            const msg = `السلام عليكم يا ${assignedTeacher.name}، طالب جديد:\nولي الأمر: ${reg.parentName}\n${stSum}`;
            forwardBtn = `<a href="https://wa.me/${formatPhoneForWa(assignedTeacher.phone)}?text=${encodeURIComponent(msg)}" target="_blank" class="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">إرسال للمدرس</a>`;
        }

        const customFieldsHtml = Object.entries(reg.customFields || {}).map(([k, v]) => `
            <span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 text-xs"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>
        `).join('');

        return `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
                <div class="flex flex-wrap justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                        <div class="flex items-center gap-2">
                            <h3 class="text-base font-extrabold text-navy-900">${escapeHtml(reg.parentName)}</h3>
                            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full border ${statusClass}">${escapeHtml(reg.status || 'جديد')}</span>
                        </div>
                        <div class="flex flex-wrap gap-3 text-xs text-slate-500 mt-1">
                            <span dir="ltr" class="font-semibold text-slate-700">${escapeHtml(reg.phone)}</span>
                            <span>${escapeHtml(reg.referralSource || '')}${reg.referralDetails ? ` (${escapeHtml(reg.referralDetails)})` : ''}</span>
                            <span>${dateStr}</span>
                        </div>
                    </div>
                    <div class="bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 text-center">
                        <span class="block text-[10px] text-amber-700">المقترح</span>
                        <span class="text-xs font-extrabold text-amber-900">${escapeHtml(priceDisplay)}</span>
                    </div>
                </div>
                <div class="space-y-2">
                    ${(reg.students || []).map(st => `
                        <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap justify-between gap-2">
                            <div><strong class="text-sm">${escapeHtml(st.name)}</strong> <span class="text-xs text-slate-500 mr-1">(${escapeHtml(st.grade)})</span></div>
                            <div class="flex flex-wrap gap-1">${(st.subjects || []).map(s => `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">${escapeHtml(s)}</span>`).join('')}</div>
                        </div>
                    `).join('')}
                </div>
                ${customFieldsHtml ? `<div class="flex flex-wrap gap-2">${customFieldsHtml}</div>` : ''}
                ${reg.notes ? `<div class="bg-blue-50/60 border border-blue-100 rounded-xl px-3 py-2 text-xs"><strong>ملاحظات:</strong> ${escapeHtml(reg.notes)}</div>` : ''}
                <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div class="flex flex-wrap items-center gap-2">
                        <select data-id="${reg.id}" class="status-select px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold">
                            ${['جديد', 'تم التواصل', 'مشترك حالي', 'مؤجل'].map(o => `<option value="${o}" ${reg.status === o ? 'selected' : ''}>${o}</option>`).join('')}
                        </select>
                        ${teachersData.length > 0 ? `<select data-id="${reg.id}" class="assign-teacher-select px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold">${teacherOptions}</select>` : ''}
                        ${forwardBtn}
                    </div>
                    <div class="flex items-center gap-2">
                        <a href="https://wa.me/${formatPhoneForWa(reg.phone)}" target="_blank" class="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">واتساب</a>
                        <button type="button" data-id="${reg.id}" data-name="${escapeHtml(reg.parentName)}" class="delete-reg-btn px-3 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer">حذف</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    list.querySelectorAll('.status-select').forEach(sel => sel.addEventListener('change', async (e) => {
        await updateDoc(doc(db, 'artifacts', APP_DATA_ID, 'public', 'data', 'registrations', e.target.dataset.id), { status: e.target.value });
        showToast("تم تحديث الحالة", "success");
    }));
    list.querySelectorAll('.assign-teacher-select').forEach(sel => sel.addEventListener('change', async (e) => {
        await updateDoc(doc(db, 'artifacts', APP_DATA_ID, 'public', 'data', 'registrations', e.target.dataset.id), { assignedTeacherId: e.target.value });
        showToast("تم تحديث تعيين المدرس", "success");
    }));
    list.querySelectorAll('.delete-reg-btn').forEach(btn => btn.addEventListener('click', () => {
        pendingDelete = { type: 'registration', id: btn.dataset.id };
        document.getElementById('delete-modal-text').textContent = `حذف طلب "${btn.dataset.name}" نهائياً؟`;
        document.getElementById('delete-modal').classList.remove('hidden');
    }));
}

// ------------------------------------------
// Admin Tab 2: Teachers Database (CRUD)
// ------------------------------------------
const teacherModal = document.getElementById('teacher-modal');

function initAdminTeacherSubjectCheckboxes() {
    const c = document.getElementById('teacher-subjects-container');
    c.innerHTML = SUBJECTS.map(sub => `
        <label class="cursor-pointer block">
            <input type="checkbox" value="${sub.label}" data-sub-id="${sub.id}" class="teacher-sub-checkbox sr-only">
            <div class="subject-card border border-slate-200 rounded-xl p-2 flex items-center justify-between gap-1 text-xs font-bold bg-slate-50/40">
                <span class="truncate">${sub.label}</span>
                <span class="check-icon w-4 h-4 rounded border border-slate-300 flex items-center justify-center text-[9px] text-transparent"><i class="fa-solid fa-check"></i></span>
            </div>
        </label>
    `).join('');
    c.querySelector('input[data-sub-id="other"]').addEventListener('change', (e) => {
        document.getElementById('teacher-other-subject-wrap').classList.toggle('hidden', !e.target.checked);
    });
}

function openTeacherModal(teacher = null) {
    document.getElementById('teacher-form').reset();
    document.querySelectorAll('.teacher-sub-checkbox').forEach(cb => cb.checked = false);
    document.getElementById('teacher-other-subject-wrap').classList.add('hidden');
    if (teacher) {
        document.getElementById('teacher-modal-title').textContent = "تعديل بيانات المدرس";
        document.getElementById('teacher-edit-id').value = teacher.id;
        document.getElementById('teacher-name').value = teacher.name || '';
        document.getElementById('teacher-phone').value = teacher.phone || '';
        document.getElementById('teacher-grades').value = teacher.grades || '';
        document.getElementById('teacher-rate').value = teacher.rate || '';
        document.getElementById('teacher-status').value = teacher.status || 'متاح';
        document.getElementById('teacher-notes').value = teacher.notes || '';
        (teacher.subjects || []).forEach(sub => {
            const m = document.querySelector(`.teacher-sub-checkbox[value="${CSS.escape(sub)}"]`);
            if (m) m.checked = true;
            else {
                const o = document.querySelector('.teacher-sub-checkbox[data-sub-id="other"]');
                if (o) {
                    o.checked = true;
                    document.getElementById('teacher-other-subject-wrap').classList.remove('hidden');
                    document.getElementById('teacher-other-subject').value = sub.replace(/^أخرى\s*\(|\)$/g, '');
                }
            }
        });
    } else {
        document.getElementById('teacher-modal-title').textContent = "إضافة مدرس يدوياً";
        document.getElementById('teacher-edit-id').value = '';
    }
    teacherModal.classList.remove('hidden');
}

document.getElementById('open-add-teacher-btn').addEventListener('click', () => openTeacherModal(null));
document.getElementById('close-teacher-modal').addEventListener('click', () => teacherModal.classList.add('hidden'));
document.getElementById('cancel-teacher-modal').addEventListener('click', () => teacherModal.classList.add('hidden'));

document.getElementById('teacher-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const editId = document.getElementById('teacher-edit-id').value.trim();
    const name = document.getElementById('teacher-name').value.trim();
    const phone = document.getElementById('teacher-phone').value.trim();
    const otherSub = document.getElementById('teacher-other-subject').value.trim();
    const subjects = Array.from(document.querySelectorAll('.teacher-sub-checkbox:checked')).map(cb =>
        cb.dataset.subId === 'other' ? (otherSub ? `أخرى (${otherSub})` : 'أخرى') : cb.value
    );
    if (!name || !phone || subjects.length === 0) { showToast("أكمل الاسم والهاتف والمواد.", "error"); return; }

    const payload = {
        name, phone, subjects,
        grades: document.getElementById('teacher-grades').value.trim() || "جميع المراحل",
        rate: document.getElementById('teacher-rate').value.trim(),
        status: document.getElementById('teacher-status').value,
        notes: document.getElementById('teacher-notes').value.trim(),
        updatedAt: Date.now()
    };

    try {
        if (editId) {
            await updateDoc(getTeacherDoc(editId), payload);
            showToast("تم تحديث بيانات المدرس", "success");
        } else {
            payload.source = "إضافة الأدمن";
            payload.createdAt = Date.now();
            await addDoc(getTeachersCollection(), payload);
            showToast("تمت إضافة المدرس بنجاح", "success");
        }
        teacherModal.classList.add('hidden');
    } catch (err) {
        console.error(err);
        showToast("خطأ أثناء حفظ المدرس", "error");
    }
});

document.getElementById('teacher-search').addEventListener('input', renderTeachers);
document.getElementById('teacher-filter-subject').addEventListener('change', renderTeachers);
document.getElementById('teacher-filter-status').addEventListener('change', renderTeachers);

function renderTeachers() {
    document.getElementById('tab-teachers-count').textContent = teachersData.length;
    const q = document.getElementById('teacher-search').value.trim().toLowerCase();
    const subF = document.getElementById('teacher-filter-subject').value;
    const stF = document.getElementById('teacher-filter-status').value;

    const filtered = teachersData.filter(t => {
        if (stF !== "الكل" && t.status !== stF) return false;
        if (subF !== "الكل" && !(t.subjects || []).some(s => s.includes(subF))) return false;
        if (q && !((t.name || '').toLowerCase().includes(q) || (t.phone || '').toLowerCase().includes(q) || (t.email || '').toLowerCase().includes(q) || (t.notes || '').toLowerCase().includes(q))) return false;
        return true;
    });

    const container = document.getElementById('teachers-list');
    if (filtered.length === 0) {
        container.innerHTML = `<div class="md:col-span-3 bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-400 font-bold">لا يوجد مدرسون مطابقون</div>`;
        return;
    }

    container.innerHTML = filtered.map(t => {
        const st = t.status || 'متاح';
        const badgeCls = TEACHER_STATUS_STYLES[st] || TEACHER_STATUS_STYLES['متاح'];
        const customHtml = Object.entries(t.customFields || {}).map(([k, v]) => `<div><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</div>`).join('');
        return `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between gap-4">
                <div class="space-y-3">
                    <div class="flex justify-between items-start gap-2">
                        <div>
                            <h3 class="font-extrabold text-navy-900">${escapeHtml(t.name)}</h3>
                            <p dir="ltr" class="text-xs text-slate-500 text-right">${escapeHtml(t.phone)}</p>
                            ${t.email ? `<p dir="ltr" class="text-[11px] text-sky-600 text-right">${escapeHtml(t.email)}</p>` : ''}
                        </div>
                        <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badgeCls}">${escapeHtml(st)}</span>
                    </div>
                    <div class="flex flex-wrap gap-1">${(t.subjects || []).map(s => `<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-bold">${escapeHtml(s)}</span>`).join('')}</div>
                    <div class="text-xs text-slate-600 space-y-1 bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <div><strong>المراحل:</strong> ${escapeHtml(t.grades || '')}</div>
                        ${t.rate ? `<div><strong>الأجر:</strong> ${escapeHtml(t.rate)}</div>` : ''}
                        ${t.notes ? `<div><strong>ملاحظات:</strong> ${escapeHtml(t.notes)}</div>` : ''}
                        ${customHtml}
                    </div>
                </div>
                <div class="space-y-2 pt-3 border-t border-slate-100">
                    <select data-id="${t.id}" class="teacher-status-select w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold">
                        ${['قيد المراجعة', 'متاح', 'مشغول'].map(o => `<option value="${o}" ${st === o ? 'selected' : ''}>${o}</option>`).join('')}
                    </select>
                    <div class="flex gap-2">
                        <a href="https://wa.me/${formatPhoneForWa(t.phone)}" target="_blank" class="flex-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold text-center">واتساب</a>
                        <button type="button" data-id="${t.id}" class="edit-teacher-btn px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer">تعديل</button>
                        <button type="button" data-id="${t.id}" data-name="${escapeHtml(t.name)}" class="delete-teacher-btn px-3 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.querySelectorAll('.teacher-status-select').forEach(sel => sel.addEventListener('change', async (e) => {
        await updateDoc(getTeacherDoc(e.target.dataset.id), { status: e.target.value, updatedAt: Date.now() });
        showToast("تم تحديث حالة المدرس", "success");
    }));
    container.querySelectorAll('.edit-teacher-btn').forEach(btn => btn.addEventListener('click', () => {
        const t = teachersData.find(x => x.id === btn.dataset.id);
        if (t) openTeacherModal(t);
    }));
    container.querySelectorAll('.delete-teacher-btn').forEach(btn => btn.addEventListener('click', () => {
        pendingDelete = { type: 'teacher', id: btn.dataset.id };
        document.getElementById('delete-modal-text').textContent = `حذف المدرس "${btn.dataset.name}" نهائياً؟`;
        document.getElementById('delete-modal').classList.remove('hidden');
    }));
}

// ------------------------------------------
// Admin Tab 3: Dynamic CMS & Card/Field Builder
// ------------------------------------------
function renderCmsPanel() {
    const t = siteConfig.texts;
    const l = siteConfig.labels;
    document.getElementById('cms-title').value = t.title || '';
    document.getElementById('cms-subtitle').value = t.subtitle || '';
    document.getElementById('cms-wa-display').value = t.waDisplay || '';
    document.getElementById('cms-wa-intl').value = t.waIntl || '';
    document.getElementById('cms-welcome-title').value = t.welcomeTitle || '';
    document.getElementById('cms-welcome-subtitle').value = t.welcomeSubtitle || '';
    document.getElementById('cms-quote').value = t.quote || '';
    document.getElementById('cms-hero-desc').value = t.heroDesc || '';
    document.getElementById('cms-submit-text').value = t.submitText || '';
    document.getElementById('cms-footer-text').value = t.footerText || '';

    document.getElementById('cms-label-parent-name').value = l.parentName || '';
    document.getElementById('cms-label-parent-phone').value = l.parentPhone || '';
    document.getElementById('cms-label-referral-source').value = l.referralSource || '';
    document.getElementById('cms-label-referral-details').value = l.referralDetails || '';
    document.getElementById('cms-label-suggested-price').value = l.suggestedPrice || '';
    document.getElementById('cms-label-notes').value = l.notes || '';

    renderCmsBadges();
    renderCmsCardsList('student');
    renderCmsCardsList('teacher');
}

function renderCmsBadges() {
    const c = document.getElementById('cms-badges-list');
    c.innerHTML = (siteConfig.badges || []).map((b, i) => `
        <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">
            ${escapeHtml(b)}
            <button type="button" data-idx="${i}" class="cms-del-badge text-rose-500 hover:text-rose-700 cursor-pointer"><i class="fa-solid fa-xmark"></i></button>
        </span>
    `).join('');
    c.querySelectorAll('.cms-del-badge').forEach(btn => btn.addEventListener('click', () => {
        siteConfig.badges.splice(Number(btn.dataset.idx), 1);
        renderCmsBadges();
    }));
}

document.getElementById('cms-add-badge-btn').addEventListener('click', () => {
    const inp = document.getElementById('cms-new-badge-input');
    const v = inp.value.trim();
    if (!v) return;
    siteConfig.badges.push(v);
    inp.value = '';
    renderCmsBadges();
});

function renderCmsCardsList(formScope) {
    const listKey = formScope === 'student' ? 'studentCards' : 'teacherCards';
    const container = document.getElementById(formScope === 'student' ? 'cms-student-cards-list' : 'cms-teacher-cards-list');
    const cards = siteConfig[listKey] || [];

    container.innerHTML = cards.map((card, cIdx) => `
        <div class="border border-slate-200 rounded-2xl p-4 bg-slate-50/70 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="text-xs font-extrabold px-2.5 py-1 rounded-lg ${card.builtin ? 'bg-slate-200 text-slate-700' : 'bg-indigo-100 text-indigo-800'}">
                    ${card.builtin ? 'كارت أساسي' : 'كارت إضافي'}
                </span>
                <div class="flex items-center gap-2">
                    <label class="flex items-center gap-1.5 text-xs font-bold text-slate-600 cursor-pointer">
                        <input type="checkbox" data-scope="${formScope}" data-cidx="${cIdx}" class="cms-card-visible accent-emerald-600" ${card.visible !== false ? 'checked' : ''}>
                        <span>ظاهر</span>
                    </label>
                    <button type="button" data-scope="${formScope}" data-card-id="${card.id}" class="cms-add-field-btn px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                        + إضافة Text Box
                    </button>
                    ${!card.builtin ? `<button type="button" data-scope="${formScope}" data-cidx="${cIdx}" class="cms-del-card-btn px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer">حذف الكارت</button>` : ''}
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" data-scope="${formScope}" data-cidx="${cIdx}" data-prop="title" value="${escapeHtml(card.title || '')}" placeholder="عنوان الكارت"
                       class="cms-card-prop-input px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold">
                <input type="text" data-scope="${formScope}" data-cidx="${cIdx}" data-prop="subtitle" value="${escapeHtml(card.subtitle || '')}" placeholder="وصف مختصر للكارت"
                       class="cms-card-prop-input px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs">
            </div>

            <div class="space-y-2">
                ${(card.fields || []).length === 0
        ? `<p class="text-[11px] text-slate-400">لا توجد حقول إضافية داخل هذا الكارت. اضغط "+ إضافة Text Box" لإضافة حقل.</p>`
        : (card.fields || []).map((f, fIdx) => `
                        <div class="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
                            <div>
                                <strong class="text-navy-900">${escapeHtml(f.label)}</strong>
                                <span class="text-slate-400 mx-1">(${escapeHtml(f.type)})</span>
                                ${f.required ? '<span class="text-rose-600 font-bold">إجباري</span>' : ''}
                            </div>
                            <div class="flex gap-1.5">
                                <button type="button" data-scope="${formScope}" data-card-id="${card.id}" data-fid="${f.id}" class="cms-edit-field-btn px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-bold cursor-pointer">تعديل</button>
                                <button type="button" data-scope="${formScope}" data-cidx="${cIdx}" data-fidx="${fIdx}" class="cms-del-field-btn px-2.5 py-1 rounded bg-rose-50 text-rose-600 font-bold cursor-pointer">حذف</button>
                            </div>
                        </div>
                    `).join('')}
            </div>
        </div>
    `).join('');

    container.querySelectorAll('.cms-card-prop-input').forEach(inp => inp.addEventListener('input', (e) => {
        siteConfig[listKey][Number(e.target.dataset.cidx)][e.target.dataset.prop] = e.target.value;
    }));
    container.querySelectorAll('.cms-card-visible').forEach(cb => cb.addEventListener('change', (e) => {
        siteConfig[listKey][Number(e.target.dataset.cidx)].visible = e.target.checked;
    }));
    container.querySelectorAll('.cms-del-card-btn').forEach(btn => btn.addEventListener('click', () => {
        siteConfig[listKey].splice(Number(btn.dataset.cidx), 1);
        renderCmsCardsList(formScope);
    }));
    container.querySelectorAll('.cms-add-field-btn').forEach(btn => btn.addEventListener('click', () => {
        openCmsFieldModal(formScope, btn.dataset.cardId, null);
    }));
    container.querySelectorAll('.cms-edit-field-btn').forEach(btn => btn.addEventListener('click', () => {
        openCmsFieldModal(formScope, btn.dataset.cardId, btn.dataset.fid);
    }));
    container.querySelectorAll('.cms-del-field-btn').forEach(btn => btn.addEventListener('click', () => {
        siteConfig[listKey][Number(btn.dataset.cidx)].fields.splice(Number(btn.dataset.fidx), 1);
        renderCmsCardsList(formScope);
    }));
}

document.getElementById('cms-add-student-card-btn').addEventListener('click', () => {
    siteConfig.studentCards.push({ id: 'card_' + Date.now(), builtin: false, visible: true, title: 'كارت جديد', subtitle: 'وصف الكارت', fields: [] });
    renderCmsCardsList('student');
});
document.getElementById('cms-add-teacher-card-btn').addEventListener('click', () => {
    siteConfig.teacherCards.push({ id: 'tcard_' + Date.now(), builtin: false, visible: true, title: 'قسم إضافي للمدرس', subtitle: 'معلومات إضافية', fields: [] });
    renderCmsCardsList('teacher');
});

// CMS Field Modal
const cmsFieldModal = document.getElementById('cms-field-modal');
document.getElementById('cms-field-type').addEventListener('change', (e) => {
    document.getElementById('cms-field-options-wrap').classList.toggle('hidden', e.target.value !== 'select');
});

function openCmsFieldModal(formScope, cardId, fieldId) {
    document.getElementById('cms-field-form').reset();
    document.getElementById('cms-field-target-form').value = formScope;
    document.getElementById('cms-field-card-id').value = cardId;
    document.getElementById('cms-field-edit-id').value = fieldId || '';
    document.getElementById('cms-field-options-wrap').classList.add('hidden');

    if (fieldId) {
        const listKey = formScope === 'student' ? 'studentCards' : 'teacherCards';
        const card = siteConfig[listKey].find(c => c.id === cardId);
        const field = card?.fields.find(f => f.id === fieldId);
        if (field) {
            document.getElementById('cms-field-modal-title').textContent = "تعديل الحقل (Text Box)";
            document.getElementById('cms-field-label').value = field.label || '';
            document.getElementById('cms-field-placeholder').value = field.placeholder || '';
            document.getElementById('cms-field-type').value = field.type || 'text';
            document.getElementById('cms-field-required').checked = Boolean(field.required);
            if (field.type === 'select') {
                document.getElementById('cms-field-options-wrap').classList.remove('hidden');
                document.getElementById('cms-field-options').value = (field.options || []).join(', ');
            }
        }
    } else {
        document.getElementById('cms-field-modal-title').textContent = "إضافة حقل (Text Box) جديد";
    }
    cmsFieldModal.classList.remove('hidden');
}

document.getElementById('close-cms-field-modal').addEventListener('click', () => cmsFieldModal.classList.add('hidden'));
document.getElementById('cancel-cms-field-modal').addEventListener('click', () => cmsFieldModal.classList.add('hidden'));

document.getElementById('cms-field-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const formScope = document.getElementById('cms-field-target-form').value;
    const cardId = document.getElementById('cms-field-card-id').value;
    const editId = document.getElementById('cms-field-edit-id').value;
    const listKey = formScope === 'student' ? 'studentCards' : 'teacherCards';
    const card = siteConfig[listKey].find(c => c.id === cardId);
    if (!card) return;

    const type = document.getElementById('cms-field-type').value;
    const fieldObj = {
        id: editId || ('fld_' + Date.now()),
        label: document.getElementById('cms-field-label').value.trim(),
        placeholder: document.getElementById('cms-field-placeholder').value.trim(),
        type,
        required: document.getElementById('cms-field-required').checked,
        options: type === 'select' ? document.getElementById('cms-field-options').value.split(',').map(s => s.trim()).filter(Boolean) : []
    };

    if (!fieldObj.label) { showToast("يرجى كتابة اسم الحقل.", "error"); return; }

    card.fields = card.fields || [];
    if (editId) {
        const idx = card.fields.findIndex(f => f.id === editId);
        if (idx !== -1) card.fields[idx] = fieldObj;
    } else {
        card.fields.push(fieldObj);
    }

    cmsFieldModal.classList.add('hidden');
    renderCmsCardsList(formScope);
    showToast("تم تجهيز الحقل — اضغط «حفظ ونشر كل التعديلات» لتفعيله على الموقع.", "info");
});

document.getElementById('cms-save-all-btn').addEventListener('click', async () => {
    siteConfig.texts = {
        title: document.getElementById('cms-title').value.trim(),
        subtitle: document.getElementById('cms-subtitle').value.trim(),
        waDisplay: document.getElementById('cms-wa-display').value.trim(),
        waIntl: document.getElementById('cms-wa-intl').value.trim(),
        welcomeTitle: document.getElementById('cms-welcome-title').value.trim(),
        welcomeSubtitle: document.getElementById('cms-welcome-subtitle').value.trim(),
        quote: document.getElementById('cms-quote').value.trim(),
        heroDesc: document.getElementById('cms-hero-desc').value.trim(),
        submitText: document.getElementById('cms-submit-text').value.trim(),
        footerText: document.getElementById('cms-footer-text').value.trim()
    };
    siteConfig.labels = {
        parentName: document.getElementById('cms-label-parent-name').value.trim(),
        parentPhone: document.getElementById('cms-label-parent-phone').value.trim(),
        referralSource: document.getElementById('cms-label-referral-source').value.trim(),
        referralDetails: document.getElementById('cms-label-referral-details').value.trim(),
        suggestedPrice: document.getElementById('cms-label-suggested-price').value.trim(),
        notes: document.getElementById('cms-label-notes').value.trim()
    };

    try {
        await setDoc(getSiteConfigDoc(), { ...siteConfig, updatedAt: Date.now() });
        applySiteConfigToDOM();
        showToast("تم حفظ ونشر كل تعديلات الموقع والكروت والحقول بنجاح!", "success");
    } catch (err) {
        console.error("CMS save error:", err);
        showToast("تعذر الحفظ؛ تأكد من تحديث قواعد site_config في Firestore Rules.", "error");
    }
});

document.getElementById('cms-reset-defaults-btn').addEventListener('click', async () => {
    siteConfig = deepClone(DEFAULT_SITE_CONFIG);
    try {
        await setDoc(getSiteConfigDoc(), { ...siteConfig, updatedAt: Date.now() });
        renderCmsPanel();
        applySiteConfigToDOM();
        showToast("تمت استعادة الإعدادات الافتراضية للموقع.", "info");
    } catch {
        showToast("تعذر استعادة الإعدادات.", "error");
    }
});

// ------------------------------------------
// Shared Delete Confirmation Modal
// ------------------------------------------
document.getElementById('cancel-delete-btn').addEventListener('click', () => {
    pendingDelete = { type: null, id: null };
    document.getElementById('delete-modal').classList.add('hidden');
});

document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
    const { type, id } = pendingDelete;
    document.getElementById('delete-modal').classList.add('hidden');
    if (!id || !db) return;
    try {
        if (type === 'registration') await deleteDoc(doc(db, 'artifacts', APP_DATA_ID, 'public', 'data', 'registrations', id));
        else if (type === 'teacher') await deleteDoc(getTeacherDoc(id));
        showToast("تم الحذف بنجاح", "info");
    } catch {
        showToast("خطأ أثناء الحذف", "error");
    } finally {
        pendingDelete = { type: null, id: null };
    }
});

// ------------------------------------------
// Excel Exports (Includes Dynamic Custom Fields)
// ------------------------------------------
function downloadExcelSheet(sheetName, filePrefix, headers, rows) {
    const dateTag = new Date().toISOString().slice(0, 10);
    if (typeof window.XLSX !== 'undefined') {
        const ws = window.XLSX.utils.aoa_to_sheet([headers, ...rows]);
        ws['!cols'] = headers.map(() => ({ wch: 22 }));
        const wb = window.XLSX.utils.book_new();
        wb.Workbook = { Views: [{ RTL: true }] };
        window.XLSX.utils.book_append_sheet(wb, ws, sheetName);
        window.XLSX.writeFile(wb, `${filePrefix}_${dateTag}.xlsx`);
        return;
    }
    const csv = "\uFEFF" + [headers, ...rows].map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `${filePrefix}_${dateTag}.csv`;
    a.click();
}

function exportStudentsExcel() {
    if (registrationsData.length === 0) { showToast("لا توجد بيانات طلبة للتصدير.", "info"); return; }
    const customKeys = [...new Set(registrationsData.flatMap(r => Object.keys(r.customFields || {})))];
    const headers = ["التاريخ", "الحالة", "اسم الطالب", "الصف", "المواد", "ولي الأمر", "الهاتف", "السعر", "العملة", "المدرس", "المصدر", "ملاحظات", ...customKeys];
    const rows = [];
    registrationsData.forEach(reg => {
        const dt = reg.createdAt ? new Date(reg.createdAt).toLocaleString('ar-EG') : '';
        const teacher = teachersData.find(t => t.id === reg.assignedTeacherId);
        (reg.students || [{}]).forEach(st => {
            rows.push([
                dt, reg.status || 'جديد', st.name || '', st.grade || '', (st.subjects || []).join(' - '),
                reg.parentName || '', reg.phone || '', reg.suggestedPrice ?? '', CURRENCY_LABELS[reg.currency] || reg.currency || '',
                teacher ? teacher.name : 'غير معين', reg.referralSource || '', (reg.notes || '').replace(/\n/g, ' '),
                ...customKeys.map(k => (reg.customFields || {})[k] || '')
            ]);
        });
    });
    downloadExcelSheet("بيانات الطلبة", "شيت_الطلبة_أكاديمية_إرادة", headers, rows);
    showToast("تم تحميل شيت إكسل الطلبة!", "success");
}

function exportTeachersExcel() {
    if (teachersData.length === 0) { showToast("لا توجد بيانات مدرسين للتصدير.", "info"); return; }
    const customKeys = [...new Set(teachersData.flatMap(t => Object.keys(t.customFields || {})))];
    const headers = ["اسم المدرس", "الإيميل", "الواتساب", "المواد", "المراحل", "الأجر", "الحالة", "ملاحظات", ...customKeys];
    const rows = teachersData.map(t => [
        t.name || '', t.email || '', t.phone || '', (t.subjects || []).join(' - '),
        t.grades || '', t.rate || '', t.status || '', (t.notes || '').replace(/\n/g, ' '),
        ...customKeys.map(k => (t.customFields || {})[k] || '')
    ]);
    downloadExcelSheet("فريق المدرسين", "شيت_المدرسين_أكاديمية_إرادة", headers, rows);
    showToast("تم تحميل شيت إكسل المدرسين!", "success");
}

document.getElementById('export-students-excel-btn').addEventListener('click', exportStudentsExcel);
document.getElementById('export-teachers-excel-btn').addEventListener('click', exportTeachersExcel);
document.getElementById('tab-export-teachers-btn').addEventListener('click', exportTeachersExcel);

// ------------------------------------------
// App Startup
// ------------------------------------------
document.getElementById('current-year').textContent = new Date().getFullYear();
populateSubjectFilterDropdowns();
addStudentCard(true);
initPortalTeacherSubjectCheckboxes();
initAdminTeacherSubjectCheckboxes();
applySiteConfigToDOM();
initFirebase();