/* Daily Tracker — vanilla JS, no build step.
   Progress is stored per calendar day, so a new day starts blank while history and
   streaks are kept. Everything is stored in this browser's localStorage:
   no account, no server, and no network needed. */
(() => {
  'use strict';

  /* ================= Config ================= */
  const DEFAULT_LANG = 'ar';
  const HIJRI_OFFSET_DAYS = 0; // set to -1 or +1 to match your local moon sighting
  const NUMBER_LOCALE = { ar: 'ar-EG', en: 'en' }; // use 'ar-EG-u-nu-latn' for 0-9 digits in Arabic
  const STORE_KEY = 'dailytracker.v1';
  const THEME_KEY = 'dailytracker.theme';
  const LANG_KEY = 'dailytracker.lang';
  const TARGET_PRESETS = [1, 3, 33, 100, 1000];
  const RING_LEN = 213.63; // 2πr for r=34

  /* ================= Translations ================= */
  // Plural units use Intl.PluralRules categories; {n} is replaced by the formatted number.
  const I18N = {
    en: {
      title: 'Daily Tracker — Awrad, Habits & To-Dos', brand: 'Daily Tracker',
      'aria.theme': 'Toggle light/dark theme', 'aria.lang': 'Switch language', 'aria.close': 'Close',
      'aria.filter': 'Filter by category', 'aria.done': 'Mark as done', 'aria.undone': 'Mark as not done',
      'aria.completeall': 'Complete all', 'aria.dec': 'Decrease', 'aria.inc': 'Add 1', 'aria.inc10': 'Add 10',
      'aria.edit': 'Edit {t}', 'aria.del': 'Delete {t}',
      'nav.today': 'Today', 'nav.items': 'Items', 'nav.missed': 'Missed', 'nav.profile': 'Profile', add: 'Add item',
      greet: 'Send blessings upon the Prophet', 'greet.name': 'Send blessings upon the Prophet, {name}',
      'sub.none': 'Nothing scheduled today.', 'sub.all': 'All done for today — well done!', 'sub.progress': '{done} of {sched} done',
      all: 'All', done: 'Done', today: 'Today',
      'empty.title': 'Nothing here yet', 'empty.text': 'Add your first wird, habit or task.', 'empty.samples': 'Load examples',
      'free.title': 'Free day', 'free.text': 'No items are scheduled for today.',
      'items.title': 'All items', 'items.sub': '{n} · tap the pencil to edit',
      'items.empty.title': 'No items yet', 'items.empty.text': 'Create anything you want to track.',
      'r.daily': 'Daily', 'r.weekly': 'Weekly', 'r.once': 'One-time', 'r.every': 'Every day', 'target.n': 'target {n}',
      'dlg.new': 'New item', 'dlg.edit': 'Edit item',
      'f.title': 'Title', 'f.title.ph': 'e.g. Morning adhkar, Finish chapter 3', 'f.note': 'Note', 'f.optional': '(optional)',
      'f.category': 'Category', 'f.category.ph': 'Awrad, Study/Dev, Personal, or your own',
      'f.repeats': 'Repeats', 'f.days': 'On these days', 'f.target': 'Target count', 'f.perday': '(per day)',
      delete: 'Delete', cancel: 'Cancel', save: 'Save',
      'err.title': 'Please enter a title', 'err.days': 'Pick at least one weekday',
      'toast.added': 'Item added', 'toast.updated': 'Item updated', 'toast.deleted': 'Item deleted',
      'confirm.delete': 'Delete "{t}"?', 'confirm.history': 'Its past activity stays in your history.',
      'p.welcome': 'Welcome', 'p.edit': 'Edit profile',
      'p.lead': 'Set up your personal space. Everything stays on this device.',
      'p.name': 'Your name', 'p.name.ph': 'e.g. Ahmed', 'p.motto': 'Intention or motto', 'p.motto.ph': 'A line to keep you going',
      'p.skip': 'Skip for now', 'p.start': 'Get started', 'p.editbtn': 'Edit', 'p.since': 'Tracking since {date}',
      'ov.title': 'Overview', 'rng.7': '7d', 'rng.30': '30d', 'rng.0': 'All',
      'rngfull.7': 'last 7 days', 'rngfull.30': 'last 30 days', 'rngfull.0': 'all time',
      's.rate': 'Completion rate · {range}', 's.done': 'Items accomplished', 's.reps': 'Repetitions counted',
      's.cur': 'Current streak (days)', 's.best': 'Best streak', 's.perfect': 'Perfect days',
      'week.title': 'Last 7 days', 'week.avg': 'Daily average completion · {delta}',
      'delta.none': 'Not enough data to compare with last week', 'delta.same': 'Same as the previous 7 days',
      'delta.up': '▲ {n} pts vs the previous 7 days', 'delta.down': '▼ {n} pts vs the previous 7 days',
      'bar.some': '{date}: {done} of {sched} items done · {reps}', 'bar.none': '{date}: nothing scheduled · {reps}',
      'cat.title': 'By category · {range}', 'cat.none': 'No data for this range yet.',
      'hm.title': 'Consistency · 12 weeks', 'hm.aria': 'Heatmap of daily completion over the last 12 weeks',
      'hm.none': 'None', 'hm.some': 'Some', 'hm.most': 'Most', 'hm.all': 'All done', 'hm.na': 'none',
      'log.title': 'Activity log', 'log.empty': 'No activity yet. Complete something today and it will show up here.',
      'log.done': 'On {date}, you completed {items} and counted {reps}.',
      'log.partial': 'On {date}, you made progress on {items} ({reps}) without finishing any.',
      'log.sum': '{d}/{t} done', 'log.more': 'Show older days',
      'data.title': 'Backup',
      'data.note': 'Stored only in this browser. Export a backup now and then.',
      'data.export': 'Export', 'data.import': 'Import', 'data.erase': 'Erase everything',
      'confirm.erase': 'Erase all items, history and your profile from this browser?',
      'confirm.import': 'Replace all current data with this backup?',
      'toast.imported': 'Backup imported', 'err.import': 'That file is not a valid backup',
      'err.storage': 'Could not save — storage is full or blocked',
      'toast.newday': 'New day — your recurring items are fresh',
      'missed.title': 'Missed Wird History', 'missed.sub': '{n} · newest first',
      'missed.empty.title': 'No missed wirds', 'missed.empty.text': 'When you mark a wird as not completed, it appears here with your reason.',
      'status.missed': 'Not completed', 'btn.missed': 'Not completed',
      'm.title': "Why didn't you complete this wird?", 'm.title.edit': 'Edit the reason',
      'm.reason': 'Reason', 'm.ph': "e.g. I was busy today and couldn't complete my daily wird.",
      'm.required': 'Please write a reason first', 'm.submit': 'Submit',
      'm.donewarn': "This will clear today's completion of this wird.",
      'm.edit': 'Edit reason', 'm.undo': 'Undo', 'confirm.undomiss': 'Remove this record and its reason?',
      'toast.missed': 'Recorded as not completed', 'toast.missed.upd': 'Reason updated', 'toast.missed.undo': 'Record removed',
      'u.miss': { one: '{n} record', other: '{n} records' },
      wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      'u.item': { one: '{n} item', other: '{n} items' },
      'u.rep': { one: '{n} repetition', other: '{n} repetitions' },
      'u.day': { one: '{n} day', other: '{n} days' },
      samples: [
        { title: 'Morning adhkar', category: 'Awrad', recur: 'daily', target: 1 },
        { title: 'Istighfar', category: 'Awrad', recur: 'daily', target: 100 },
        { title: 'Study session', category: 'Study/Dev', recur: 'daily', target: 3, note: 'Focus blocks' },
      ],
    },
    ar: {
      title: 'المتابع اليومي — الأوراد والعادات والمهام', brand: 'المتابع اليومي',
      'aria.theme': 'تبديل الوضع الفاتح/الداكن', 'aria.lang': 'تغيير اللغة', 'aria.close': 'إغلاق',
      'aria.filter': 'تصفية حسب التصنيف', 'aria.done': 'تحديد كمنجَز', 'aria.undone': 'إلغاء الإنجاز',
      'aria.completeall': 'إكمال الكل', 'aria.dec': 'إنقاص', 'aria.inc': 'زيادة واحد', 'aria.inc10': 'زيادة عشرة',
      'aria.edit': 'تعديل {t}', 'aria.del': 'حذف {t}',
      'nav.today': 'اليوم', 'nav.items': 'المهام', 'nav.missed': 'الفائتة', 'nav.profile': 'حسابي', add: 'إضافة مهمة',
      greet: 'صلِّ على النبي', 'greet.name': 'صلِّ على النبي يا {name}',
      'sub.none': 'لا توجد مهام مجدولة اليوم.', 'sub.all': 'أتممت مهام اليوم كلها — بارك الله فيك!', 'sub.progress': 'أنجزت {done} من {sched}',
      all: 'الكل', done: 'تم', today: 'اليوم',
      'empty.title': 'لا شيء هنا بعد', 'empty.text': 'أضف أول ورد أو عادة أو مهمة.', 'empty.samples': 'أمثلة جاهزة',
      'free.title': 'يوم فارغ', 'free.text': 'لا توجد مهام مجدولة لهذا اليوم.',
      'items.title': 'كل المهام', 'items.sub': '{n} · اضغط على القلم للتعديل',
      'items.empty.title': 'لا توجد مهام بعد', 'items.empty.text': 'أنشئ أي شيء تريد متابعته.',
      'r.daily': 'يوميًا', 'r.weekly': 'أسبوعيًا', 'r.once': 'مرة واحدة', 'r.every': 'كل يوم', 'target.n': 'الهدف {n}',
      'dlg.new': 'مهمة جديدة', 'dlg.edit': 'تعديل المهمة',
      'f.title': 'العنوان', 'f.title.ph': 'مثال: أذكار الصباح، إنهاء الفصل الثالث', 'f.note': 'ملاحظة', 'f.optional': '(اختياري)',
      'f.category': 'التصنيف', 'f.category.ph': 'الأوراد، الدراسة، شخصي، أو تصنيفك الخاص',
      'f.repeats': 'التكرار', 'f.days': 'في هذه الأيام', 'f.target': 'العدد المستهدف', 'f.perday': '(في اليوم)',
      delete: 'حذف', cancel: 'إلغاء', save: 'حفظ',
      'err.title': 'من فضلك أدخل عنوانًا', 'err.days': 'اختر يومًا واحدًا على الأقل',
      'toast.added': 'تمت إضافة المهمة', 'toast.updated': 'تم تحديث المهمة', 'toast.deleted': 'تم حذف المهمة',
      'confirm.delete': 'حذف «{t}»؟', 'confirm.history': 'سيبقى سجل نشاطه السابق في تاريخك.',
      'p.welcome': 'مرحبًا', 'p.edit': 'تعديل الملف الشخصي',
      'p.lead': 'جهّز مساحتك الشخصية. كل شيء يبقى على هذا الجهاز.',
      'p.name': 'اسمك', 'p.name.ph': 'مثال: أحمد', 'p.motto': 'نيّتك أو شعارك', 'p.motto.ph': 'جملة تعينك على الاستمرار',
      'p.skip': 'لاحقًا', 'p.start': 'ابدأ', 'p.editbtn': 'تعديل', 'p.since': 'بدأت المتابعة في {date}',
      'ov.title': 'نظرة عامة', 'rng.7': '٧ أيام', 'rng.30': '٣٠ يومًا', 'rng.0': 'الكل',
      'rngfull.7': 'آخر ٧ أيام', 'rngfull.30': 'آخر ٣٠ يومًا', 'rngfull.0': 'كل الوقت',
      's.rate': 'نسبة الإنجاز · {range}', 's.done': 'مهام منجزة', 's.reps': 'تكرارات محسوبة',
      's.cur': 'السلسلة الحالية (بالأيام)', 's.best': 'أفضل سلسلة', 's.perfect': 'أيام مكتملة',
      'week.title': 'آخر ٧ أيام', 'week.avg': 'متوسط الإنجاز اليومي · {delta}',
      'delta.none': 'لا توجد بيانات كافية للمقارنة بالأسبوع الماضي', 'delta.same': 'مثل الأيام السبعة السابقة',
      'delta.up': '▲ {n} نقطة مئوية عن الأيام السبعة السابقة', 'delta.down': '▼ {n} نقطة مئوية عن الأيام السبعة السابقة',
      'bar.some': '{date}: أنجزت {done} من {sched} · {reps}', 'bar.none': '{date}: لا مهام مجدولة · {reps}',
      'cat.title': 'حسب التصنيف · {range}', 'cat.none': 'لا توجد بيانات لهذه الفترة بعد.',
      'hm.title': 'الانتظام · ١٢ أسبوعًا', 'hm.aria': 'خريطة حرارية للإنجاز اليومي في آخر ١٢ أسبوعًا',
      'hm.none': 'لا شيء', 'hm.some': 'قليل', 'hm.most': 'معظمها', 'hm.all': 'مكتمل', 'hm.na': 'لا شيء',
      'log.title': 'سجل النشاط', 'log.empty': 'لا يوجد نشاط بعد. أنجز شيئًا اليوم وسيظهر هنا.',
      'log.done': 'في {date}، أنجزت {items} وعددت {reps}.',
      'log.partial': 'في {date}، أحرزت تقدمًا في {items} ({reps}) دون إتمام أي منها.',
      'log.sum': 'أنجزت {d} من {t}', 'log.more': 'عرض الأيام الأقدم',
      'data.title': 'نسخة احتياطية',
      'data.note': 'محفوظة في هذا المتصفح فقط. صدّر نسخة احتياطية من وقت لآخر.',
      'data.export': 'تصدير', 'data.import': 'استيراد', 'data.erase': 'مسح كل شيء',
      'confirm.erase': 'مسح كل المهام والسجل وملفك الشخصي من هذا المتصفح؟',
      'confirm.import': 'استبدال كل البيانات الحالية بهذه النسخة الاحتياطية؟',
      'toast.imported': 'تم استيراد النسخة الاحتياطية', 'err.import': 'هذا الملف ليس نسخة احتياطية صالحة',
      'err.storage': 'تعذّر الحفظ — مساحة التخزين ممتلئة أو محظورة',
      'toast.newday': 'يوم جديد — بدأت مهامك المتكررة من جديد',
      'missed.title': 'سجل الأوراد الفائتة', 'missed.sub': '{n} · الأحدث أولًا',
      'missed.empty.title': 'لا توجد أوراد فائتة', 'missed.empty.text': 'عندما تسجّل وردًا على أنه لم يتم إنجازه سيظهر هنا مع السبب الذي كتبته.',
      'status.missed': 'لم يتم الإنجاز', 'btn.missed': 'لم يتم الإنجاز',
      'm.title': 'لماذا لم تُنجز هذا الورد؟', 'm.title.edit': 'تعديل السبب',
      'm.reason': 'السبب', 'm.ph': 'مثال: كنت مشغولًا اليوم ولم أتمكن من إنجاز وردي اليومي.',
      'm.required': 'من فضلك اكتب السبب أولًا', 'm.submit': 'إرسال',
      'm.donewarn': 'سيتم إلغاء إنجاز هذا الورد لليوم.',
      'm.edit': 'تعديل السبب', 'm.undo': 'تراجع', 'confirm.undomiss': 'إلغاء هذا التسجيل وحذف السبب؟',
      'toast.missed': 'تم تسجيله كغير منجز', 'toast.missed.upd': 'تم تحديث السبب', 'toast.missed.undo': 'تم إلغاء التسجيل',
      'u.miss': { zero: '{n} سجل', one: 'سجل واحد', two: 'سجلان', few: '{n} سجلات', many: '{n} سجلًا', other: '{n} سجل' },
      wd: ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
      'u.item': { zero: '{n} مهمة', one: 'مهمة واحدة', two: 'مهمتان', few: '{n} مهام', many: '{n} مهمة', other: '{n} مهمة' },
      'u.rep': { zero: '{n} تكرار', one: 'تكرار واحد', two: 'تكراران', few: '{n} تكرارات', many: '{n} تكرارًا', other: '{n} تكرار' },
      'u.day': { zero: '{n} يوم', one: 'يوم واحد', two: 'يومان', few: '{n} أيام', many: '{n} يومًا', other: '{n} يوم' },
      samples: [
        { title: 'أذكار الصباح', category: 'الأوراد', recur: 'daily', target: 1 },
        { title: 'الاستغفار', category: 'الأوراد', recur: 'daily', target: 100 },
        { title: 'جلسة مذاكرة', category: 'دراسة', recur: 'daily', target: 3, note: 'فترات تركيز' },
      ],
    },
  };

  /* ================= Small helpers ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36);
  const icon = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  /* ================= Language & formatting ================= */
  let lang = DEFAULT_LANG;
  try { const l = localStorage.getItem(LANG_KEY); if (l === 'ar' || l === 'en') lang = l; } catch (e) { /* ignore */ }
  let nf, pf, plural;

  // Translate a key; {placeholders} are replaced from vars. Arrays/objects are returned as-is.
  const t = (k, vars) => {
    const s = I18N[lang][k] ?? I18N.en[k] ?? k;
    return typeof s === 'string' && vars ? s.replace(/\{(\w+)\}/g, (_, n) => vars[n] ?? '') : s;
  };
  const fmt = (n) => nf.format(n);
  const pct = (x) => (x == null ? '–' : pf.format(Math.round(x * 100) / 100));
  // "3 items" with correct Arabic dual/plural forms
  const cnt = (unit, n) => {
    const forms = t('u.' + unit);
    return (forms[plural.select(n)] || forms.other).replace('{n}', fmt(n));
  };
  const sep = () => (lang === 'ar' ? '، ' : ', ');

  /* ================= Dates (local device time) ================= */
  const pad = (n) => String(n).padStart(2, '0');
  const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const todayKey = () => toKey(new Date());
  const shiftKey = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d); };
  const dayRange = (a, b) => { const out = []; for (let k = a; k <= b; k = shiftKey(k, 1)) out.push(k); return out; };
  const dateFmt = (k, o) => fromKey(k).toLocaleDateString(NUMBER_LOCALE[lang], o);
  const longDate = (k) => dateFmt(k, { weekday: 'long', month: 'long', day: 'numeric' });
  const shortDate = (k) => dateFmt(k, { weekday: 'short', month: 'short', day: 'numeric' });
  const gregorian = (k) => dateFmt(k, { day: 'numeric', month: 'long', year: 'numeric' });

  // Hijri date (Umm al-Qura). The weekday always comes from the real day; HIJRI_OFFSET_DAYS only shifts the date part.
  function hijri(k) {
    try {
      const d = fromKey(k);
      d.setDate(d.getDate() + HIJRI_OFFSET_DAYS);
      const f = new Intl.DateTimeFormat(`${NUMBER_LOCALE[lang]}-u-ca-islamic-umalqura`, { day: 'numeric', month: 'long', year: 'numeric' });
      if (!f.resolvedOptions().calendar.startsWith('islamic')) return '';
      return dateFmt(k, { weekday: 'long' }) + sep() + f.format(d);
    } catch (e) { return ''; }
  }

  /* ================= State & storage ================= */
  let state = readLocal();
  let view = 'today';
  let filterCat = 'all';
  let statsRange = 30; // 7 | 30 | 0 (= all time)
  let timelineLimit = 14;
  let selectedBar = null;
  let editingId = null;
  let currentDay = todayKey();

  function normalize(s) {
    return {
      profile: s && s.profile ? s.profile : null,
      items: Array.isArray(s && s.items) ? s.items : [],
      log: s && s.log && typeof s.log === 'object' ? s.log : {},
      // Missed wirds: { 'YYYY-MM-DD': { [itemId]: { reason, title, category, at } } } — one record per wird per day
      missed: s && s.missed && typeof s.missed === 'object' ? s.missed : {},
    };
  }
  function readLocal() {
    try { const raw = localStorage.getItem(STORE_KEY); if (raw) return normalize(JSON.parse(raw)); } catch (e) { /* ignore */ }
    return normalize({});
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (e) { toast(t('err.storage')); }
  }

  /* ================= Domain: scheduling & progress ================= */
  // Is this item due on the given day?
  function scheduledOn(item, dk) {
    if (dk < item.createdAt) return false;
    if (item.archivedAt && dk >= item.archivedAt) return false;
    // One-time items stay on Today until done, then live on their completion day.
    if (item.recur === 'once') return item.doneOn ? dk === item.doneOn : dk === todayKey();
    if (item.recur === 'weekly') return (item.days || []).includes(fromKey(dk).getDay());
    return true;
  }
  const getEntry = (dk, id) => (state.log[dk] && state.log[dk][id]) || null;
  const countOf = (dk, id) => { const e = getEntry(dk, id); return e ? e.c : 0; };
  const isDone = (item, dk) => { const e = getEntry(dk, item.id); return !!e && e.c >= (e.t || item.target); };

  // Missed ("not completed") records. Keyed by date, then item: a wird cannot have two records on one day.
  const getMissed = (dk, id) => (state.missed[dk] && state.missed[dk][id]) || null;
  function setMissed(item, dk, reason) {
    const prev = getMissed(dk, item.id);
    (state.missed[dk] = state.missed[dk] || {})[item.id] = {
      reason, title: item.title, category: item.category, at: prev ? prev.at : new Date().toISOString(),
    };
  }
  function clearMissed(dk, id) {
    if (!state.missed[dk]) return;
    delete state.missed[dk][id];
    if (!Object.keys(state.missed[dk]).length) delete state.missed[dk];
  }

  // Write progress for a day; the log keeps a snapshot of title/target/category for history.
  function setCount(item, dk, value) {
    const c = Math.max(0, Math.floor(value));
    if (c === 0) {
      if (state.log[dk]) {
        delete state.log[dk][item.id];
        if (!Object.keys(state.log[dk]).length) delete state.log[dk];
      }
    } else {
      (state.log[dk] = state.log[dk] || {})[item.id] = { c, t: item.target, n: item.title, g: item.category };
    }
    if (item.recur === 'once') item.doneOn = c >= item.target ? dk : (item.doneOn === dk ? null : item.doneOn);
    if (c >= item.target) clearMissed(dk, item.id); // completed → no longer "not completed"
    save();
  }

  function dayStats(dk) {
    const list = state.items.filter((i) => scheduledOn(i, dk));
    const done = list.filter((i) => isDone(i, dk)).length;
    const reps = Object.values(state.log[dk] || {}).reduce((a, e) => a + e.c, 0);
    return { dk, list, sched: list.length, done, reps, pct: list.length ? done / list.length : 0 };
  }

  function earliestKey() {
    const keys = [...state.items.map((i) => i.createdAt), ...Object.keys(state.log)].filter(Boolean).sort();
    return keys[0] || todayKey();
  }

  // Aggregate stats for the last n days (n = 0 → all time).
  function rangeStats(n) {
    const today = todayKey();
    const start = n ? shiftKey(today, -(n - 1)) : earliestKey();
    const days = dayRange(start, today).map(dayStats);
    const sched = days.reduce((a, d) => a + d.sched, 0);
    const done = days.reduce((a, d) => a + d.done, 0);
    const cats = {};
    days.forEach((d) => d.list.forEach((i) => {
      const c = (cats[i.category] = cats[i.category] || { sched: 0, done: 0 });
      c.sched++; if (isDone(i, d.dk)) c.done++;
    }));
    return { days, sched, done, rate: sched ? done / sched : null, cats };
  }

  // A "perfect day" = every item due that day was completed. Today never breaks a streak while pending.
  function streaks() {
    const today = todayKey();
    let run = 0, best = 0, perfect = 0;
    dayRange(earliestKey(), today).forEach((dk) => {
      const s = dayStats(dk);
      if (!s.sched) return;
      if (s.done === s.sched) { run++; perfect++; best = Math.max(best, run); }
      else if (dk !== today) run = 0;
    });
    return { current: run, best, perfect };
  }

  // Per-item streak of consecutive completed due-days (ending today or yesterday).
  function itemStreak(item) {
    const today = todayKey();
    let n = 0, dk = today;
    for (let i = 0; i < 400 && dk >= item.createdAt; i++, dk = shiftKey(dk, -1)) {
      if (item.recur === 'once') break;
      if (!scheduledOn(item, dk)) continue;
      if (isDone(item, dk)) n++;
      else if (dk !== today) break;
    }
    return n;
  }

  function totals() {
    let done = 0, reps = 0;
    Object.values(state.log).forEach((day) => Object.values(day).forEach((e) => { reps += e.c; if (e.c >= e.t) done++; }));
    return { done, reps };
  }

  const categories = () => [...new Set(state.items.map((i) => i.category))];
  const recurText = (i) => i.recur === 'daily' ? t('r.every') : i.recur === 'once' ? t('r.once')
    : (i.days || []).map((d) => t('wd')[d]).join(sep()) || t('r.weekly');

  /* ================= Rendering: Today ================= */
  function cardHTML(item) {
    const dk = todayKey();
    const c = countOf(dk, item.id), tg = item.target, done = c >= tg, multi = tg > 1;
    const st = itemStreak(item);
    const miss = getMissed(dk, item.id);
    const label = done ? t('aria.undone') : multi ? t('aria.completeall') : t('aria.done');
    return `<article class="card${done ? ' is-done' : ''}${miss ? ' is-missed' : ''}" data-id="${item.id}">
      <button class="check" type="button" data-action="toggle" aria-pressed="${done}" aria-label="${esc(label)}: ${esc(item.title)}">${icon('check')}</button>
      <div>
        <h3 class="card-title" dir="auto">${esc(item.title)}</h3>
        <p class="card-meta"><span class="tag" dir="auto">${esc(item.category)}</span>${done ? `<span class="badge-done">${t('done')}</span>` : ''}${miss ? `<span class="badge-missed">${t('status.missed')}</span>` : ''}${st >= 2 ? `<span class="streak" title="${esc(cnt('day', st))}">${icon('flame')}${fmt(st)}</span>` : ''}${item.note ? `<span class="note" dir="auto">${esc(item.note)}</span>` : ''}</p>
        ${multi ? `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${tg}" aria-valuenow="${c}"><span style="width:${Math.min(100, (c / tg) * 100)}%"></span></div>` : ''}
      </div>
      ${multi ? `<div class="card-actions">
        <span class="count"><b>${fmt(c)}</b> / ${fmt(tg)}</span>
        <div class="stepper">
          <button type="button" data-action="dec" aria-label="${t('aria.dec')}">−</button>
          ${tg >= 30 ? `<button type="button" data-action="inc10" aria-label="${t('aria.inc10')}">+${fmt(10)}</button>` : ''}
          <button type="button" class="inc" data-action="inc" aria-label="${t('aria.inc')}">+${fmt(1)}</button>
        </div></div>` : ''}
      <div class="card-foot">${miss
        ? `<p class="miss-reason" dir="auto">${esc(miss.reason)}</p>
        <div class="foot-actions">
          <button type="button" class="btn small" data-action="edit-missed" data-dk="${dk}">${icon('edit')} ${t('m.edit')}</button>
          <button type="button" class="btn small" data-action="undo-missed" data-dk="${dk}">${t('m.undo')}</button>
        </div>`
        : `<button type="button" class="btn small miss-btn" data-action="miss">${icon('x')} ${t('btn.missed')}</button>`}</div>
    </article>`;
  }

  function renderSummary() {
    const s = dayStats(todayKey());
    const name = state.profile && state.profile.name;
    const hj = hijri(todayKey());
    $('#today-hijri').textContent = hj;
    $('#today-hijri').hidden = !hj;
    $('#today-date').textContent = gregorian(todayKey());
    // Fixed greeting: "Send blessings upon the Prophet, <name>"
    $('#today-greeting').innerHTML = name ? t('greet.name', { name: `<bdi>${esc(name)}</bdi>` }) : t('greet');
    const allDone = s.sched > 0 && s.done === s.sched;
    const sub = $('#today-sub');
    sub.className = 'sub' + (allDone ? ' ok' : '');
    sub.textContent = !s.sched ? t('sub.none') : allDone ? t('sub.all') : t('sub.progress', { done: fmt(s.done), sched: fmt(s.sched) });
    $('#ring').classList.toggle('is-complete', allDone);
    $('#ring-fg').style.strokeDashoffset = RING_LEN * (1 - s.pct);
    $('#ring-label').textContent = s.sched ? `${fmt(s.done)}/${fmt(s.sched)}` : '–';
  }

  function renderToday() {
    renderSummary();
    const today = dayStats(todayKey());
    const cats = [...new Set(today.list.map((i) => i.category))];
    if (filterCat !== 'all' && !cats.includes(filterCat)) filterCat = 'all';

    $('#today-filters').innerHTML = cats.length > 1
      ? ['all', ...cats].map((c) => `<button type="button" class="chip" data-action="filter" data-cat="${esc(c)}" aria-pressed="${c === filterCat}" dir="auto">${c === 'all' ? t('all') : esc(c)}</button>`).join('')
      : '';

    const list = $('#today-list');
    if (!state.items.some((i) => !i.archivedAt)) {
      list.innerHTML = `<div class="empty"><h2>${t('empty.title')}</h2><p>${t('empty.text')}</p>
        <button class="btn primary" type="button" data-action="add">${icon('plus')} ${t('add')}</button>
        <button class="btn" type="button" data-action="samples">${t('empty.samples')}</button></div>`;
    } else if (!today.sched) {
      list.innerHTML = `<div class="empty"><h2>${t('free.title')}</h2><p>${t('free.text')}</p></div>`;
    } else {
      list.innerHTML = today.list.filter((i) => filterCat === 'all' || i.category === filterCat).map(cardHTML).join('');
    }
  }

  // Replace one card in place (keeps focus and scroll while tapping +1).
  function updateCard(id, focusAction) {
    const item = state.items.find((i) => i.id === id);
    const old = $(`.card[data-id="${id}"]`);
    if (!item || !old) return renderToday();
    const wasDone = old.classList.contains('is-done');
    const tpl = document.createElement('template');
    tpl.innerHTML = cardHTML(item).trim();
    const fresh = tpl.content.firstElementChild;
    old.replaceWith(fresh);
    if (focusAction) { const b = $(`[data-action="${focusAction}"]`, fresh); if (b) b.focus({ preventScroll: true }); }
    if (isDone(item, todayKey()) && !wasDone) {
      fresh.classList.add('just-done');
      if (navigator.vibrate) navigator.vibrate(30);
    }
    renderSummary();
  }

  /* ================= Rendering: Items ================= */
  function renderItems() {
    const items = state.items.filter((i) => !i.archivedAt);
    $('#items-sub').textContent = items.length ? t('items.sub', { n: cnt('item', items.length) }) : '';
    if (!items.length) {
      $('#items-list').innerHTML = `<div class="empty"><h2>${t('items.empty.title')}</h2><p>${t('items.empty.text')}</p>
        <button class="btn primary" type="button" data-action="add">${icon('plus')} ${t('add')}</button></div>`;
      return;
    }
    $('#items-list').innerHTML = categories().filter((c) => items.some((i) => i.category === c)).map((c) =>
      `<h2 class="group-title" dir="auto">${esc(c)}</h2>` + items.filter((i) => i.category === c).map((i) => `
      <div class="row" data-id="${i.id}">
        <div class="row-main">
          <h3 dir="auto">${esc(i.title)}</h3>
          <p class="row-meta">${esc(recurText(i))} · ${t('target.n', { n: fmt(i.target) })}${i.note ? ` · <span dir="auto">${esc(i.note)}</span>` : ''}</p>
        </div>
        <button class="icon-btn" type="button" data-action="edit" aria-label="${esc(t('aria.edit', { t: i.title }))}">${icon('edit')}</button>
        <button class="icon-btn" type="button" data-action="delete" aria-label="${esc(t('aria.del', { t: i.title }))}">${icon('trash')}</button>
      </div>`).join('')).join('');
  }

  /* ================= Rendering: Missed Wird History ================= */
  function renderMissed() {
    const days = Object.keys(state.missed).sort().reverse(); // newest date first
    const total = days.reduce((n, dk) => n + Object.keys(state.missed[dk]).length, 0);
    $('#missed-sub').textContent = total ? t('missed.sub', { n: cnt('miss', total) }) : '';
    if (!total) {
      $('#missed-list').innerHTML = `<div class="empty"><h2>${t('missed.empty.title')}</h2><p>${t('missed.empty.text')}</p></div>`;
      return;
    }
    $('#missed-list').innerHTML = days.map((dk) => {
      const recs = Object.entries(state.missed[dk]).sort((x, y) => String(y[1].at).localeCompare(String(x[1].at)));
      return `<h2 class="group-title miss-date"><span class="hj">${esc(hijri(dk) || gregorian(dk))}</span>${hijri(dk) ? `<span class="greg">${esc(gregorian(dk))}</span>` : ''}</h2>` +
        recs.map(([id, r]) => `<article class="miss-card" data-id="${esc(id)}">
          <div class="miss-top">
            <div class="miss-main">
              <h3 dir="auto">${esc(r.title)}</h3>
              <p class="card-meta"><span class="tag" dir="auto">${esc(r.category)}</span><span class="badge-missed">${t('status.missed')}</span></p>
            </div>
            <button class="icon-btn" type="button" data-action="edit-missed" data-dk="${dk}" aria-label="${t('m.edit')}">${icon('edit')}</button>
          </div>
          <p class="miss-reason"><span class="miss-label">${t('m.reason')}:</span> <span dir="auto">${esc(r.reason)}</span></p>
        </article>`).join('');
    }).join('');
  }

  /* ================= Rendering: Profile ================= */
  function barCaption(dk) {
    const s = dayStats(dk);
    const v = { date: shortDate(dk), done: fmt(s.done), sched: fmt(s.sched), reps: cnt('rep', s.reps) };
    return esc(s.sched ? t('bar.some', v) : t('bar.none', v));
  }

  function weekChartHTML() {
    const today = todayKey();
    const days = dayRange(shiftKey(today, -6), today).map(dayStats);
    const prev = dayRange(shiftKey(today, -13), shiftKey(today, -7)).map(dayStats);
    const sum = (a, k) => a.reduce((x, d) => x + d[k], 0);
    const rate = sum(days, 'sched') ? sum(days, 'done') / sum(days, 'sched') : null;
    const prevRate = sum(prev, 'sched') ? sum(prev, 'done') / sum(prev, 'sched') : null;
    let delta = t('delta.none');
    if (rate != null && prevRate != null) {
      const d = Math.round((rate - prevRate) * 100);
      delta = d === 0 ? t('delta.same') : t(d > 0 ? 'delta.up' : 'delta.down', { n: fmt(Math.abs(d)) });
    }
    selectedBar = selectedBar && days.some((d) => d.dk === selectedBar) ? selectedBar : today;
    return `<div class="panel">
      <div class="panel-head"><h2>${t('week.title')}</h2></div>
      <div class="big">${pct(rate)}</div>
      <p class="delta">${t('week.avg', { delta: `<bdi>${delta}</bdi>` })}</p>
      <div class="chart" role="group" aria-label="${t('week.title')}">
        ${days.map((d) => `<button type="button" class="bar-col${d.sched && d.done === d.sched ? ' full' : ''}${d.dk === selectedBar ? ' sel' : ''}" data-action="bar" data-dk="${d.dk}" aria-label="${barCaption(d.dk)}">
          <span class="bar-track"><span class="bar-fill" style="height:${d.sched ? Math.max(4, d.pct * 100) : 4}%"></span></span>
          <span>${t('wd')[fromKey(d.dk).getDay()]}</span></button>`).join('')}
      </div>
      <p class="bar-caption" id="bar-caption">${barCaption(selectedBar)}</p>
    </div>`;
  }

  function heatmapHTML() {
    const today = todayKey();
    const start = shiftKey(today, -(7 * 11 + fromKey(today).getDay())); // grid starts on a Sunday
    let cells = '';
    for (let i = 0; i < 84; i++) {
      const dk = shiftKey(start, i);
      if (dk > today) { cells += '<i class="hm future"></i>'; continue; }
      const s = dayStats(dk);
      const cls = !s.sched ? '' : s.done === s.sched ? 'full' : s.pct >= 0.5 ? 'l2' : s.done > 0 ? 'l1' : '';
      cells += `<i class="hm ${cls}" title="${esc(shortDate(dk))}: ${s.sched ? `${fmt(s.done)}/${fmt(s.sched)}` : t('hm.na')}"></i>`;
    }
    return `<div class="panel"><div class="panel-head"><h2>${t('hm.title')}</h2></div>
      <div class="heatmap" role="img" aria-label="${t('hm.aria')}">${cells}</div>
      <div class="legend"><span><i class="hm"></i>${t('hm.none')}</span><span><i class="hm l1"></i>${t('hm.some')}</span><span><i class="hm l2"></i>${t('hm.most')}</span><span><i class="hm full"></i>${t('hm.all')}</span></div></div>`;
  }

  function timelineHTML() {
    const keys = Object.keys(state.log).sort().reverse();
    if (!keys.length) return `<p class="muted">${t('log.empty')}</p>`;
    const today = todayKey();
    const rows = keys.slice(0, timelineLimit).map((dk) => {
      const entries = Object.entries(state.log[dk]).map(([id, e]) => ({ id, ...e }))
        .sort((a, b) => (b.c >= b.t) - (a.c >= a.t));
      const doneN = entries.filter((e) => e.c >= e.t).length;
      const reps = entries.reduce((a, e) => a + e.c, 0);
      const total = Math.max(dayStats(dk).sched, doneN);
      const sentence = doneN
        ? t('log.done', { date: longDate(dk), items: cnt('item', doneN), reps: cnt('rep', reps) })
        : t('log.partial', { date: longDate(dk), items: cnt('item', entries.length), reps: cnt('rep', reps) });
      return `<details class="day${doneN === total ? ' all-done' : ''}">
        <summary><span>${esc(shortDate(dk))}${dk === today ? ` · ${t('today')}` : ''}</span><span class="day-sum">${t('log.sum', { d: fmt(doneN), t: fmt(total) })}</span></summary>
        <p class="day-sentence">${esc(sentence)}</p>
        <ul>${entries.map((e) => {
          const item = state.items.find((i) => i.id === e.id);
          return `<li class="${e.c >= e.t ? 'done' : ''}"><span class="dot">${e.c >= e.t ? icon('check') : ''}</span><span dir="auto">${esc(e.n || (item && item.title) || '')}</span><span>${e.t > 1 ? `${fmt(e.c)}/${fmt(e.t)}` : e.c >= e.t ? t('done') : ''}</span></li>`;
        }).join('')}</ul></details>`;
    }).join('');
    return rows + (keys.length > timelineLimit ? `<button class="btn small" type="button" data-action="more-days" style="margin-top:10px">${t('log.more')}</button>` : '');
  }

  function renderProfile() {
    const p = state.profile || {};
    const rs = rangeStats(statsRange), st = streaks(), tot = totals();
    const rangeLabel = t('rngfull.' + statsRange);
    const cats = Object.entries(rs.cats).sort((a, b) => b[1].sched - a[1].sched);
    const initial = [...(p.name || '•')][0].toUpperCase();
    $('#profile-root').innerHTML = `
      <div class="profile-head">
        <div class="avatar" aria-hidden="true">${esc(initial)}</div>
        <div>
          <h1 dir="auto">${esc(p.name || '')}</h1>
          <p class="sub" dir="auto">${p.motto ? esc(p.motto) : t('p.since', { date: shortDate(p.createdAt || earliestKey()) })}</p>
        </div>
        <button class="btn small" type="button" data-action="edit-profile">${t('p.editbtn')}</button>
      </div>

      <div class="panel">
        <div class="panel-head"><h2>${t('ov.title')}</h2>
          <div class="segmented" role="group" aria-label="${t('ov.title')}">
            ${[7, 30, 0].map((v) => `<label><input type="radio" name="range" value="${v}" data-action="range" ${v === statsRange ? 'checked' : ''}><span>${t('rng.' + v)}</span></label>`).join('')}
          </div>
        </div>
        <div class="stats">
          <div class="stat"><b>${pct(rs.rate)}</b><span>${t('s.rate', { range: rangeLabel })}</span></div>
          <div class="stat"><b>${fmt(tot.done)}</b><span>${t('s.done')}</span></div>
          <div class="stat"><b>${fmt(tot.reps)}</b><span>${t('s.reps')}</span></div>
          <div class="stat"><b>${icon('flame')} ${fmt(st.current)}</b><span>${t('s.cur')}</span></div>
          <div class="stat"><b>${fmt(st.best)}</b><span>${t('s.best')}</span></div>
          <div class="stat"><b>${fmt(st.perfect)}</b><span>${t('s.perfect')}</span></div>
        </div>
      </div>

      ${weekChartHTML()}

      <div class="panel"><div class="panel-head"><h2>${t('cat.title', { range: rangeLabel })}</h2></div>
        ${cats.length ? cats.map(([c, v]) => `<div class="cat-row${v.done === v.sched ? ' full' : ''}">
          <div class="cat-top"><span dir="auto">${esc(c)}</span><span>${fmt(v.done)}/${fmt(v.sched)} · ${pct(v.done / v.sched)}</span></div>
          <div class="bar"><span style="width:${(v.done / v.sched) * 100}%"></span></div></div>`).join('') : `<p class="muted">${t('cat.none')}</p>`}
      </div>

      ${heatmapHTML()}

      <div class="panel"><div class="panel-head"><h2>${t('log.title')}</h2></div>${timelineHTML()}</div>

      <div class="panel"><div class="panel-head"><h2>${t('data.title')}</h2></div>
        <p class="muted" style="margin-bottom:12px;font-size:.9rem">${t('data.note')}</p>
        <div class="data-actions">
          <button class="btn small" type="button" data-action="export">${icon('download')} ${t('data.export')}</button>
          <button class="btn small" type="button" data-action="import">${icon('upload')} ${t('data.import')}</button>
          <button class="btn small danger" type="button" data-action="reset-all">${t('data.erase')}</button>
        </div>
      </div>`;
  }

  /* ================= Chrome: language, views, theme, toast ================= */
  const VIEWS = ['today', 'items', 'missed', 'profile'];

  // Re-translate the static markup and rebuild the language-dependent widgets.
  function applyLang() {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    nf = new Intl.NumberFormat(NUMBER_LOCALE[lang]);
    pf = new Intl.NumberFormat(NUMBER_LOCALE[lang], { style: 'percent' });
    plural = new Intl.PluralRules(lang);
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.title = t('title');
    const btn = $('#lang-toggle');
    btn.textContent = lang === 'ar' ? 'EN' : 'ع';
    btn.setAttribute('aria-label', t('aria.lang'));
    $('#weekdays').innerHTML = t('wd').map((d, i) => `<label><input type="checkbox" name="day" value="${i}"><span>${d}</span></label>`).join('');
    $('#target-chips').innerHTML = TARGET_PRESETS.map((n) => `<button type="button" class="chip" data-target="${n}">${fmt(n)}</button>`).join('');
  }

  function setLang(l) {
    lang = l;
    try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* ignore */ }
    applyLang();
    render();
  }

  function render() {
    $$('.view').forEach((v) => { v.hidden = v.dataset.view !== view; });
    $$('[data-nav]').forEach((a) => (a.dataset.nav === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    $('#fab').hidden = view === 'profile' || view === 'missed';
    $('#category-list').innerHTML = categories().map((c) => `<option value="${esc(c)}">`).join('');
    updateThemeIcon();
    if (view === 'today') renderToday();
    else if (view === 'items') renderItems();
    else if (view === 'missed') renderMissed();
    else renderProfile();
  }

  function route() {
    const v = location.hash.slice(1);
    view = VIEWS.includes(v) ? v : 'today';
    render();
    window.scrollTo(0, 0);
  }

  const currentTheme = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function updateThemeIcon() {
    $('#theme-icon').setAttribute('href', currentTheme() === 'dark' ? '#i-sun' : '#i-moon');
  }
  function toggleTheme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
    updateThemeIcon();
  }

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ================= Item dialog ================= */
  const itemDialog = $('#item-dialog');
  const itemForm = $('#item-form');

  function syncWeekdayField() {
    $('#weekday-field').hidden = itemForm.elements.recur.value !== 'weekly';
  }

  function openItemDialog(item) {
    editingId = item ? item.id : null;
    $('#item-dialog-title').textContent = t(item ? 'dlg.edit' : 'dlg.new');
    $('#delete-btn').hidden = !item;
    const f = itemForm.elements;
    f.title.value = item ? item.title : '';
    f.note.value = item ? item.note || '' : '';
    f.category.value = item ? item.category : (categories()[0] || '');
    f.recur.value = item ? item.recur : 'daily';
    f.target.value = item ? item.target : 1;
    const days = item && item.recur === 'weekly' ? item.days : [new Date().getDay()];
    $$('input[name="day"]', itemForm).forEach((c) => { c.checked = days.includes(Number(c.value)); });
    syncWeekdayField();
    itemDialog.showModal();
    f.title.focus();
  }

  function saveItem(e) {
    e.preventDefault();
    const f = new FormData(itemForm);
    const title = String(f.get('title')).trim();
    if (!title) return toast(t('err.title'));
    const recur = f.get('recur');
    const days = f.getAll('day').map(Number).sort();
    if (recur === 'weekly' && !days.length) return toast(t('err.days'));
    const data = {
      title,
      note: String(f.get('note')).trim(),
      category: String(f.get('category')).trim() || (lang === 'ar' ? 'عام' : 'General'),
      recur,
      days: recur === 'weekly' ? days : [],
      target: Math.min(1000000, Math.max(1, parseInt(f.get('target'), 10) || 1)),
    };
    const wasEditing = !!editingId;
    if (wasEditing) {
      const item = state.items.find((i) => i.id === editingId);
      Object.assign(item, data);
      if (recur !== 'once') item.doneOn = null;
      const c = countOf(todayKey(), item.id);
      if (c > 0) setCount(item, todayKey(), c); // refresh today's snapshot + one-time status
    } else {
      state.items.push({ id: uid(), createdAt: todayKey(), archivedAt: null, doneOn: null, ...data });
    }
    save();
    itemDialog.close();
    render();
    toast(t(wasEditing ? 'toast.updated' : 'toast.added'));
  }

  function deleteItem(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;
    const hasHistory = Object.values(state.log).some((d) => d[id]);
    if (!confirm(t('confirm.delete', { t: item.title }) + (hasHistory ? '\n' + t('confirm.history') : ''))) return;
    if (hasHistory) item.archivedAt = todayKey(); // keep history, stop scheduling
    else state.items = state.items.filter((i) => i.id !== id);
    save();
    if (itemDialog.open) itemDialog.close();
    render();
    toast(t('toast.deleted'));
  }

  /* ================= Profile dialog ================= */
  const profileDialog = $('#profile-dialog');
  const profileForm = $('#profile-form');

  function openProfileDialog(firstRun) {
    const p = state.profile || {};
    $('#profile-dialog-title').textContent = t(firstRun ? 'p.welcome' : 'p.edit');
    $('#profile-lead').textContent = t('p.lead');
    $('#profile-lead').hidden = !firstRun;
    $('#profile-submit').textContent = t(firstRun ? 'p.start' : 'save');
    $('#skip-btn').hidden = !firstRun;
    $('#profile-cancel').hidden = firstRun;
    profileForm.elements.name.value = p.name || '';
    profileForm.elements.motto.value = p.motto || '';
    profileDialog.dataset.first = firstRun ? '1' : '';
    profileDialog.showModal();
    profileForm.elements.name.focus();
  }

  function setProfile(name, motto) {
    state.profile = { name, motto, createdAt: (state.profile && state.profile.createdAt) || todayKey() };
    save();
    profileDialog.close();
    render();
  }
  const saveProfile = (e) => {
    e.preventDefault();
    const f = profileForm.elements;
    setProfile(f.name.value.trim(), f.motto.value.trim());
  };

  /* ================= Missed wird dialog ================= */
  const missedDialog = $('#missed-dialog');
  const missedForm = $('#missed-form');
  let missedTarget = null; // { dk, id } of the wird whose reason is being written

  // Opens for a new record, or pre-filled when a record already exists (edit).
  function openMissedDialog(dk, id) {
    const item = state.items.find((i) => i.id === id);
    const rec = getMissed(dk, id);
    const title = rec ? rec.title : item && item.title; // history stays readable after an item is deleted
    if (!title) return;
    missedTarget = { dk, id };
    $('#missed-dialog-title').textContent = t(rec ? 'm.title.edit' : 'm.title');
    $('#missed-wird').textContent = title;
    $('#missed-date').textContent = hijri(dk) || gregorian(dk);
    $('#missed-submit').textContent = t(rec ? 'save' : 'm.submit');
    $('#missed-warn').hidden = !(item && !rec && isDone(item, dk));
    $('#missed-error').hidden = true;
    missedForm.elements.reason.value = rec ? rec.reason : '';
    missedDialog.showModal();
    missedForm.elements.reason.focus();
  }

  function saveMissed(e) {
    e.preventDefault();
    const reason = missedForm.elements.reason.value.trim();
    if (!reason) { $('#missed-error').hidden = false; missedForm.elements.reason.focus(); return; } // a reason is required
    const { dk, id } = missedTarget;
    const rec = getMissed(dk, id);
    const item = state.items.find((i) => i.id === id);
    if (rec) rec.reason = reason; // edit: keep the stored title/category/date
    else if (item) {
      if (isDone(item, dk)) setCount(item, dk, 0); // "not completed" replaces a completion
      setMissed(item, dk, reason);
    }
    save();
    missedDialog.close();
    render();
    toast(t(rec ? 'toast.missed.upd' : 'toast.missed'));
  }

  /* ================= Data tools ================= */
  function exportData() {
    const blob = new Blob([JSON.stringify({ app: 'daily-tracker', version: 1, exportedAt: new Date().toISOString(), state }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `daily-tracker-backup-${todayKey()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const incoming = normalize(parsed.state || parsed);
        if (!confirm(t('confirm.import'))) return;
        state = incoming; save(); render(); toast(t('toast.imported'));
      } catch (err) { toast(t('err.import')); }
    };
    reader.readAsText(file);
  }

  /* ================= Events ================= */
  const actions = {
    theme: toggleTheme,
    lang: () => setLang(lang === 'ar' ? 'en' : 'ar'),
    add: () => openItemDialog(null),
    'close-dialog': (el) => el.closest('dialog').close(),
    'delete-item': () => deleteItem(editingId),
    'skip-profile': () => setProfile('', ''),
    samples: () => { t('samples').forEach((s) => state.items.push({ id: uid(), createdAt: todayKey(), archivedAt: null, doneOn: null, note: '', days: [], ...s })); save(); render(); },
    filter: (el) => { filterCat = el.dataset.cat; renderToday(); },
    edit: (el) => openItemDialog(state.items.find((i) => i.id === el.closest('[data-id]').dataset.id)),
    delete: (el) => deleteItem(el.closest('[data-id]').dataset.id),
    'edit-profile': () => openProfileDialog(false),
    miss: (el) => openMissedDialog(todayKey(), el.closest('[data-id]').dataset.id),
    'edit-missed': (el) => openMissedDialog(el.dataset.dk, el.closest('[data-id]').dataset.id),
    'undo-missed': (el) => {
      if (!confirm(t('confirm.undomiss'))) return;
      clearMissed(el.dataset.dk || todayKey(), el.closest('[data-id]').dataset.id);
      save(); render(); toast(t('toast.missed.undo'));
    },
    bar: (el) => {
      selectedBar = el.dataset.dk;
      $$('.bar-col').forEach((b) => b.classList.toggle('sel', b === el));
      $('#bar-caption').innerHTML = barCaption(selectedBar);
    },
    'more-days': () => { timelineLimit += 14; renderProfile(); },
    export: exportData,
    import: () => $('#import-file').click(),
    'reset-all': () => {
      if (!confirm(t('confirm.erase'))) return;
      state = normalize({}); save(); render(); openProfileDialog(true);
    },
  };

  // Counter buttons on cards
  const cardActions = {
    toggle: (item, c) => (c >= item.target ? 0 : item.target),
    inc: (item, c) => c + 1,
    inc10: (item, c) => c + 10,
    dec: (item, c) => c - 1,
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.dataset.action === 'range') return;
    const name = el.dataset.action;
    if (cardActions[name]) {
      const card = el.closest('.card');
      const item = card && state.items.find((i) => i.id === card.dataset.id);
      if (!item) return;
      setCount(item, todayKey(), cardActions[name](item, countOf(todayKey(), item.id)));
      updateCard(item.id, name);
    } else if (actions[name]) {
      actions[name](el);
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-action="range"]')) { statsRange = Number(e.target.value); renderProfile(); }
  });

  itemForm.addEventListener('submit', saveItem);
  profileForm.addEventListener('submit', saveProfile);
  missedForm.addEventListener('submit', saveMissed);
  missedForm.elements.reason.addEventListener('input', () => { $('#missed-error').hidden = true; });
  itemForm.addEventListener('change', (e) => { if (e.target.name === 'recur') syncWeekdayField(); });
  $('#target-chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-target]');
    if (b) itemForm.elements.target.value = b.dataset.target;
  });
  $('#import-file').addEventListener('change', (e) => { if (e.target.files[0]) importData(e.target.files[0]); e.target.value = ''; });

  // Click on the dialog backdrop closes it (except the first-run welcome)
  [itemDialog, profileDialog, missedDialog].forEach((d) => d.addEventListener('click', (e) => {
    if (e.target === d && !d.dataset.first) d.close();
  }));
  profileDialog.addEventListener('cancel', (e) => { if (profileDialog.dataset.first) e.preventDefault(); });

  /* ================= Daily reset engine ================= */
  // Progress is keyed by date, so "reset" = the new day has no entries yet.
  // We only need to notice the date change and re-render (works across midnight, sleep, tab restore).
  function checkRollover() {
    const today = todayKey();
    if (today === currentDay) return;
    currentDay = today;
    selectedBar = null;
    render();
    toast(t('toast.newday'));
  }
  setInterval(checkRollover, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkRollover(); });
  window.addEventListener('focus', checkRollover);

  // Keep several open tabs in sync
  window.addEventListener('storage', (e) => { if (e.key === STORE_KEY) { state = readLocal(); render(); } });
  window.addEventListener('hashchange', route);

  /* ================= Init ================= */
  applyLang();
  route();
  if (!state.profile) openProfileDialog(true);
})();
