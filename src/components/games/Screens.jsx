import { useEffect, useRef, useState } from 'react';

// A small copy of a real app: every screen is a screenshot, and the buttons in it work.
// Spots are [label, target, x, y, width, height] in pixels of a 1280 pixel wide screen.
export default function Screens({ folder, screens, start, label, play, playing, onPick, children }) {
  const [current, setCurrent] = useState(start);
  const [used, setUsed] = useState(false);
  const view = useRef(null);
  const show = playing ? 'play' : current;
  const screen = screens.find(({ id }) => id === show);

  const go = (target) => {
    setUsed(true);
    setCurrent(target);
    onPick?.(target);
  };

  useEffect(() => { if (view.current) view.current.scrollTop = 0; }, [show]);

  return (
    <div className={`demo screens ${used ? 'is-used' : ''}`}>
      <div className="stage">
        {children}
        {screen && (
          <div ref={view} className="screen" key={screen.id}>
            <div className="screen-page">
              <img src={`${folder}/${screen.id}.webp`} alt={screen.alt} width="1280" height={screen.height} decoding="async" />
              {screen.spots?.map(([name, target, x, y, w, h, quiet]) => (
                <button key={name} type="button" className={`spot ${quiet ? 'is-quiet' : ''}`} aria-label={name} title={name} onClick={() => go(target)}
                  style={{ left: `${x / 12.8}%`, top: `${y / screen.height * 100}%`, width: `${w / 12.8}%`, height: `${h / screen.height * 100}%` }} />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="thumbs" role="group" aria-label={label}>
        {play && (
          <button type="button" className="thumb" aria-pressed={show === 'play'} onClick={() => go('play')}>
            <span className="thumb-picture thumb-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>
            Play
          </button>
        )}
        {screens.filter(({ tab }) => tab).map(({ id, tab }) => (
          <button key={id} type="button" className="thumb" aria-pressed={show === id} onClick={() => go(id)}>
            <span className="thumb-picture"><img src={`${folder}/${id}-thumb.webp`} alt="" width="220" height="138" loading="lazy" /></span>
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}
