// بيشغّل سيرفر Apps Script على شيت وهمي في الذاكرة.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const code = readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8');

function boot() {
  const sheets = {}, props = {}, cache = {}, mails = [], tg = [];
  const strip = (v) => (typeof v === 'string' && v[0] === "'" ? v.slice(1) : v);
  const raw = [];
  const sheet = () => {
    const d = [];
    return {
      d, getLastRow: () => d.length, setFrozenRows() {}, deleteRow: (r) => d.splice(r - 1, 1),
      appendRow: (r) => { raw.push(r); d.push(r.map(strip)); },
      getRange: (r, c, n = 1, w = 1) => {
        const range = {
          getValues: () => Array.from({ length: n }, (_, i) => Array.from({ length: w }, (_, j) => d[r - 1 + i]?.[c - 1 + j] ?? '')),
          setValues: (v) => { v.forEach((row, i) => { d[r - 1 + i] ??= []; row.forEach((x, j) => { d[r - 1 + i][c - 1 + j] = strip(x); }); }); return range; },
          setValue: (v) => range.setValues([[v]]), setFontWeight: () => range,
          clearContent: () => { d.length = Math.min(d.length, r - 1); },
        };
        return range;
      },
    };
  };
  const store = { getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, setProperties: (o) => Object.assign(props, o), deleteProperty: (k) => delete props[k] };
  const ctx = vm.createContext({
    console: { error() {}, log() {} },
    SpreadsheetApp: { flush() {}, getActive: () => ({ getSheetByName: (n) => sheets[n] ?? null, insertSheet: (n) => (sheets[n] = sheet()), getUrl: () => 'https://sheet' }) },
    PropertiesService: { getScriptProperties: () => store },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove: (k) => delete cache[k] }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: (t) => ({ setMimeType: () => t }) },
    MailApp: { sendEmail: (m) => mails.push(m), getRemainingDailyQuota: () => 50 },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'owner@example.com' }) },
    UrlFetchApp: { fetch: (url, o) => { tg.push({ method: url.split('/').pop(), ...JSON.parse(o.payload) }); return { getContentText: () => '{"ok":true,"result":[]}' }; } },
    Utilities: { getUuid: randomUUID, DigestAlgorithm: {}, Charset: {}, computeDigest: (_, s) => createHash('sha256').update(s).digest(), base64Encode: (b) => b.toString('base64'), formatDate: (d) => d.toISOString() },
  });
  vm.runInContext(code, ctx);
  const post = (body, k) => JSON.parse(ctx.doPost({ parameter: k === undefined ? {} : { k }, postData: { contents: JSON.stringify(body) } }));
  const pin = (p) => { props.PIN_SALT = 's'; props.PIN_HASH = createHash('sha256').update('s' + p).digest('base64'); };
  return { ctx, post, sheets, props, cache, mails, tg, raw, pin, get: (a) => JSON.parse(ctx.doGet({ parameter: { a } })) };
}
const msg = (o = {}) => ({ a: 'contact', name: 'سارة', email: 'sara@example.com', reason: 'job', message: 'أهلًا', lang: 'ar', ms: 9000, ...o });
const content = (o = {}) => ({ email: 'a@b.co', whatsapp: '+966 5', photo: '', links: [{ type: 'social', name_ar: 'س', name_en: '', url: 'https://x.co', show: true }], projects: [], facts: [], about: [], ...o });

test('a message is stored, mailed both ways and sent to the bot', () => {
  const s = boot();
  s.props.CHAT_ID = '7';
  assert.equal(s.post(msg()).ok, true);
  const row = [...s.sheets['الطلبات'].d[1]];
  assert.deepEqual([row[0], ...row.slice(2, 8)], [1, 'سارة', 'sara@example.com', 'job', 'أهلًا', 'ar', 'new']);
  assert.equal(s.mails.length, 2);
  assert.equal(s.mails[0].replyTo, 'sara@example.com');
  assert.match(s.mails[1].body, /م\. أحمد اشرف وصلته رسالتك/);
  assert.match(s.tg[0].text, /طلب جديد/);
});
test('the confirmation follows the site language', () => {
  const s = boot();
  s.post(msg({ lang: 'en', name: 'Sara' }));
  assert.match(s.mails[1].body, /^Hi Sara,\n\nEng\. Ahmad Ashraf has received your message/);
});
test('the confirmation never carries an advert in the name', () => {
  const s = boot();
  s.post(msg({ name: 'Win at spam.com' }));
  assert.doesNotMatch(s.mails[1].body + s.mails[1].htmlBody, /spam/);
});
test('bad input, bots and floods are refused', () => {
  const s = boot();
  assert.equal(s.post(msg({ email: 'x' })).error, 'invalid');
  assert.equal(s.post(msg({ email: 'a@b.co,c@d.co' })).error, 'invalid');
  assert.equal(s.post(msg({ ms: 10 })).error, 'fast');
  assert.equal(s.post(msg({ website: 'x' })).ok, true);
  assert.equal(s.mails.length, 0);
  for (let i = 0; i < 3; i++) assert.equal(s.post(msg()).ok, true);
  assert.equal(s.post(msg()).error, 'limit');
  assert.equal(s.post({ a: 'constructor' }).error, 'invalid');
});
test('formulas are stored as text', () => {
  const s = boot();
  s.post(msg({ message: '=IMPORTXML("https://x")' }));
  assert.equal(s.raw[0][5][0], "'");
});
test('the panel needs the PIN and locks after five misses', () => {
  const s = boot();
  assert.equal(s.post({ a: 'login', pin: '1' }).error, 'nopin');
  s.pin('123456');
  assert.equal(s.post({ a: 'save', token: 'x', rev: 0, content: content() }).error, 'auth');
  for (let i = 0; i < 5; i++) assert.equal(s.post({ a: 'login', pin: 'no' }).error, 'pin');
  assert.equal(s.post({ a: 'login', pin: '123456' }).error, 'locked');
});
test('saving round-trips, drops unsafe links and hides hidden items', () => {
  const s = boot();
  s.pin('123456');
  assert.equal(s.get('content').content, null);
  const { token } = s.post({ a: 'login', pin: '123456' });
  const links = [{ type: 'cv', name_ar: 'أ', name_en: '', url: 'javascript:alert(1)', show: true }, { type: 'cv', name_ar: 'سر', name_en: '', url: 'https://y.co', show: false }];
  assert.deepEqual(s.post({ a: 'save', token, rev: 0, content: content({ links }) }), { ok: true, rev: 1 });
  const open = s.get('content').content;
  assert.equal(open.links.length, 1);
  assert.equal(open.links[0].url, '');
  assert.equal(open.whatsapp, '9665');
  assert.equal(s.post({ a: 'load', token }).content.links.length, 2);
  assert.equal(s.post({ a: 'save', token, rev: 0, content: content() }).error, 'conflict');
  assert.equal(s.post({ a: 'save', token, rev: 1, content: content({ links: [] }) }).ok, true);
  assert.equal(s.get('content').content.links.length, 0);
});
test('the bot answers its owner only, and every button works', () => {
  const s = boot();
  Object.assign(s.props, { BIND_CODE: 'abc', WEBHOOK_KEY: 'k' });
  let id = 0;
  const say = (text, chat = 7) => s.post({ update_id: ++id, message: { chat: { id: chat, type: 'private' }, text } }, 'k');
  const tap = (data) => s.post({ update_id: ++id, callback_query: { id: 'q', data, message: { chat: { id: 7, type: 'private' } } } }, 'k');
  assert.equal(s.post({ update_id: 99 }, 'wrong').error, 'auth');
  say('كل الطلبات');
  assert.equal(s.tg.length, 0);
  say('/start abc');
  assert.equal(s.props.CHAT_ID, '7');
  say('/start abc', 8);
  assert.equal(s.props.CHAT_ID, '7');
  s.post(msg());
  s.post(msg({ name: 'خالد', email: 'k@example.com', reason: 'consult' }));
  const last = () => s.tg.at(-1);
  for (const row of vm.runInContext('MENU', s.ctx)) for (const b of row) { const n = s.tg.length; say(b); assert.equal(s.tg.length, n + 1, b); }
  say('خالد');
  assert.match(last().text, /k@example\.com/);
  const buttons = last().reply_markup.inline_keyboard.flat();
  assert.equal(buttons.length, 5);
  for (const b of buttons) { assert.ok(b.callback_data.length <= 64); tap(b.callback_data); }
  assert.equal(s.sheets['الطلبات'].d[2][7], 'archived');
  tap('r:1:1');
  assert.equal(s.sheets['الطلبات'].d[1][7], 'later');
  s.sheets['الطلبات'].d[1][8] = new Date(0);
  s.ctx.remind();
  assert.match(last().text, /فاكر الطلب ده/);
  const n = s.tg.length;
  s.ctx.remind();
  assert.equal(s.tg.length, n);
  tap('l:job:0');
  assert.match(last().text, /فرصة وظيفية/);
});
