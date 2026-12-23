import { useEffect, useState } from 'react';

const LINKS = ['Skills', 'Projects', 'Writing', 'About', 'Contact'];

export default function Nav() {
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const check = () => setMoved(window.scrollY > 40);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  return (
    <nav className={`site-nav ${moved ? 'is-moved' : ''}`} aria-label="Main">
      <a className="nav-name" href="#top">Houdaifa Drahm</a>
      <ul>
        {LINKS.map(name => <li key={name} className={`nav-${name.toLowerCase()}`}><a href={`#${name.toLowerCase()}`}>{name}</a></li>)}
        <li><a href="/Houdaifa_Drahm_CV.pdf" target="_blank" rel="noopener">CV</a></li>
      </ul>
    </nav>
  );
}
