'use client';
import { useEffect, useRef, useState } from 'react';
import type { Copy } from '@/content/copy';
import { API_URL, call, pick, safeUrl } from '@/lib/content';
import type { Content, Lang, LinkItem } from '@/lib/types';

type State = 'idle' | 'sending' | 'done' | 'fail' | 'limit';

export function Contact({ t, lang, content, links }: { t: Copy; lang: Lang; content: Content; links: LinkItem[] }) {
  const [state, setState] = useState<State>('idle');
  const [copied, setCopied] = useState(false);
  const opened = useRef(0);
  useEffect(() => { opened.current = Date.now(); }, []);
  const f = t.form;

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (!API_URL) {
      const reason = f.reasons[d.reason as keyof typeof f.reasons];
      location.href = `mailto:${content.email}?subject=${encodeURIComponent(reason)}&body=${encodeURIComponent(`${d.message}\n\n${d.name}\n${d.email}`)}`;
      return;
    }
    setState('sending');
    try {
      const r = await call({ a: 'contact', ...d, lang, ms: Date.now() - opened.current });
      if (r.ok) form.reset();
      setState(r.ok ? 'done' : r.error === 'limit' ? 'limit' : 'fail');
    } catch {
      setState('fail');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  return (
    <section className="in two" id="contact">
      <div>
        <h2>{t.contactTitle}</h2>
        <p className="soft sub">{t.contactSub}</p>
        <div className="mail glass"><a href={`mailto:${content.email}`} dir="ltr">{content.email}</a><button onClick={copy}>{copied ? t.copied : t.copy}</button></div>
        <div className="links">
          {links.map((l) => <a className="glass" key={l.url} href={safeUrl(l.url)} target="_blank" rel="noopener"><b>{pick(l, 'name', lang)}</b><small>{t.types[l.type] ?? t.types.other}</small></a>)}
        </div>
      </div>
      <form className="glass" onSubmit={send}>
        <label>{f.name}<input name="name" required maxLength={80} autoComplete="name" /></label>
        <label>{f.email}<input name="email" type="email" required maxLength={120} dir="ltr" autoComplete="email" /></label>
        <label>{f.reason}<select name="reason">{Object.entries(f.reasons).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>{f.message}<textarea name="message" rows={4} required maxLength={1500} /></label>
        <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button className="btn start" disabled={state === 'sending'}>{state === 'sending' ? f.sending : API_URL ? f.send : f.byMail}</button>
        <p className="note" role="status">{state === 'done' ? f.done : state === 'fail' ? f.fail : state === 'limit' ? f.limit : ''}</p>
      </form>
    </section>
  );
}
