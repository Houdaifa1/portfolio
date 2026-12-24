import { useEffect, useRef, useState } from 'react';
import { Pong } from './engines/pong';
import { useFrames, useSharpCanvas } from './hooks';
import Screens from './Screens';

const ARENAS = [['Joker', 'Joker'], ['Zombie', 'Zombie Land'], ['Soul', 'Soul Society'], ['Kitty', 'Kitty Cat']];

const NAV = [
  ['Home', 'home', 432, 14, 62, 46, true],
  ['Exclusive', 'exclusive', 510, 14, 88, 46, true],
  ['Game Modes', 'modes', 614, 14, 140, 46, true],
  ['Chat', 'chat', 1067, 15, 77, 44, true],
  ['Log out', 'login', 1160, 15, 96, 44, true],
];
const intro = (id, name, arena, y) => ({
  id, height: 800, alt: `${name} arena page in NETPONG`, spots: [...NAV, [`Start playing ${name}`, `play:${arena}`, 705, y, 518, 64]],
});

const SCREENS = [
  { id: 'home', tab: 'Home', height: 800, alt: 'NETPONG home page with the player profile, level, wins and experience',
    spots: [...NAV, ['Edit profile', 'profile', 954, 229, 133, 48], ['Game modes', 'modes', 128, 551, 496, 176], ['Exclusive features', 'exclusive', 656, 551, 496, 176]] },
  { id: 'modes', tab: 'Game modes', height: 1437, alt: 'NETPONG game modes: Soul Society, Zombie Land, Kitty Cat and Joker',
    spots: [...NAV, ['Soul Society', 'soul-society', 64, 413, 560, 420], ['Zombie Land', 'zombie-land', 656, 413, 560, 420], ['Kitty Cat', 'kitty-cat', 64, 865, 560, 420], ['Joker', 'joker', 656, 865, 560, 420]] },
  { id: 'exclusive', tab: 'Exclusive', height: 1244, alt: 'NETPONG exclusive page with player history and top players',
    spots: [...NAV, ['Player history', 'history', 177, 590, 451, 268], ['Top players', 'leaderboard', 652, 590, 451, 268], ['Get started', 'modes', 507, 1032, 267, 68]] },
  { id: 'leaderboard', tab: 'Leaderboard', height: 1700, alt: 'NETPONG global leaderboard with eight ranked players',
    spots: [...NAV, ['Match history', 'history', 477, 473, 325, 391], ['Back to home', 'home', 478, 1552, 325, 68]] },
  { id: 'history', tab: 'History', height: 800, alt: 'NETPONG battle history with scores and experience for each match',
    spots: [...NAV, ['Back', 'exclusive', 1100, 118, 88, 44]] },
  { id: 'chat', tab: 'Chat', height: 800, alt: 'NETPONG live chat with a global room, friends and match rules',
    spots: [['Home', 'home', 20, 12, 160, 48], ['Log out', 'login', 1162, 14, 94, 44, true]] },
  { id: 'profile', height: 800, alt: 'NETPONG profile editor', spots: NAV },
  { id: 'login', height: 800, alt: 'NETPONG login page with Google, GitHub and 42 sign-in', spots: [['Log in', 'home', 532, 492, 212, 62], ['Home', 'home', 562, 14, 62, 46, true]] },
  intro('soul-society', 'Soul Society', 'Soul', 595),
  intro('zombie-land', 'Zombie Land', 'Zombie', 580),
  intro('joker', 'Joker', 'Joker', 595),
  intro('kitty-cat', 'Kitty Cat', 'Kitty', 580),
];

export default function NetpongGallery({ active }) {
  const canvas = useRef(null), game = useRef(null), idle = useRef(0);
  const [playing, setPlaying] = useState(true);
  const [arena, setArena] = useState('Joker');
  const [human, setHuman] = useState(false);
  const [result, setResult] = useState('');

  useEffect(() => { game.current = new Pong(canvas.current, setResult); }, []);
  useSharpCanvas(canvas, () => {}, 3);

  // The computer plays both sides until a visitor takes the right one.
  useFrames(active && playing, (dt) => {
    const pong = game.current;
    pong.frame(dt * 1000, false);
    if (!pong.human || pong.over) return;
    idle.current += dt;
    if (idle.current > 12) release();
  });

  const release = () => {
    const pong = game.current;
    pong.human = false;
    setHuman(false);
    setResult('');
    pong.start();
  };
  const take = () => {
    const pong = game.current;
    if (!pong.human || pong.over) {
      pong.human = true;
      pong.start();
      setHuman(true);
      setResult('');
    }
    idle.current = 0;
  };
  const choose = (name) => {
    setArena(name);
    game.current.mode = name;
    game.current.start();
    setResult('');
  };
  const aim = (e) => {
    const box = canvas.current.getBoundingClientRect();
    const lift = e.pointerType === 'touch' ? 40 : 0;
    game.current.aim((e.clientX - box.left) / box.width * 1080 - 40 - lift, (e.clientY - box.top) / box.height * 668 - 34);
    idle.current = 0;
  };

  const pick = (target) => {
    const [page, name] = target.split(':');
    setPlaying(page === 'play');
    if (page !== 'play') return;
    if (name) { choose(name); take(); }
  };

  return (
    <div className="netpong">
      <Screens folder="/work/netpong" screens={SCREENS} start="home" label="NETPONG screens" play playing={playing} onPick={pick}>
        <div className={`pong ${playing ? '' : 'is-away'}`} inert={playing ? undefined : ''}>
          <canvas ref={canvas} className="pong-canvas" role="img" aria-label="NETPONG air hockey. Move the pointer to control the right player."
            style={{ touchAction: human ? 'none' : 'pan-y' }}
            onPointerMove={(e) => { if (e.pointerType === 'mouse' && !human) take(); if (game.current.human) aim(e); }}
            onPointerDown={(e) => { if (human && !result) aim(e); }}
            onClick={(e) => { take(); aim(e); }} />
          {!human && <button type="button" className="stage-button" onClick={take}>
            <span className="keys-only">You are the right player. Move in to play</span>
            <span className="touch-only">Tap to play</span>
          </button>}
          {result && <button type="button" className="stage-button" onClick={take}>{result} Play again</button>}
        </div>
      </Screens>
      {playing ? (
        <div className="demo-choices pong-arenas" role="group" aria-label="Arena">
          {ARENAS.map(([id, name]) => (
            <button key={id} type="button" className="demo-button" aria-pressed={arena === id} onClick={() => choose(id)}>{name}</button>
          ))}
        </div>
      ) : <p className="demo-hint">The buttons inside the screen work, like in the real app.</p>}
    </div>
  );
}
