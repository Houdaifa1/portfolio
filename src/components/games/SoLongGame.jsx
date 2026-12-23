import { useEffect, useRef, useState } from 'react';
import { draw, SoLong } from './engines/so-long';
import { useFrames, useGameKeys, useSharpCanvas } from './hooks';
import DirectionPad from './DirectionPad';

const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'up', q: 'left' };

const finished = ({ state, lives }) => state === 'escaped' || (state === 'eaten' && !lives);

export default function SoLongGame({ active }) {
  const area = useRef(null), canvas = useRef(null), game = useRef(null), swipe = useRef(null);
  const [view, setView] = useState({ food: 0, total: 0, moves: 0, state: 'play', lives: 3 });
  const [playing, setPlaying] = useState(false);

  if (!game.current) game.current = new SoLong();

  useEffect(() => {
    const show = ({ food, total, moves, state, lives }) => setView({ food: food.size, total, moves, state, lives });
    const current = game.current;
    current.onChange = show;
    current.auto = true;
    show(current);
    return () => { current.onChange = null; };
  }, []);

  const play = (direction) => {
    const current = game.current;
    if (current.auto || (finished(current) && current.end > 0.5)) {
      current.auto = false;
      current.start();
      setPlaying(true);
    }
    if (direction) current.turn(direction);
  };

  useSharpCanvas(canvas, () => draw(canvas.current, game.current));
  useFrames(active, (dt) => {
    const current = game.current;
    current.update(dt);
    if (current.auto && finished(current) && current.end > 2) current.start();
    draw(canvas.current, current);
  });
  useGameKeys(area, (key, down) => {
    if (!KEYS[key]) return false;
    if (down) play(KEYS[key]);
    return true;
  });

  const over = finished(view);
  return (
    <div ref={area} className="demo so-long">
      <div className="demo-bar">
        <span>{view.total - view.food} / {view.total} eaten</span>
        <span>{view.lives} {view.lives === 1 ? 'life' : 'lives'}, {view.moves} moves</span>
      </div>
      <div className="stage">
        <canvas ref={canvas} className="so-long-canvas" tabIndex={0} role="application"
          aria-label="so_long, a maze game. Use the arrow keys to eat every dot and reach the exit before the ghosts catch you."
          style={{ touchAction: playing ? 'none' : 'pan-y' }}
          onPointerDown={(e) => { swipe.current = [e.clientX, e.clientY]; }}
          onPointerMove={(e) => {
            if (!swipe.current || !playing) return;
            const dx = e.clientX - swipe.current[0], dy = e.clientY - swipe.current[1];
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
            play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
            swipe.current = [e.clientX, e.clientY];
          }}
          onPointerUp={() => { swipe.current = null; }}
          onPointerCancel={() => { swipe.current = null; }}
          onClick={() => { if (!playing || over) play(); }} />
        {(!playing || over) && (
          <button type="button" className={`stage-button ${over && playing ? 'is-over' : ''}`} onClick={() => play()}>
            {!playing ? 'Play' : view.state === 'escaped' ? `Escaped in ${view.moves} moves. Play again` : 'The ghosts ate you. Try again'}
          </button>
        )}
      </div>
      <DirectionPad onPress={play} />
      <p className="demo-hint">Eat every dot, then run to the door. <span className="keys-only">Arrow keys or WASD.</span><span className="touch-only">Swipe or use the arrows.</span></p>
    </div>
  );
}
