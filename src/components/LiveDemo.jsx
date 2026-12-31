import { useEffect, useState } from 'react';

// The demo of a project page. It rests while it is not on the screen.
export default function LiveDemo({ Demo, box }) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) { setActive(true); return undefined; }
    const watch = new IntersectionObserver(([entry]) => { setActive(entry.isIntersecting); }, { threshold: 0.15 });
    watch.observe(box);
    return () => watch.disconnect();
  }, [box]);
  return <Demo active={active} page />;
}
