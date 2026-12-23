import { useEffect, useRef, useState } from 'react';
import { useFrames } from './hooks';

const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const PLAY = 'M8 5v14l11-7z', PAUSE = 'M7 5h4v14H7zM13 5h4v14h-4z';

// The smallest file that the chip of this device plays by itself. H.264 plays everywhere.
const KINDS = [['.av1.mp4', 'av01.0.09M.10'], ['.hevc.mp4', 'hvc1.2.4.L123.B0']];
let kind;
async function pickKind() {
  for (const [end, codec] of KINDS) {
    const test = { type: 'file', video: { contentType: `video/mp4; codecs="${codec}"`, width: 1600, height: 1000, bitrate: 2e6, framerate: 60 } };
    const answer = await navigator.mediaCapabilities?.decodingInfo(test).catch(() => null);
    if (answer?.supported && answer.smooth && answer.powerEfficient) return end;
  }
  return '.mp4';
}

function Icon({ d, line }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={line ? 'is-line' : undefined}><path d={d} /></svg>;
}

// A silent film that plays while its project is open. The bar under it goes to any moment.
export default function Film({ active, file, label, seconds }) {
  const video = useRef(null), bar = useRef(null), time = useRef(null);
  const state = useRef({ stopped: false, wanted: null, held: false });
  const [paused, setPaused] = useState(true), [end, setEnd] = useState(null);
  const length = () => video.current.duration || seconds;

  const show = (at) => {
    bar.current.value = at;
    bar.current.style.setProperty('--done', `${at / length() * 100}%`);
    const words = `${clock(at)} / ${clock(length())}`;
    if (time.current.textContent !== words) {
      time.current.textContent = words;
      bar.current.setAttribute('aria-valuetext', words.replace('/', 'of'));
    }
  };
  // One jump at a time. While the browser looks for a moment, only the newest wish is kept.
  const jump = (to) => {
    const at = Math.max(0, Math.min(length() - .05, to)), element = video.current;
    show(at);
    if (element.seeking) state.current.wanted = at;
    else element.currentTime = at;
  };
  const arrived = () => {
    const { wanted } = state.current;
    state.current.wanted = null;
    if (wanted !== null) video.current.currentTime = wanted;
  };
  const now = () => state.current.wanted ?? video.current.currentTime;
  const play = () => video.current.play().catch(() => {});

  useEffect(() => { (kind ??= pickKind()).then(setEnd); }, []);

  useEffect(() => {
    if (!end) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (active && !state.current.stopped && !calm) play();
    else if (!active) video.current.pause();
  }, [active, end]);

  useFrames(active && !paused, () => { if (!state.current.held && !video.current.seeking) show(video.current.currentTime); });

  const toggle = () => {
    state.current.stopped = !video.current.paused;
    if (state.current.stopped) video.current.pause();
    else play();
  };
  const hold = () => { state.current.held = true; video.current.pause(); };
  const release = () => {
    if (!state.current.held) return;
    state.current.held = false;
    if (!state.current.stopped) play();
  };
  const large = () => {
    const element = video.current;
    if (document.fullscreenElement) document.exitFullscreen();
    else if (element.requestFullscreen) element.requestFullscreen().catch(() => {});
    else element.webkitEnterFullscreen?.();
  };
  const key = (e) => {
    const by = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[e.key];
    if (!by) return;
    e.preventDefault();
    jump(now() + by);
  };

  return (
    <div className="demo film">
      <div className="stage">
        <video ref={video} src={end ? file + end : undefined} muted loop playsInline preload="auto" poster={`${file}-poster.webp`} width="1600" height="1000" aria-label={label}
          onClick={toggle} onPlay={() => setPaused(false)} onPause={() => setPaused(true)} onSeeked={arrived} />
      </div>
      <div className="film-bar">
        <button type="button" onClick={toggle} aria-label={paused ? 'Play the film' : 'Pause the film'}><Icon d={paused ? PLAY : PAUSE} /></button>
        <button type="button" onClick={() => jump(now() - 5)} aria-label="Back 5 seconds"><Icon d="M12 6l-6 6 6 6M19 6l-6 6 6 6" line /></button>
        <button type="button" onClick={() => jump(now() + 5)} aria-label="Forward 5 seconds"><Icon d="M5 6l6 6-6 6M12 6l6 6-6 6" line /></button>
        <input ref={bar} type="range" min="0" max={seconds} step="0.01" defaultValue="0" aria-label="Moment in the film" onKeyDown={key}
          onPointerDown={hold} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onChange={e => jump(Number(e.target.value))} />
        <span ref={time} className="film-time">{`0:00 / ${clock(seconds)}`}</span>
        <button type="button" onClick={large} aria-label="Full screen"><Icon d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" line /></button>
      </div>
    </div>
  );
}
