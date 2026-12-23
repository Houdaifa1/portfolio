import { useEffect, useRef, useState } from 'react';
import { CubView, pictures } from './engines/cub';
import { useFrames, useGameKeys, useSharpCanvas } from './hooks';
import DirectionPad from './DirectionPad';

// f, b: forward and back. l, r: sideways. tl, tr: turn.
const KEYS = { w: 'f', z: 'f', ArrowUp: 'f', s: 'b', ArrowDown: 'b', a: 'l', q: 'l', d: 'r', ArrowLeft: 'tl', ArrowRight: 'tr' };
const PAD = { up: 'f', down: 'b', left: 'tl', right: 'tr' };

pictures();

export default function Cub3DGame({ active }) {
  const area = useRef(null), canvas = useRef(null), game = useRef(null), drag = useRef(null);
  const [map, setMap] = useState(0);

  useEffect(() => {
    const view = game.current = new CubView(canvas.current);
    view.onready = () => view.draw();
    return () => { view.onready = null; };
  }, []);

  useEffect(() => { if (!active && game.current) game.current.k = {}; }, [active]);

  useSharpCanvas(canvas, () => game.current?.draw());
  useFrames(active, (dt) => {
    const view = game.current;
    if (view.ready && view.busy()) view.step(dt);
  });

  const hold = (name, down) => { game.current.k[name] = down; };
  const use = () => { if (!game.current.door()) game.current.fire(); };
  useGameKeys(area, (key, down) => {
    if (key === ' ' || key === 'Enter') { if (down) { if (key === ' ') game.current.door(); else game.current.fire(); } return true; }
    if (!KEYS[key]) return false;
    hold(KEYS[key], down);
    return true;
  });

  return (
    <div ref={area} className="demo cub">
      <div className="stage">
        <canvas ref={canvas} className="cub-canvas" tabIndex={0} role="application"
          aria-label="cub3D, a raycast maze. Move with W A S D, turn with the left and right arrows, open doors with space, click to shoot."
          onPointerDown={(e) => { drag.current = { x: e.clientX, far: 0 }; if (e.pointerType === 'mouse') e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const dx = e.clientX - drag.current.x;
            drag.current.far += Math.abs(dx);
            drag.current.x = e.clientX;
            game.current.a += dx * 0.006;
            game.current.draw();
          }}
          onPointerUp={() => { if (drag.current?.far < 6) use(); drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }} />
      </div>
      <DirectionPad labels={{ up: 'Forward', down: 'Back', left: 'Turn left', right: 'Turn right' }}
        onPress={direction => hold(PAD[direction], true)} onRelease={direction => hold(PAD[direction], false)}>
        <div className="pad-actions">
          <button type="button" className="demo-button" onClick={() => game.current.door()}>Open door</button>
          <button type="button" className="demo-button" onClick={() => game.current.fire()}>Shoot</button>
        </div>
      </DirectionPad>
      <div className="demo-bar">
        <div className="demo-choices" role="group" aria-label="Map">
          {['Map 1', 'Map 2', 'Map 3'].map((name, i) => (
            <button key={name} type="button" className="demo-button" aria-pressed={map === i}
              onClick={() => { setMap(i); game.current.load(i); game.current.draw(); }}>{name}</button>
          ))}
        </div>
        <span className="keys-only">WASD to move, arrows or drag to turn, space for doors, click to shoot</span>
      </div>
    </div>
  );
}
