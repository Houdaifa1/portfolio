import { useEffect, useRef } from 'react';

// Calls step(seconds) on every frame while the demo is on screen.
export function useFrames(active, step) {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    if (!active) return undefined;
    let last = performance.now();
    let request = requestAnimationFrame(function tick(now) {
      request = requestAnimationFrame(tick);
      latest.current(Math.min(0.05, (now - last) / 1000));
      last = now;
    });
    return () => cancelAnimationFrame(request);
  }, [active]);
}

// Keeps a canvas as sharp as the screen it is on.
export function useSharpCanvas(canvas, onSize, most = 2) {
  const latest = useRef(onSize);
  latest.current = onSize;
  useEffect(() => {
    const element = canvas.current;
    const fit = () => {
      const { clientWidth, clientHeight } = element, ratio = Math.min(window.devicePixelRatio || 1, most);
      const width = Math.round(clientWidth * ratio), height = Math.round(clientHeight * ratio);
      if (!width || (element.width === width && element.height === height)) return;
      element.width = width;
      element.height = height;
      latest.current?.();
    };
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    fit();
    return () => observer.disconnect();
  }, [canvas, most]);
}

// Keyboard play works while the pointer is over the game or the game has focus,
// so arrow keys keep scrolling the page everywhere else.
export function useGameKeys(area, onKey) {
  const latest = useRef(onKey);
  latest.current = onKey;
  useEffect(() => {
    const element = area.current;
    let over = false;
    const enter = (e) => { if (e.pointerType === 'mouse') over = true; };
    const leave = () => { over = false; };
    const key = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const inside = over || element.contains(document.activeElement);
      if (e.type === 'keydown' && !inside) return;
      if (e.target.matches?.('input, textarea')) return;
      if (e.target.matches?.('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
      if (latest.current(e.key.length === 1 ? e.key.toLowerCase() : e.key, e.type === 'keydown') && inside) e.preventDefault();
    };
    element.addEventListener('pointerenter', enter);
    element.addEventListener('pointerleave', leave);
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    return () => {
      element.removeEventListener('pointerenter', enter);
      element.removeEventListener('pointerleave', leave);
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
    };
  }, [area]);
}
