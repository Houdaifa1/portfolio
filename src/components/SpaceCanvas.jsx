import { useEffect, useRef } from 'react';
import { space } from '../space/current';

export default function SpaceCanvas() {
  const canvas = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    // A picture takes over where the black hole cannot run or should not move.
    const settle = () => {
      space.current?.stop();
      space.current = null;
      document.documentElement.classList.add('no-hole');
    };
    // A phone may take the graphics away while another app is open. They start again when it gives them back.
    const element = canvas.current;
    const lost = (e) => { if (space.current) { e.preventDefault(); space.current.stop(true); space.current = null; } };
    const back = () => start();
    element.addEventListener('webglcontextlost', lost);
    element.addEventListener('webglcontextrestored', back);
    const start = () => {
      if (still.matches) return settle();
      return import('../space/engine').then(({ startSpace }) => {
        if (cancelled) return;
        space.current = startSpace(canvas.current, settle);
        if (!space.current) settle();
      }).catch(settle);
    };
    // The text is on screen first, the sky follows.
    const idle = window.requestIdleCallback ?? (run => setTimeout(run, 200));
    const wait = () => idle(start, { timeout: 1200 });
    if (document.readyState === 'complete') wait();
    else window.addEventListener('load', wait, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', wait);
      element.removeEventListener('webglcontextlost', lost);
      element.removeEventListener('webglcontextrestored', back);
      space.current?.stop();
      space.current = null;
    };
  }, []);

  return <canvas ref={canvas} className="space" aria-hidden="true" />;
}
