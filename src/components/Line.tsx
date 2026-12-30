'use client';
import { useEffect, useRef, useState } from 'react';
import type { Copy } from '@/content/copy';

// Safari has no idle callback.
const HAS_IDLE = () => 'requestIdleCallback' in window;

/** The production line: five stages, played automatically until the visitor picks one. */
export function Line({ t, calm }: { t: Copy; calm: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [auto, setAuto] = useState(true);
  const now = useRef(0);
  now.current = stage;

  useEffect(() => {
    if (!auto) return;
    if (calm) { setStage(3); return; }
    const id = setInterval(() => { if (!document.hidden) setStage((s) => (s + 1) % 5); }, 3800);
    return () => clearInterval(id);
  }, [auto, calm]);

  useEffect(() => {
    let off = () => {};
    let gone = false;
    const start = () => import('@/lib/stage').then(({ mountStage }) => {
      if (gone || !box.current) return;
      off = mountStage(box.current, () => now.current, calm);
      box.current.dataset.ready = '';
    }).catch(() => { if (box.current) box.current.dataset.none = ''; }); // no WebGL: the stage text still tells the story
    // Words and controls first, 3D once the browser is free.
    const idle = HAS_IDLE() ? requestIdleCallback(start, { timeout: 1500 }) : window.setTimeout(start, 300);
    return () => { gone = true; HAS_IDLE() ? cancelIdleCallback(idle) : clearTimeout(idle); off(); };
  }, [calm]);

  return (
    <>
      <div className="stage" ref={box} role="img" aria-label={t.stageLabel} />
      <div className="in">
        <div className="glass line">
          <div className="steps">
            {t.stages.map(([name], i) => <button key={name} aria-pressed={i === stage} onClick={() => { setAuto(false); setStage(i); }}>{name}</button>)}
          </div>
          <p className="soft" aria-live={auto ? 'off' : 'polite'}>{t.stages[stage][1]}</p>
        </div>
      </div>
    </>
  );
}
