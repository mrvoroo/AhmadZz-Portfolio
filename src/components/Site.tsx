'use client';
import { useEffect, useRef, useState } from 'react';
import { copy, type Case } from '@/content/copy';
import { BASE, liveProjects, pick, safeImg, safeUrl } from '@/lib/content';
import type { Lang } from '@/lib/types';
import { CaseDialog } from './CaseDialog';
import { Contact } from './Contact';
import { useCalm, useContent } from './hooks';
import { Line } from './Line';
import { WhatsApp } from './icons';

const ext = { target: '_blank', rel: 'noopener' };

export function Site({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const c = useContent();
  const calm = useCalm();
  const glow = useRef<HTMLDivElement>(null);
  const [openCase, setOpen] = useState<Case | null>(null);

  useEffect(() => {
    if (calm || !matchMedia('(hover: hover)').matches) return;
    let x = innerWidth * 0.7, y = 200, a = x, b = y, id = 0;
    const draw = () => {
      a += (x - a) * 0.07; b += (y - b) * 0.07;
      if (glow.current) glow.current.style.transform = `translate3d(${a}px,${b}px,0)`;
      id = Math.abs(x - a) + Math.abs(y - b) > 0.5 ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(draw); };
    addEventListener('pointermove', move, { passive: true });
    draw();
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(id); };
  }, [calm]);

  useEffect(() => {
    if (calm) return;
    let off = () => {};
    let gone = false;
    import('lenis').then(({ default: Lenis }) => {
      if (gone) return;
      const lenis = new Lenis({ autoRaf: true, prevent: (n) => !!n.closest('dialog') });
      off = () => lenis.destroy();
    });
    return () => { gone = true; off(); };
  }, [calm]);

  const live = liveProjects(c);
  const links = c.links.filter((l) => l.show && safeUrl(l.url));
  const linkedin = links.find((l) => /linkedin\.com/.test(l.url));
  const project = (id: string) => c.projects.find((p) => p.id === id && p.show);
  const cases = t.cases.filter((k) => project(k.id));
  const lab = c.projects.filter((p) => p.show && p.kind === '3d');
  const photo = safeImg(c.photo);

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <div className="bg" />
      <div className="glow" ref={glow} />
      <header className="bar glass">
        <nav>
          <a href="#work">{t.nav.cases}</a><a href="#about">{t.nav.about}</a><a href="#contact">{t.nav.contact}</a>
        </nav>
        <a className="lang" href={BASE + t.other.href} lang={t.other.lang} hrefLang={t.other.lang}>{t.other.label}</a>
      </header>
      <main id="main">
        <div className="in hero">
          <div>
            <h1>{t.h1[0]}<br />{t.h1[1]}</h1>
            <p className="soft">{t.intro}</p>
            <div className="row">
              <a className="btn" href="#work">{t.see}</a>
              {linkedin && <a className="btn alt" href={safeUrl(linkedin.url)} {...ext}>{pick(linkedin, 'name', lang)}</a>}
            </div>
          </div>
          {photo && <img className="photo glass" src={photo} alt={t.footer} width={220} height={260} />}
        </div>
        <Line t={t} calm={calm} />
        <section className="in">
          <div className="facts">
            <div className="glass"><b>{live.length}</b><span>{t.count(live.length)}</span></div>
            {c.facts.filter((f) => f.show).map((f, i) => <div className="glass" key={i}><b>{f.value}</b><span>{pick(f, 'text', lang)}</span></div>)}
          </div>
        </section>
        <section className="in" id="work">
          <h2>{t.casesTitle}</h2>
          <p className="soft sub">{t.casesSub}</p>
          <div className="cases glass">
            {cases.map((k) => (
              <button key={k.id} onClick={() => setOpen(k)} aria-haspopup="dialog">
                <h3>{pick(project(k.id)!, 'name', lang)}</h3><span className="soft">{k.hook}</span><i>{t.open}</i>
              </button>
            ))}
          </div>
        </section>
        {lab.length > 0 && (
          <section className="in">
            <h2>{t.labTitle}</h2>
            <div className="lab">
              {lab.map((p) => {
                const url = safeUrl(p.url), img = safeImg(p.img);
                const inner = (<>
                  {img && <img src={img} alt="" loading="lazy" width={940} height={529} />}
                  <h3>{pick(p, 'name', lang)}</h3><p className="soft">{pick(p, 'brief', lang)}</p>{url && <b>{t.visit}</b>}
                </>);
                return url ? <a className="glass" key={p.id} href={url} {...ext}>{inner}</a> : <div className="glass" key={p.id}>{inner}</div>;
              })}
            </div>
          </section>
        )}
        <section className="in" id="about">
          <h2>{t.aboutTitle}</h2>
          <div className="glass about">
            {c.about.filter((a) => a.show).map((a, i) => (
              <details key={i} open={i === 0}>
                <summary>{pick(a, 'title', lang)}</summary>
                <div>
                  {i === 0 && live.length > 0 && (<>
                    {t.liveTitle(live.length)}
                    <div className="live">{live.map((p) => {
                      const url = safeUrl(p.url), n = pick(p, 'name', lang);
                      return url ? <a key={p.id} href={url} {...ext}>{n}</a> : <span key={p.id}>{n}</span>;
                    })}</div>
                  </>)}
                  {pick(a, 'text', lang)}
                </div>
              </details>
            ))}
          </div>
        </section>
        <Contact t={t} lang={lang} content={c} links={links} />
      </main>
      <footer className="in soft">{t.footer}</footer>
      {c.whatsapp && <a className="wa" href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`} {...ext} aria-label={t.whatsapp}><WhatsApp /></a>}
      {openCase && project(openCase.id) && <CaseDialog key={openCase.id} t={t} lang={lang} data={openCase} project={project(openCase.id)!} calm={calm} onClose={() => setOpen(null)} />}
    </>
  );
}
