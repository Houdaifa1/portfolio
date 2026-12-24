import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { projects } from '../data/projects';
import { space } from '../space/current';

const COUNT = projects.length;
// On an upright phone the circle is seen from higher up.
const upright = ({ clientWidth: width, clientHeight: height }) => width < 700 && height > width * .7;
const wrap = v => ((v % COUNT) + COUNT) % COUNT;
// The shortest way around the circle, from -COUNT / 2 to COUNT / 2.
const nearest = v => wrap(v + COUNT / 2) - COUNT / 2;

function Arrow({ back }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={back ? 'M14.5 5.5L8 12l6.5 6.5' : 'M9.5 5.5L16 12l-6.5 6.5'} /></svg>;
}

// The projects circle the black hole. Drag, swipe, scroll sideways or use the arrows to turn them.
export default function Orbit({ onOpen, onNear, api }) {
  const ring = useRef(null), slides = useRef([]);
  const state = useRef({ at: 0, to: 0, speed: 0, pull: 9.5, request: 0, drag: null });
  const [front, setFront] = useState(0);

  const layout = () => {
    const { clientWidth: width, clientHeight: height } = ring.current;
    const at = state.current.at, tall = upright(ring.current);
    const reach = tall ? width * .72 : Math.min(width * .45, 1040);
    slides.current.forEach((slide, i) => {
      const angle = nearest(i - at) / COUNT * Math.PI * 2;
      const depth = (1 - Math.cos(angle)) / 2; // 0 in front, 1 behind the hole
      const scale = 1 / (1 + (tall ? 2.7 : 2.5) * depth ** .75);
      const x = Math.sin(angle) * reach * (1 - depth * .42);
      const y = height * (tall ? .74 : .68) - depth ** .8 * height * (tall ? .66 : .6);
      const dim = 1 - .62 * depth ** .6;
      slide.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(4)})`;
      slide.style.zIndex = Math.round((1 - depth) * 100);
      slide.firstChild.style.opacity = dim.toFixed(3);
    });
    setFront(wrap(Math.round(at)));
  };

  const run = () => {
    const s = state.current;
    if (s.request) return;
    let last = performance.now();
    s.request = requestAnimationFrame(function step(now) {
      const dt = Math.min(.032, (now - last) / 1000), before = s.at;
      last = now;
      if (s.drag === null) {
        // A spring without bounce. It keeps the speed of the hand.
        s.speed += ((s.to - s.at) * s.pull ** 2 - s.speed * 2 * s.pull) * dt;
        s.at += s.speed * dt;
        if (Math.abs(s.to - s.at) < .001 && Math.abs(s.speed) < .01) { s.at = s.to; s.speed = 0; }
      }
      space.current?.turn((s.at - before) * -.12);
      layout();
      s.request = s.drag === null && s.at === s.to ? 0 : requestAnimationFrame(step);
    });
  };

  const go = (index, now) => {
    const s = state.current;
    s.to = s.at + nearest(index - s.at);
    // A long way around takes a little longer, so that the eye can follow.
    s.pull = Math.abs(s.to - s.at) > 1.5 ? 6.5 : 9.5;
    if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) { s.at = s.to; s.speed = 0; layout(); } else run();
  };
  const turn = by => go(Math.round(state.current.to) + by);

  useImperativeHandle(api, () => ({
    go, slides: () => slides.current, focus: i => slides.current[i].focus({ preventScroll: true }),
  }));

  useEffect(() => {
    const element = ring.current, s = state.current;
    const step = () => Math.max(150, element.clientWidth * (upright(element) ? .5 : .19));
    let moved = 0, x = 0, time = 0, wheel = 0, captured = false;

    const down = (e) => {
      if (e.button) return;
      s.drag = e.pointerId; moved = 0; x = e.clientX; time = e.timeStamp; s.speed = 0; captured = false;
      run();
    };
    const move = (e) => {
      if (s.drag !== e.pointerId) return;
      const by = -(e.clientX - x) / step(), dt = Math.max(1, e.timeStamp - time) / 1000;
      moved += Math.abs(e.clientX - x);
      x = e.clientX; time = e.timeStamp;
      s.at += by;
      s.speed = s.speed * .6 + by / dt * .4;
      if (moved > 6 && !captured) { captured = true; element.setPointerCapture(e.pointerId); }
    };
    const up = (e) => {
      if (s.drag !== e.pointerId) return;
      s.drag = null;
      if (e.timeStamp - time > 90) s.speed = 0;
      s.speed = Math.max(-14, Math.min(14, s.speed));
      s.to = Math.round(s.at + s.speed * .16);
      s.pull = 9.5;
      run();
      setTimeout(() => { moved = 0; });
    };
    // A drag that ends on a slide does not open it.
    const click = (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } };
    const sideways = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.to = s.at + e.deltaX / step() * 1.1;
      s.at = s.to; s.speed = 0;
      run();
      clearTimeout(wheel);
      wheel = setTimeout(() => { s.to = Math.round(s.at); run(); }, 90);
    };
    const size = new ResizeObserver(layout);
    size.observe(element);
    layout();
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('click', click, true);
    element.addEventListener('wheel', sideways, { passive: false });
    return () => {
      cancelAnimationFrame(s.request);
      s.request = 0;
      clearTimeout(wheel);
      size.disconnect();
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      element.removeEventListener('click', click, true);
      element.removeEventListener('wheel', sideways);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { onNear(projects[front].id); }, [front, onNear]);

  const key = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    turn(by);
  };
  const open = (e, id) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpen(id);
  };
  // The project in front opens. Any other one first comes to the front.
  const pick = (e, i) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (Math.abs(nearest(i - state.current.at)) < .5) { open(e, projects[i].id); return; }
    e.preventDefault();
    // The second half of a double click lands on whatever has moved there.
    if (e.detail < 2) go(i);
  };
  const { id, name, line } = projects[front];

  return (
    <div className="orbit" onKeyDown={key}>
      <div ref={ring} className="orbit-ring">
        {projects.map((project, i) => (
          <a key={project.id} ref={(node) => { slides.current[i] = node; }} className="slide" href={`#${project.id}`} draggable="false"
            tabIndex={i === front ? 0 : -1} aria-label={i === front ? `Open ${project.name}` : `Bring ${project.name} to the front`} title={i === front ? undefined : project.name} onPointerEnter={() => onNear(project.id)} onPointerDown={() => onNear(project.id)} onClick={e => pick(e, i)}>
            <img src={`/work/slides/${project.id}.webp?v=2`} srcSet={`/work/slides/small/${project.id}.webp?v=2 720w, /work/slides/${project.id}.webp?v=2 1120w`} sizes="(max-width: 780px) 58vw, 880px" alt={`${project.name}: ${project.line}`} width="1120" height="700" loading="lazy" decoding="async" draggable="false" />
            {i === front && <span className="slide-open" aria-hidden="true">{project.action ?? 'Open'}</span>}
          </a>
        ))}
      </div>
      <div className="orbit-caption">
        <button type="button" className="round-button" aria-label="Previous project" onClick={() => turn(-1)}><Arrow back /></button>
        <a href={`#${id}`} onClick={e => open(e, id)}>
          <strong>{name}</strong>
          <span>{line}</span>
        </a>
        <button type="button" className="round-button" aria-label="Next project" onClick={() => turn(1)}><Arrow /></button>
      </div>
      <ul className="orbit-names">
        {projects.map((project, i) => (
          <li key={project.id}><button type="button" aria-current={i === front || undefined} onClick={() => go(i)}>{project.name}</button></li>
        ))}
      </ul>
    </div>
  );
}
