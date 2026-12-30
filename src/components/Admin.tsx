'use client';
import { useCallback, useEffect, useState } from 'react';
import { copy } from '@/content/copy';
import { defaults } from '@/content/defaults';
import { API_URL, BASE, call, isContent, safeImg, safeUrl } from '@/lib/content';
import type { About, Content, Fact, LinkItem, LinkType, Project, Status } from '@/lib/types';

const KEY = 'site-admin';
const TYPES = copy.ar.types, STATUS = copy.ar.status;
const CASES = new Set(copy.ar.cases.map((c) => c.id));
type ListKey = 'links' | 'projects' | 'facts' | 'about';

const blank: { [K in ListKey]: () => Content[K][number] } = {
  links: (): LinkItem => ({ type: 'social', name_ar: '', name_en: '', url: '', show: true }),
  projects: (): Project => ({ id: `p${Date.now()}`, name_ar: '', name_en: '', brief_ar: '', brief_en: '', url: '', status: 'trial', kind: 'normal', img: '', show: true }),
  facts: (): Fact => ({ value: '', text_ar: '', text_en: '', show: true }),
  about: (): About => ({ title_ar: '', title_en: '', text_ar: '', text_en: '', show: true }),
};

export function Admin() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setToken(sessionStorage.getItem(KEY)); } catch {} setReady(true); }, []);
  const keep = useCallback((t: string | null) => {
    setToken(t);
    try { if (t) sessionStorage.setItem(KEY, t); else sessionStorage.removeItem(KEY); } catch {}
  }, []);
  return (
    <>
      <div className="bg" />
      <main className="in">{!ready ? null : token ? <Editor token={token} leave={() => keep(null)} /> : <Login enter={keep} />}</main>
    </>
  );
}

function Login({ enter }: { enter: (t: string) => void }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    try {
      const r = await call<{ token: string }>({ a: 'login', pin: new FormData(e.currentTarget).get('pin') });
      if (r.ok) return enter(r.token);
      setMsg(r.error === 'locked' ? 'محاولات كتير غلط. جرّب بعد ربع ساعة.' : r.error === 'nopin' ? 'لسه ماحددتش رقم سري. حدده من قايمة البورتفوليو في الشيت.' : 'الرقم السري غلط.');
    } catch {
      setMsg('ماقدرتش أوصل للشيت. اتأكد من النت وجرّب تاني.');
    }
    setBusy(false);
  };
  return (
    <form className="glass login" onSubmit={go}>
      <h2>لوحة التحكم</h2>
      {API_URL ? (<>
        <label>الرقم السري<input name="pin" type="password" required autoComplete="current-password" dir="ltr" /></label>
        <button className="btn start" disabled={busy}>{busy ? 'لحظة…' : 'دخول'}</button>
        <p className="note" role="alert">{msg}</p>
      </>) : <p className="soft">اللوحة لسه ما اتربطتش بالشيت. خطوات الربط في ملف التشغيل.</p>}
    </form>
  );
}

function Editor({ token, leave }: { token: string; leave: () => void }) {
  const [d, setD] = useState<Content | null>(null);
  const [saved, setSaved] = useState('');
  const [rev, setRev] = useState(0);
  const [past, setPast] = useState<Content[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const dirty = !!d && JSON.stringify(d) !== saved;

  const load = useCallback(async () => {
    setMsg('');
    try {
      const r = await call<{ content: unknown; rev: number }>({ a: 'load', token });
      if (!r.ok) return r.error === 'auth' ? leave() : setMsg('الشيت رجّع خطأ. جرّب تاني.');
      const c = isContent(r.content) ? r.content : defaults;
      setD(c);
      setSaved(isContent(r.content) ? JSON.stringify(c) : '');
      setRev(r.rev);
      setPast([]);
    } catch {
      setMsg('ماقدرتش أوصل للشيت. اتأكد من النت وجرّب تاني.');
    }
  }, [token, leave]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!dirty) return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', stop);
    return () => removeEventListener('beforeunload', stop);
  }, [dirty]);

  if (!d) return <section><p>{msg || 'بحمّل بياناتك…'}</p>{msg && <button className="btn" onClick={load}>جرّب تاني</button>}</section>;

  const change = (next: Content) => { setPast((p) => [...p.slice(-60), d]); setD(next); setMsg(''); };
  const edit = <K extends ListKey>(k: K, i: number, patch: Partial<Content[K][number]>) =>
    change({ ...d, [k]: (d[k] as object[]).map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const add = (k: ListKey) => change({ ...d, [k]: [...d[k], blank[k]()] });
  const remove = (k: ListKey, i: number) => change({ ...d, [k]: (d[k] as object[]).filter((_, j) => j !== i) });
  const move = (k: ListKey, i: number, by: number) => {
    const list = [...d[k]] as object[];
    [list[i], list[i + by]] = [list[i + by], list[i]];
    change({ ...d, [k]: list });
  };

  const problems = [
    ...d.links.filter((l) => l.show && (!safeUrl(l.url) || !(l.name_ar || l.name_en))).map((l) => `لينك «${l.name_ar || l.name_en || 'من غير اسم'}» محتاج اسم ورابط يبدأ بـ https`),
    ...d.projects.filter((p) => !(p.name_ar || p.name_en) || (p.url && !safeUrl(p.url)) || (p.img && !safeImg(p.img))).map((p) => `مشروع «${p.name_ar || p.name_en || 'من غير اسم'}» فيه اسم ناقص أو رابط غلط`),
    ...(/^\S+@\S+\.\S+$/.test(d.email) ? [] : ['الإيميل مش مكتوب صح']),
  ];

  const save = async () => {
    setBusy(true);
    setMsg('');
    try {
      const r = await call<{ rev: number }>({ a: 'save', token, rev, content: d });
      if (r.ok) { setSaved(JSON.stringify(d)); setRev(r.rev); setMsg('اتحفظ. الموقع هيعرض الجديد مع أول فتحة.'); }
      else if (r.error === 'auth') setMsg('الجلسة انتهت. افتح اللوحة في تبويب تاني وادخل، وبعدها ارجع هنا واحفظ.');
      else setMsg(r.error === 'conflict' ? 'فيه تعديل تاني اتحفظ من جهاز تاني. حدّث الصفحة عشان تشوفه قبل ما تحفظ.' : 'ما اتحفظش. جرّب تاني.');
    } catch {
      setMsg('ما اتحفظش. اتأكد من النت، وتعديلاتك لسه هنا.');
    }
    setBusy(false);
  };

  const acts = (k: ListKey, i: number, name: string, fixed = false) => (
    <div className="acts">
      <label className="chk"><input type="checkbox" checked={d[k][i].show} onChange={(e) => edit(k, i, { show: e.target.checked })} />ظاهر في الموقع</label>
      <button onClick={() => move(k, i, -1)} disabled={!i} aria-label={`طلّع ${name}`}>فوق</button>
      <button onClick={() => move(k, i, 1)} disabled={i === d[k].length - 1} aria-label={`نزّل ${name}`}>تحت</button>
      {fixed ? <span className="soft">ليه دراسة حالة، فتقدر تخفيه بس</span> : <button onClick={() => remove(k, i)} aria-label={`امسح ${name}`}>امسح</button>}
    </div>
  );

  return (
    <section>
      <div className="dtop"><h1 style={{ fontSize: 34 }}>لوحة التحكم</h1><div className="row"><a className="btn alt" href={`${BASE}/`} target="_blank">افتح الموقع</a><button className="btn alt" onClick={leave}>خروج</button></div></div>

      <div className="glass panel"><h3>بياناتي</h3><div className="card">
        <T l="الإيميل" v={d.email} on={(email) => change({ ...d, email })} ltr />
        <T l="رقم الواتساب بالكود الدولي" v={d.whatsapp} on={(whatsapp) => change({ ...d, whatsapp })} ltr />
        <T l="رابط الصورة الشخصية" v={d.photo} on={(photo) => change({ ...d, photo })} ltr bad={!!d.photo && !safeImg(d.photo)} />
      </div></div>

      <div className="glass panel"><h3>اللينكات</h3>{d.links.map((l, i) => (
        <div className="card" key={i}>
          <label>النوع<select value={l.type} onChange={(e) => edit('links', i, { type: e.target.value as LinkType })}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <T l="الاسم بالعربي" v={l.name_ar} on={(name_ar) => edit('links', i, { name_ar })} />
          <T l="الاسم بالإنجليزي" v={l.name_en} on={(name_en) => edit('links', i, { name_en })} ltr />
          <T l="الرابط" v={l.url} on={(url) => edit('links', i, { url })} ltr bad={!!l.url && !safeUrl(l.url)} />
          {acts('links', i, l.name_ar)}
        </div>))}<button className="btn" onClick={() => add('links')}>ضيف لينك</button></div>

      <div className="glass panel"><h3>المشاريع</h3><p className="soft">المشروع اللي حالته «{STATUS.live}» بيتعد لوحده في رقم المنتجات.</p>{d.projects.map((p, i) => (
        <div className="card" key={p.id}>
          <T l="الاسم بالعربي" v={p.name_ar} on={(name_ar) => edit('projects', i, { name_ar })} />
          <T l="الاسم بالإنجليزي" v={p.name_en} on={(name_en) => edit('projects', i, { name_en })} ltr />
          <label>الحالة<select value={p.status} onChange={(e) => edit('projects', i, { status: e.target.value as Status })}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>المكان<select value={p.kind} onChange={(e) => edit('projects', i, { kind: e.target.value as Project['kind'] })}><option value="normal">قايمة الخبرة</option><option value="3d">قسم الـ 3D كمان</option></select></label>
          <T l="الوصف بالعربي" v={p.brief_ar} on={(brief_ar) => edit('projects', i, { brief_ar })} wide />
          <T l="الوصف بالإنجليزي" v={p.brief_en} on={(brief_en) => edit('projects', i, { brief_en })} wide ltr />
          <T l="الرابط" v={p.url} on={(url) => edit('projects', i, { url })} ltr bad={!!p.url && !safeUrl(p.url)} />
          {p.kind === '3d' && <T l="رابط الصورة" v={p.img} on={(img) => edit('projects', i, { img })} ltr bad={!!p.img && !safeImg(p.img)} />}
          {acts('projects', i, p.name_ar, CASES.has(p.id))}
        </div>))}<button className="btn" onClick={() => add('projects')}>ضيف مشروع</button></div>

      <div className="glass panel"><h3>الأرقام</h3>{d.facts.map((f, i) => (
        <div className="card" key={i}>
          <T l="الرقم" v={f.value} on={(value) => edit('facts', i, { value })} />
          <T l="الشرح بالعربي" v={f.text_ar} on={(text_ar) => edit('facts', i, { text_ar })} />
          <T l="الشرح بالإنجليزي" v={f.text_en} on={(text_en) => edit('facts', i, { text_en })} ltr />
          {acts('facts', i, f.text_ar)}
        </div>))}<button className="btn" onClick={() => add('facts')}>ضيف رقم</button></div>

      <div className="glass panel"><h3>عني</h3><p className="soft">قايمة المنتجات الشغالة بتظهر جوه أول عنصر.</p>{d.about.map((a, i) => (
        <div className="card" key={i}>
          <T l="العنوان بالعربي" v={a.title_ar} on={(title_ar) => edit('about', i, { title_ar })} />
          <T l="العنوان بالإنجليزي" v={a.title_en} on={(title_en) => edit('about', i, { title_en })} ltr />
          <T l="الكلام بالعربي" v={a.text_ar} on={(text_ar) => edit('about', i, { text_ar })} wide area />
          <T l="الكلام بالإنجليزي" v={a.text_en} on={(text_en) => edit('about', i, { text_en })} wide area ltr />
          {acts('about', i, a.title_ar)}
        </div>))}<button className="btn" onClick={() => add('about')}>ضيف قسم</button></div>

      <div className="glass savebar">
        <button className="btn" onClick={save} disabled={busy || !dirty || !!problems.length}>{busy ? 'بحفظ…' : 'احفظ'}</button>
        <button className="btn alt" disabled={!past.length} onClick={() => { setD(past[past.length - 1]); setPast(past.slice(0, -1)); }}>تراجع</button>
        <span role="status">{problems[0] ?? (msg || (dirty ? 'فيه تعديلات لسه ما اتحفظتش' : 'كل حاجة محفوظة'))}</span>
      </div>
    </section>
  );
}

function T({ l, v, on, ltr, wide, area, bad }: { l: string; v: string; on: (v: string) => void; ltr?: boolean; wide?: boolean; area?: boolean; bad?: boolean }) {
  const p = { value: v, dir: ltr ? 'ltr' : undefined, className: bad ? 'bad' : undefined, 'aria-invalid': bad || undefined } as const;
  return <label className={wide ? 'wide' : undefined}>{l}{area ? <textarea rows={4} {...p} onChange={(e) => on(e.target.value)} /> : <input {...p} onChange={(e) => on(e.target.value)} />}</label>;
}
