/**
 * سيرفر البورتفوليو: فورم التواصل، ولوحة التحكم، وبوت تيليجرام.
 * الأسرار كلها في خصائص السكريبت، ومفيش أي سر مكتوب هنا.
 */
const TABS = {
  requests: ['id', 'date', 'name', 'email', 'reason', 'message', 'lang', 'status', 'remind_at', 'mail'],
  links: ['type', 'name_ar', 'name_en', 'url', 'show'],
  projects: ['id', 'name_ar', 'name_en', 'brief_ar', 'brief_en', 'url', 'status', 'kind', 'img', 'show'],
  facts: ['value', 'text_ar', 'text_en', 'show'],
  about: ['title_ar', 'title_en', 'text_ar', 'text_en', 'show'],
  settings: ['key', 'value'],
  backups: ['date', 'content'],
};
const NAMES = { requests: 'الطلبات', links: 'اللينكات', projects: 'المشاريع', facts: 'الأرقام', about: 'عني', settings: 'الإعدادات', backups: 'نسخ احتياطية' };
const LISTS = ['links', 'projects', 'facts', 'about'];
const REASONS = { job: 'فرصة وظيفية', project: 'مشروع أو منتج جديد', consult: 'استشارة', other: 'سبب تاني' };
const STATUS = { new: 'جديد', done: 'تم الرد', later: 'متأجل', archived: 'مؤرشف' };
const PAGE = 6;

/* ---------- القايمة والتجهيز ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('البورتفوليو')
    .addItem('1. تجهيز الشيت', 'setup')
    .addItem('2. تحديد الرقم السري للوحة التحكم', 'setPin')
    .addItem('3. ربط بوت تيليجرام', 'setBot')
    .addItem('رد فوري للبوت عن طريق وسيط', 'setWebhook')
    .addToUi();
}

function setup() {
  Object.keys(TABS).forEach(tab_);
  const p = props_();
  if (!p.getProperty('OWNER_EMAIL')) p.setProperty('OWNER_EMAIL', Session.getEffectiveUser().getEmail());
  every_('remind', (t) => t.everyHours(1));
  SpreadsheetApp.getUi().alert('الشيت جاهز. الرسايل هتوصل على ' + p.getProperty('OWNER_EMAIL'));
}

function setPin() {
  const ui = SpreadsheetApp.getUi(), r = ui.prompt('اكتب رقم سري من 6 أرقام أو أكتر', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const pin = r.getResponseText().trim();
  if (pin.length < 6) return ui.alert('الرقم قصير. لازم 6 على الأقل.');
  const salt = Utilities.getUuid();
  props_().setProperties({ PIN_SALT: salt, PIN_HASH: hash_(salt + pin) });
  ui.alert('اتحفظ.');
}

function setBot() {
  const ui = SpreadsheetApp.getUi(), r = ui.prompt('الصق توكن البوت من بوت فاذر', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  props_().setProperty('BOT_TOKEN', r.getResponseText().trim());
  const me = tg_('getMe', {});
  if (!me.ok) return ui.alert('التوكن مش شغال. راجعه وجرّب تاني.');
  const code = Utilities.getUuid().slice(0, 8);
  props_().setProperty('BIND_CODE', code);
  tg_('deleteWebhook', {});
  every_('poll', (t) => t.everyMinutes(1));
  ui.alert('آخر خطوة: افتح الرابط ده من تيليجرام بتاعك واضغط ابدأ.\n\nhttps://t.me/' + me.result.username + '?start=' + code + '\n\nالرد ممكن ياخد دقيقة.');
}

function setWebhook() {
  const ui = SpreadsheetApp.getUi(), p = props_();
  const url = ui.prompt('رابط الوسيط على كلاود فلير', ui.ButtonSet.OK_CANCEL);
  if (url.getSelectedButton() !== ui.Button.OK) return;
  const secret = Utilities.getUuid().replace(/-/g, ''), key = Utilities.getUuid().replace(/-/g, '');
  p.setProperty('WEBHOOK_KEY', key);
  const r = tg_('setWebhook', { url: url.getResponseText().trim(), secret_token: secret, allowed_updates: ['message', 'callback_query'] });
  if (!r.ok) return ui.alert('تيليجرام رفض الرابط: ' + r.description);
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'poll').forEach((t) => ScriptApp.deleteTrigger(t));
  ui.alert('حط القيمتين دول في متغيرات الوسيط:\n\nTG_SECRET\n' + secret + '\n\nRELAY_KEY\n' + key);
}

function every_(fn, when) {
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === fn)) when(ScriptApp.newTrigger(fn).timeBased()).create();
}

/* ---------- الطلبات اللي جاية من الموقع ---------- */

function doGet(e) {
  if (e.parameter.a !== 'content') return json_({ ok: true });
  const c = readContent_();
  if (c) LISTS.forEach((k) => { c[k] = c[k].filter((x) => x.show); });
  return json_({ ok: true, content: c });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (e.parameter && e.parameter.k !== undefined) {
      const key = props_().getProperty('WEBHOOK_KEY');
      if (!key || e.parameter.k !== key) return json_({ ok: false, error: 'auth' });
      update_(body);
      return json_({ ok: true });
    }
    const actions = { contact: contact_, login: login_, load: load_, save: save_ };
    if (!Object.prototype.hasOwnProperty.call(actions, body.a)) return json_({ ok: false, error: 'invalid' });
    return json_(actions[body.a](body));
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function contact_(b) {
  if (b.website) return { ok: true }; // خانة مخفية، مابيملاهاش غير البرامج
  const name = str_(b.name, 80), email = str_(b.email, 120).toLowerCase(), message = str_(b.message, 1500);
  const reason = REASONS[b.reason] ? b.reason : 'other', lang = b.lang === 'en' ? 'en' : 'ar';
  if (!name || !message || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) return { ok: false, error: 'invalid' };
  if (!(Number(b.ms) > 1500)) return { ok: false, error: 'fast' };
  if (!allow_('from:' + email, 3, 3600) || !allow_('all', 40, 3600)) return { ok: false, error: 'limit' };

  const row = locked_(() => {
    const ids = rows_('requests').map((r) => Number(r.id) || 0);
    const r = { id: Math.max(0, ...ids) + 1, date: new Date(), name, email, reason, message, lang, status: 'new', remind_at: '', mail: '' };
    tab_('requests').appendRow(TABS.requests.map((k) => cell_(r[k])));
    return r;
  });

  // الطلب اتسجل خلاص، فأي عطل بعد كده مايضيعوش.
  const sent = [];
  try { mailOwner_(row); sent.push('وصلك'); } catch (err) { console.error(err); }
  try { mailVisitor_(row); sent.push('اتأكد للزائر'); } catch (err) { console.error(err); }
  try { const chat = props_().getProperty('CHAT_ID'); if (chat) sendRequest_(chat, row, 'طلب جديد'); } catch (err) { console.error(err); }
  setField_(row.id, { mail: sent.join('، ') || 'الإيميل ما اتبعتش' });
  return { ok: true };
}

function mailOwner_(r) {
  MailApp.sendEmail({
    to: props_().getProperty('OWNER_EMAIL') || Session.getEffectiveUser().getEmail(),
    replyTo: r.email,
    subject: 'رسالة جديدة: ' + REASONS[r.reason] + ' من ' + r.name.replace(/[\r\n]+/g, ' '),
    body: 'الاسم: ' + r.name + '\nالإيميل: ' + r.email + '\nالسبب: ' + REASONS[r.reason] + '\n\n' + r.message + '\n\nاضغط رد عشان يوصله ردك على طول.',
  });
}

/** مابنرجّعش كلام الزائر في التأكيد، عشان محدش يستخدم الفورم يبعت إعلانات لغيره. */
function mailVisitor_(r) {
  if (MailApp.getRemainingDailyQuota() < 10) throw new Error('mail quota is low');
  const name = /https?:|www\.|[<>@/]|\.\w{2,}/i.test(r.name) ? '' : r.name.slice(0, 40);
  const en = r.lang === 'en';
  MailApp.sendEmail({
    to: r.email,
    name: en ? 'Eng. Ahmad Ashraf' : 'م. أحمد اشرف',
    subject: en ? 'Your message has arrived' : 'رسالتك وصلت',
    body: en
      ? 'Hi' + (name && ' ' + name) + ',\n\nEng. Ahmad Ashraf has received your message and will get back to you as soon as possible.'
      : 'أهلًا' + (name && ' ' + name) + '،\n\nم. أحمد اشرف وصلته رسالتك، وهيرد عليك في أقرب وقت.',
    htmlBody: '<div dir="' + (en ? 'ltr' : 'rtl') + '" style="font:17px/1.8 Tahoma,Arial,sans-serif;background:#16161c;color:#f5f3f5;padding:32px;border-radius:16px;max-width:520px">'
      + '<p style="margin:0 0 14px;font-size:20px;font-weight:bold;color:#ff8ba2">' + (en ? 'Hi' : 'أهلًا') + (name && ' ' + esc_(name)) + (en ? ',' : '،') + '</p>'
      + '<p style="margin:0">' + (en ? 'Eng. Ahmad Ashraf has received your message and will get back to you as soon as possible.' : 'م. أحمد اشرف وصلته رسالتك، وهيرد عليك في أقرب وقت.') + '</p></div>',
  });
}

/* ---------- لوحة التحكم ---------- */

function login_(b) {
  const p = props_(), c = cache_(), want = p.getProperty('PIN_HASH');
  if (!want) return { ok: false, error: 'nopin' };
  return locked_(() => {
    const bad = Number(c.get('bad') || 0);
    if (bad >= 5) return { ok: false, error: 'locked' };
    if (hash_(p.getProperty('PIN_SALT') + str_(b.pin, 60)) !== want) {
      c.put('bad', String(bad + 1), 900);
      return { ok: false, error: 'pin' };
    }
    c.remove('bad');
    const token = Utilities.getUuid() + Utilities.getUuid();
    c.put('tok:' + token, '1', 21600);
    return { ok: true, token };
  });
}
const signedIn_ = (b) => typeof b.token === 'string' && b.token.length > 60 && cache_().get('tok:' + b.token) === '1';
const rev_ = () => Number(props_().getProperty('REV') || 0);

function load_(b) {
  return signedIn_(b) ? { ok: true, content: readContent_(), rev: rev_() } : { ok: false, error: 'auth' };
}

function save_(b) {
  if (!signedIn_(b)) return { ok: false, error: 'auth' };
  const c = clean_(b.content);
  if (!c) return { ok: false, error: 'invalid' };
  return locked_(() => {
    if (Number(b.rev) !== rev_()) return { ok: false, error: 'conflict' };
    const old = readContent_();
    if (old) {
      const t = tab_('backups');
      t.appendRow([new Date(), JSON.stringify(old).slice(0, 49000)]);
      if (t.getLastRow() > 31) t.deleteRow(2);
    }
    LISTS.forEach((k) => write_(k, c[k]));
    write_('settings', ['email', 'whatsapp', 'photo'].map((key) => ({ key, value: c[key] })));
    const rev = rev_() + 1;
    props_().setProperty('REV', String(rev));
    return { ok: true, rev };
  });
}

/** بيقبل الأعمدة المعروفة بس، والروابط الآمنة بس. */
function clean_(c) {
  if (!c || !LISTS.every((k) => Array.isArray(c[k]) && c[k].length <= 100)) return null;
  const out = { email: str_(c.email, 120), whatsapp: str_(c.whatsapp, 20).replace(/\D/g, ''), photo: url_(c.photo, true) };
  LISTS.forEach((k) => {
    out[k] = c[k].map((x) => {
      const r = {};
      TABS[k].forEach((f) => { r[f] = f === 'show' ? x[f] === true : f === 'url' ? url_(x[f]) : f === 'img' ? url_(x[f], true) : str_(x[f], 2000); });
      return r;
    });
  });
  return out;
}
const url_ = (v, local) => { const s = str_(v, 500); return /^https:\/\/[^\s"'<>]+$/.test(s) || (local && /^\/[\w./-]+$/.test(s)) || (!local && /^mailto:[^\s"'<>]+$/.test(s)) ? s : ''; };

function readContent_() {
  const set = {};
  rows_('settings').forEach((r) => { set[r.key] = String(r.value); });
  if (!set.email) return null; // لسه مفيش حفظ، فالموقع بيستخدم بياناته الأصلية
  const c = { email: set.email, whatsapp: set.whatsapp || '', photo: set.photo || '' };
  LISTS.forEach((k) => {
    c[k] = rows_(k).map((r) => {
      const o = {};
      TABS[k].forEach((f) => { o[f] = f === 'show' ? r[f] === true || String(r[f]).toUpperCase() === 'TRUE' : String(r[f]); });
      return o;
    });
  });
  return c;
}

/* ---------- بوت تيليجرام ---------- */

const MENU = [['الطلبات الجديدة', 'كل الطلبات'], ['حسب السبب', 'بحث بالاسم'], ['المتأجلة', 'إحصائيات'], ['افتح الشيت', 'المساعدة']];

function poll() {
  const p = props_(), lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  let list = [];
  try {
    const r = tg_('getUpdates', { offset: Number(p.getProperty('TG_OFFSET') || 0), timeout: 0, limit: 30, allowed_updates: ['message', 'callback_query'] });
    list = r.ok ? r.result : [];
    if (list.length) p.setProperty('TG_OFFSET', String(list[list.length - 1].update_id + 1));
  } finally { lock.releaseLock(); }
  list.forEach((u) => { try { update_(u); } catch (err) { console.error(err); } });
}

function update_(u) {
  const c = cache_(), seen = 'upd:' + u.update_id;
  if (c.get(seen)) return;
  c.put(seen, '1', 21600);
  const p = props_(), m = u.message, q = u.callback_query;
  const chat = m ? m.chat : q && q.message && q.message.chat;
  if (!chat || chat.type !== 'private') return;
  const text = m && m.text ? m.text.trim() : '';
  const code = p.getProperty('BIND_CODE');
  if (code && text === '/start ' + code) {
    p.setProperty('CHAT_ID', String(chat.id));
    p.deleteProperty('BIND_CODE');
    return say_(chat.id, 'أهلًا بيك. من دلوقتي أي حد يكتبلك من الموقع هيوصلك هنا.', menu_());
  }
  if (String(chat.id) !== p.getProperty('CHAT_ID')) return; // البوت ليك لوحدك
  if (q) { tg_('answerCallbackQuery', { callback_query_id: q.id }); return button_(chat.id, q.data || ''); }
  if (text) command_(chat.id, text);
}

function command_(chat, text) {
  const all = rows_('requests').reverse();
  switch (text) {
    case '/start': case 'المساعدة':
      return say_(chat, 'اختار من الأزرار تحت. ولو كتبت اسم أو إيميل أو كلمة، هدور عليها في كل الطلبات.', menu_());
    case 'الطلبات الجديدة': return list_(chat, 'new', 0);
    case 'كل الطلبات': return list_(chat, 'all', 0);
    case 'المتأجلة': return list_(chat, 'later', 0);
    case 'بحث بالاسم': return say_(chat, 'اكتب الاسم أو جزء منه.');
    case 'حسب السبب':
      return say_(chat, 'اختار السبب:', { inline_keyboard: Object.keys(REASONS).map((k) => [{ text: REASONS[k] + ' (' + all.filter((r) => r.reason === k).length + ')', callback_data: 'l:' + k + ':0' }]) });
    case 'إحصائيات': {
      const week = all.filter((r) => Date.now() - new Date(r.date) < 7 * 864e5), n = (list, s) => list.filter((r) => r.status === s).length;
      return say_(chat, '<b>آخر 7 أيام</b>\nوصل: ' + week.length + '\nاترد عليه: ' + n(week, 'done') + '\n\n<b>من البداية</b>\nوصل: ' + all.length + '\nجديد: ' + n(all, 'new') + '\nتم الرد: ' + n(all, 'done') + '\nمتأجل: ' + n(all, 'later'));
    }
    case 'افتح الشيت':
      return say_(chat, 'الشيت فيه كل الطلبات بالتفصيل.', { inline_keyboard: [[{ text: 'افتح الشيت', url: SpreadsheetApp.getActive().getUrl() }]] });
    default: {
      const w = text.toLowerCase(), hit = all.filter((r) => [r.name, r.email, r.message].some((x) => String(x).toLowerCase().includes(w)));
      if (!hit.length) return say_(chat, 'مالقتش حاجة بالكلمة دي.');
      if (hit.length === 1) return sendRequest_(chat, hit[0]);
      return say_(chat, 'لقيت ' + hit.length + (hit.length > 20 ? '، ودول آخر 20:' : ':'), { inline_keyboard: hit.slice(0, 20).map(line_) });
    }
  }
}

function button_(chat, data) {
  const [kind, id, extra] = data.split(':');
  if (kind === 'l') return list_(chat, id, Number(extra) || 0);
  const r = rows_('requests').find((x) => String(x.id) === id);
  if (!r) return say_(chat, 'الطلب ده مش موجود في الشيت.');
  if (kind === 'v') return sendRequest_(chat, r);
  if (kind === 's' && STATUS[extra]) {
    setField_(r.id, { status: extra, remind_at: '' });
    return say_(chat, 'تمام. ' + esc_(r.name) + ' بقى «' + STATUS[extra] + '».');
  }
  if (kind === 'r') {
    const at = new Date();
    at.setDate(at.getDate() + (Number(extra) || 1));
    at.setHours(10, 0, 0, 0);
    setField_(r.id, { status: 'later', remind_at: at });
    return say_(chat, 'هفكرك بـ ' + esc_(r.name) + ' يوم ' + when_(at) + '.');
  }
}

function list_(chat, filter, page) {
  const all = rows_('requests').reverse().filter((r) => filter === 'all' || r.status === filter || r.reason === filter);
  if (!all.length) return say_(chat, 'مفيش طلبات هنا.');
  const nav = [];
  if (page > 0) nav.push({ text: 'السابق', callback_data: 'l:' + filter + ':' + (page - 1) });
  if ((page + 1) * PAGE < all.length) nav.push({ text: 'التالي', callback_data: 'l:' + filter + ':' + (page + 1) });
  const title = filter === 'all' ? 'كل الطلبات' : STATUS[filter] || REASONS[filter];
  return say_(chat, '<b>' + title + '</b>: ' + all.length + '\nاضغط على أي واحد عشان تشوف تفاصيله.', {
    inline_keyboard: all.slice(page * PAGE, (page + 1) * PAGE).map(line_).concat(nav.length ? [nav] : []),
  });
}
const line_ = (r) => [{ text: r.name + '، ' + REASONS[r.reason] + '، ' + STATUS[r.status], callback_data: 'v:' + r.id }];

function sendRequest_(chat, r, title) {
  const id = r.id;
  return say_(chat, '<b>' + (title || 'طلب رقم ' + id) + '</b>\nالاسم: ' + esc_(r.name) + '\nالإيميل: ' + esc_(r.email) + '\nالسبب: ' + REASONS[r.reason] + '\nالحالة: ' + STATUS[r.status] + '\nالوقت: ' + when_(new Date(r.date)) + '\n\n' + esc_(r.message), {
    inline_keyboard: [
      [{ text: 'تم الرد', callback_data: 's:' + id + ':done' }, { text: 'رجّعه جديد', callback_data: 's:' + id + ':new' }],
      [{ text: 'فكّرني بكرة', callback_data: 'r:' + id + ':1' }, { text: 'فكّرني بعد 3 أيام', callback_data: 'r:' + id + ':3' }],
      [{ text: 'أرشفه', callback_data: 's:' + id + ':archived' }],
    ],
  });
}

/** بيشتغل كل ساعة ويفكّرك بالمتأجل اللي ميعاده جه. */
function remind() {
  const chat = props_().getProperty('CHAT_ID');
  if (!chat) return;
  rows_('requests').filter((r) => r.status === 'later' && r.remind_at && new Date(r.remind_at) <= new Date()).forEach((r) => {
    if (sendRequest_(chat, r, 'فاكر الطلب ده؟').ok) setField_(r.id, { remind_at: '' });
  });
}

const menu_ = () => ({ keyboard: MENU.map((r) => r.map((text) => ({ text }))), resize_keyboard: true, is_persistent: true });
const say_ = (chat_id, text, reply_markup) => tg_('sendMessage', Object.assign({ chat_id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }, reply_markup ? { reply_markup } : {}));

function tg_(method, payload) {
  const r = UrlFetchApp.fetch('https://api.telegram.org/bot' + props_().getProperty('BOT_TOKEN') + '/' + method, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true,
  });
  const out = JSON.parse(r.getContentText());
  if (!out.ok) console.error(method + ': ' + out.description);
  return out;
}

/* ---------- أدوات ---------- */

function tab_(k) {
  const ss = SpreadsheetApp.getActive();
  let t = ss.getSheetByName(NAMES[k]);
  if (!t) {
    t = ss.insertSheet(NAMES[k]);
    t.getRange(1, 1, 1, TABS[k].length).setValues([TABS[k]]).setFontWeight('bold');
    t.setFrozenRows(1);
  }
  return t;
}
function rows_(k) {
  const t = tab_(k), n = t.getLastRow() - 1;
  if (n < 1) return [];
  return t.getRange(2, 1, n, TABS[k].length).getValues().filter((v) => v.some((x) => x !== '')).map((v) => {
    const o = {};
    TABS[k].forEach((f, i) => { o[f] = v[i]; });
    return o;
  });
}
function write_(k, list) {
  const t = tab_(k), n = t.getLastRow() - 1;
  if (n > 0) t.getRange(2, 1, n, TABS[k].length).clearContent();
  if (list.length) t.getRange(2, 1, list.length, TABS[k].length).setValues(list.map((r) => TABS[k].map((f) => cell_(r[f]))));
}
function setField_(id, patch) {
  locked_(() => {
    const t = tab_('requests'), i = t.getRange(1, 1, t.getLastRow(), 1).getValues().findIndex((v, j) => j > 0 && String(v[0]) === String(id));
    if (i > 0) Object.keys(patch).forEach((k) => t.getRange(i + 1, TABS.requests.indexOf(k) + 1).setValue(cell_(patch[k])));
  });
}
/** علامة التنصيص بتخلي الشيت يعامل الكلام كنص، فمايتنفذش كمعادلة. */
const cell_ = (v) => (typeof v === 'string' && /^[=+\-@\t\r']/.test(v) ? "'" + v : v);
const str_ = (v, max) => String(v === undefined || v === null ? '' : v).trim().slice(0, max);
const esc_ = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const when_ = (d) => Utilities.formatDate(d, 'Asia/Riyadh', 'd/M/yyyy HH:mm');
const hash_ = (s) => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8));
const props_ = () => PropertiesService.getScriptProperties();
const cache_ = () => CacheService.getScriptCache();
const json_ = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function allow_(key, max, seconds) {
  const c = cache_(), n = Number(c.get('n:' + key) || 0);
  if (n >= max) return false;
  c.put('n:' + key, String(n + 1), seconds);
  return true;
}
function locked_(fn) {
  const l = LockService.getScriptLock();
  l.waitLock(20000);
  try { return fn(); } finally { SpreadsheetApp.flush(); l.releaseLock(); }
}
