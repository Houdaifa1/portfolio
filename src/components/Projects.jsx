import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { projects } from '../data/projects';
import { space } from '../space/current';
import Orbit from './Orbit';

const LOAD = {
  netpong: () => import('./games/NetpongGallery'),
  crochet: () => import('./games/CrochetFilm'),
  rotavise: () => import('./games/RotaviseFilm'),
  minishell: () => import('./games/MinishellGame'),
  inception: () => import('./games/DockerGame'),
  philosophers: () => import('./games/PhilosophersGame'),
  webserv: () => import('./games/WebservGame'),
  pushswap: () => import('./games/PushSwapGame'),
  solong: () => import('./games/SoLongGame'),
  cub3d: () => import('./games/Cub3DGame'),
  netpractice: () => import('./games/NetPracticeGame'),
};
const DEMOS = Object.fromEntries(Object.entries(LOAD).map(([name, load]) => [name, lazy(load)]));
const indexOf = id => projects.findIndex(project => project.id === id);
const after = ms => new Promise(done => setTimeout(done, ms));
const inHash = () => { const id = location.hash.slice(1); return indexOf(id) < 0 ? null : id; };

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path fillRule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function Project({ project, open, active, onClose }) {
  const { id, demo, name, tags, text, live, page, repo, repos, image, alt, room } = project;
  const Demo = DEMOS[demo];

  return (
    <article id={id} className={`project ${demo || image ? '' : 'is-text'}`} aria-labelledby={`${id}-name`} hidden={!open} tabIndex={-1}>
      <button type="button" className="project-close" aria-label="Close, back to all projects" onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11m0-11l-11 11" /></svg></button>
      <div className="project-lead">
        <h3 id={`${id}-name`}>{name}</h3>
        <p>{text}</p>
      </div>
      {demo && (
        <div className="project-demo" style={{ '--wide': `${room[0]}px`, '--tall': `${room[1]}px` }}>
          {open && <Suspense fallback={null}><Demo active={active} /></Suspense>}
        </div>
      )}
      {image && <a className="project-shot" href={live} aria-label={`Open ${name}`}><img src={image} alt={alt} width="1280" height="800" loading="lazy" /></a>}
      <div className="project-more">
        <p className="project-tags">{tags.join(', ')}</p>
        <p className="project-links">
          {live && <a className="button" href={live}>Visit the site</a>}
          {repo && <a className={live ? 'button is-quiet' : 'button'} href={repo} aria-label={`${name} source code on GitHub`}><GitHubIcon />Source code</a>}
          {page && <a className="text-link" href={page} aria-label={`How ${name} works`}>How it works</a>}
        </p>
        {repos && (
          <ul className="project-repos" aria-label="Repositories">
            {repos.map(({ label, href }) => <li key={label}><a href={href}>{label}</a></li>)}
          </ul>
        )}
      </div>
    </article>
  );
}

export default function Projects() {
  const dialog = useRef(null), page = useRef(null), orbit = useRef(null), section = useRef(null);
  const turn = useRef(0), shown = useRef(null);
  const [current, setCurrent] = useState(null);
  const [active, setActive] = useState(false);

  // Waits until the demo of a project is really on the page, but never for long.
  const mounted = async (id) => {
    const { demo } = projects[indexOf(id)];
    if (!demo) return;
    await Promise.race([LOAD[demo](), after(400)]).catch(() => {});
    const inner = document.getElementById(id).querySelector('.project-demo');
    for (let i = 0; i < 25 && !inner.firstElementChild; i++) await after(16);
  };

  // Shows one project, or none. A new call takes over from the one before it, wherever that was.
  // Only opacity and transform change, so the graphics card does it alone and nothing waits.
  const show = useCallback(async (id) => {
    const before = shown.current, box = dialog.current, root = document.documentElement;
    if (before === id) return;
    const ticket = ++turn.current, late = () => turn.current !== ticket;
    shown.current = id;
    setActive(false);
    if (id && !box.open) {
      root.style.setProperty('--bar', `${innerWidth - root.clientWidth}px`);
      // Browsers from before 2022 have no dialogs. They get the same page, only simpler.
      if (box.showModal) box.showModal();
      else box.setAttribute('open', '');
    }
    box.classList.remove('is-shown');
    root.classList.toggle('in-project', Boolean(id));
    root.classList.remove('is-settled');
    if (before) await after(120);
    if (late()) return;

    if (!id) {
      setCurrent(null);
      if (box.close) box.close();
      else box.removeAttribute('open');
      orbit.current.focus(indexOf(before));
      return;
    }
    setCurrent(id);
    await mounted(id);
    if (late()) return;
    orbit.current.go(indexOf(id), true);
    page.current.scrollTop = 0;
    setActive(true);
    // The first picture of the demo is drawn before it is shown.
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    if (late()) return;
    box.classList.add('is-shown');
    document.getElementById(id).focus({ preventScroll: true });
    await after(320);
    if (!late()) root.classList.add('is-settled');
  }, []);

  const open = useCallback((id) => {
    const inside = history.state?.project;
    history[inside ? 'replaceState' : 'pushState']({ project: true }, '', `#${id}`);
    show(id);
  }, [show]);

  const close = useCallback(() => {
    // The browser's back button does the same thing.
    if (history.state?.project) history.back();
    else { history.replaceState(null, '', '#projects'); show(null); }
  }, [show]);

  useEffect(() => {
    const follow = () => show(inHash());
    // After a tap or a click, no ring is drawn around the slide that gets the focus back.
    const hand = e => document.documentElement.classList.toggle('by-hand', e.type === 'pointerdown');
    addEventListener('popstate', follow);
    addEventListener('pointerdown', hand, true);
    addEventListener('keydown', hand, true);
    if (inHash()) {
      section.current.scrollIntoView({ behavior: 'instant' });
      follow();
    }
    return () => {
      removeEventListener('pointerdown', hand, true);
      removeEventListener('keydown', hand, true);
      removeEventListener('popstate', follow);
    };
  }, [show]);

  // The demo of the project in front, or under the pointer, is loaded before it is asked for.
  const prepare = useCallback((id) => { if (space.current?.on) LOAD[projects[indexOf(id)].demo]?.().catch(() => {}); }, []);

  const beside = by => projects[(indexOf(current) + by + projects.length) % projects.length];

  return (
    <section ref={section} id="projects" className="projects">
      <h2>Projects</h2>
      <Orbit api={orbit} onOpen={open} onNear={prepare} />
      <dialog ref={dialog} className="projects-open" aria-label="Project" onCancel={(e) => { e.preventDefault(); close(); }}
        onClick={(e) => { if (e.target === page.current) close(); }}>
        {current && (
          <div className="projects-bar">
            <button type="button" aria-label={`Previous project, ${beside(-1).name}`} onClick={() => open(beside(-1).id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" /></svg><span>{beside(-1).name}</span>
            </button>
            {/* The black hole itself, small and above the project. */}
            <button type="button" className="projects-close" onClick={close} onPointerEnter={() => space.current?.call(true)} onPointerLeave={() => space.current?.call(false)}>All projects</button>
            <button type="button" aria-label={`Next project, ${beside(1).name}`} onClick={() => open(beside(1).id)}>
              <span>{beside(1).name}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5" /></svg>
            </button>
          </div>
        )}
        <div ref={page} className="projects-page">
          {projects.map(project => <Project key={project.id} project={project} open={current === project.id} active={active && current === project.id} onClose={close} />)}
        </div>
      </dialog>
    </section>
  );
}
