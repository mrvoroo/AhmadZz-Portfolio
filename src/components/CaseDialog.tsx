'use client';
import { useEffect, useRef, useState } from 'react';
import type { Case, Copy, Step } from '@/content/copy';
import { pick, safeUrl } from '@/lib/content';
import type { Lang, Project } from '@/lib/types';

interface Props { t: Copy; lang: Lang; data: Case; project: Project; calm: boolean; onClose: () => void }

export function CaseDialog({ t, lang, data, project, calm, onClose }: Props) {
  const box = useRef<HTMLDialogElement>(null), title = useRef<HTMLHeadingElement>(null);
  const [i, setI] = useState(0);
  const step = data.steps[i], last = i === data.steps.length - 1;

  useEffect(() => {
    const d = box.current!;
    d.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; d.close(); };
  }, []);
  useEffect(() => { box.current?.scrollTo(0, 0); title.current?.focus({ preventScroll: true }); }, [i]);

  return (
    <dialog ref={box} onClose={onClose} onClick={(e) => { if (e.target === box.current) onClose(); }} aria-labelledby="case-title">
      <div className="dlg">
        <div className="dtop"><h3 id="case-title">{pick(project, 'name', lang)}</h3><button onClick={onClose}>{t.dialog.close}</button></div>
        <div className="dots" role="img" aria-label={t.dialog.step(i + 1, data.steps.length)}>{data.steps.map((_, j) => <i key={j} className={j <= i ? 'on' : ''} />)}</div>
        <div className="body">
          <h2 ref={title} tabIndex={-1}>{step.title}</h2>
          <Body key={i} step={step} t={t} lang={lang} project={project} calm={calm} />
        </div>
        <div className="dnav">
          <button className="btn alt" onClick={() => setI(i - 1)} style={{ visibility: i ? 'visible' : 'hidden' }}>{t.dialog.prev}</button>
          <button className="btn" onClick={() => (last ? onClose() : setI(i + 1))}>{last ? t.dialog.end : t.dialog.next}</button>
        </div>
      </div>
    </dialog>
  );
}

function Body({ step, t, lang, project, calm }: { step: Step; t: Copy; lang: Lang; project: Project; calm: boolean }) {
  switch (step.kind) {
    case 'about': {
      const url = safeUrl(project.url);
      return (<>
        <span className="tag">{t.status[project.status]}</span>
        <p>{pick(project, 'brief', lang)}</p>
        <h3>{t.features}</h3>
        <ul className="feat">{step.features.map((f) => <li key={f}>{f}</li>)}</ul>
        {url && <a className="btn alt start" href={url} target="_blank" rel="noopener">{t.visit}</a>}
      </>);
    }
    case 'text': return <p>{step.text}</p>;
    case 'quiz': return <Quiz step={step} t={t} calm={calm} />;
    case 'sim': return <Sim t={t} />;
    case 'lens': return <Lens views={step.views} />;
  }
}

function Quiz({ step, t, calm }: { step: Extract<Step, { kind: 'quiz' }>; t: Copy; calm: boolean }) {
  const [n, setN] = useState<number | null>(null);
  const reply = useRef<HTMLDivElement>(null);
  useEffect(() => { if (n !== null) reply.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }, [n, calm]);
  const a = n === null ? null : step.options[n], mine = n === step.mine;
  return (<>
    <span className="tag">{step.skill}</span>
    <p>{step.question}</p>
    <div className="opt">{step.options.map((x, j) => <button key={j} aria-pressed={j === n} onClick={() => setN(j)}>{x.text}</button>)}</div>
    <div aria-live="polite" ref={reply}>
      {a && (
        <div className="ans glass" key={n}>
          <h3>{mine && `${t.quiz.same} `}{a.verdict}</h3>
          <p><b>{t.quiz.gain}: </b>{a.gain}</p>
          <p><b>{t.quiz.cost}: </b>{a.cost}</p>
          <p><b>{mine ? t.quiz.settled : t.quiz.ask}: </b>{a.ask}</p>
          <p className="me"><b>{t.quiz.did}: </b>{step.did}</p>
        </div>
      )}
    </div>
  </>);
}

function Lens({ views }: { views: { name: string; text: string }[] }) {
  const [n, setN] = useState(0);
  return (<>
    <div className="row">{views.map((v, i) => <button key={v.name} className="btn alt" aria-pressed={i === n} onClick={() => setN(i)}>{v.name}</button>)}</div>
    <p aria-live="polite">{views[n].text}</p>
  </>);
}

function Sim({ t }: { t: Copy }) {
  const [s, set] = useState({ on: true, n: 1, queue: [] as string[], kitchen: [] as string[] });
  const order = (item: string) => set((x) => {
    const line = `${t.sim.order} ${x.n}: ${item}`;
    return x.on ? { ...x, n: x.n + 1, kitchen: [...x.kitchen, line] } : { ...x, n: x.n + 1, queue: [...x.queue, line] };
  });
  const toggle = () => set((x) => (x.on ? { ...x, on: false } : { ...x, on: true, kitchen: [...x.kitchen, ...x.queue], queue: [] }));
  return (<>
    <p>{t.sim.intro}</p>
    <div className="sim">
      <div><b>{t.sim.cashier}</b>{t.sim.items.map((i) => <button key={i} onClick={() => order(i)}>{i}</button>)}{s.queue.slice(-3).map((q) => <span className="wait" key={q}>{q}{t.dir === 'rtl' ? '، ' : ', '}{t.sim.waiting}</span>)}</div>
      <div aria-live="polite"><b>{t.sim.kitchen}</b>{s.kitchen.length ? s.kitchen.slice(-4).map((q) => <span key={q}>{q}</span>) : <span>{t.sim.empty}</span>}</div>
    </div>
    <button className="btn alt start" onClick={toggle}>{s.on ? t.sim.cut : t.sim.back}</button>
  </>);
}
