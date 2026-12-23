import { useEffect, useRef, useState } from 'react';
import { Philo } from './engines/philosophers';
import { useFrames, useSharpCanvas } from './hooks';

const FIELDS = [['n', 'Philosophers', 10], ['die', 'Time to die', 9999], ['eat', 'Time to eat', 9999], ['sleep', 'Time to sleep', 9999]];
const PRESETS = [['Everybody eats', { n: 5, die: 800, eat: 200, sleep: 200 }], ['One dies', { n: 4, die: 310, eat: 200, sleep: 100 }], ['One fork', { n: 1, die: 800, eat: 200, sleep: 200 }]];
// Simulated milliseconds for one second on screen.
const PACE = 260;

export default function PhilosophersGame({ active }) {
  const canvas = useRef(null), game = useRef(null), lines = useRef([]), clock = useRef(0), time = useRef(0);
  const [values, setValues] = useState(PRESETS[0][1]);
  const [log, setLog] = useState([]);
  const [stop, setStop] = useState('');
  const [error, setError] = useState('');

  const start = (next) => {
    const numbers = FIELDS.map(([key]) => Number(next[key]));
    if (numbers.some((v, i) => !Number.isInteger(v) || v < 1 || v > FIELDS[i][2])) {
      setError('Use whole numbers above zero, and ten philosophers at most.');
      return;
    }
    setError('');
    setStop('');
    lines.current = [];
    clock.current = 0;
    game.current = new Philo(...numbers, line => lines.current.push(line.trim().split(/\s{2,}/)));
    game.current.draw(canvas.current, time.current, false);
    setLog([]);
  };

  useEffect(() => { start(PRESETS[0][1]); }, []);
  useSharpCanvas(canvas, () => game.current?.draw(canvas.current, time.current, true));
  useFrames(active, (dt) => {
    const table = game.current;
    time.current += dt;
    clock.current += dt * PACE;
    const before = lines.current.length;
    while (clock.current >= 1 && !table.stop) { table.tick(); clock.current -= 1; }
    table.draw(canvas.current, time.current, false);
    if (lines.current.length !== before) setLog(lines.current.slice(-9));
    if (table.stop && !stop) setStop(table.stop);
  });

  return (
    <div className="demo philosophers">
      <form className="philosophers-form" onSubmit={(e) => { e.preventDefault(); start(values); }}>
        {FIELDS.map(([key, label, max]) => (
          <label key={key}>{label}
            <input type="number" inputMode="numeric" min="1" max={max} value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} />
          </label>
        ))}
        <button type="submit" className="demo-button is-main">Run</button>
      </form>
      <div className="philosophers-table">
        <canvas ref={canvas} role="img" aria-label="Philosophers around a table, each taking two forks to eat" />
        <ol className="philosophers-log" aria-label="Program output">
          {log.map(([at, id, text], i) => <li key={`${at}-${id}-${text}-${i}`} className={text === 'died' ? 'is-bad' : text === 'is eating' ? 'is-good' : ''}>{at} {id} {text}</li>)}
        </ol>
      </div>
      <div className="demo-bar">
        <div className="demo-choices">
          {PRESETS.map(([name, next]) => <button key={name} type="button" className="demo-button" onClick={() => { setValues(next); start(next); }}>{name}</button>)}
        </div>
        <span role="status" className={error || stop ? 'is-bad' : ''}>{error || stop || 'The ring is the time left before starving.'}</span>
      </div>
    </div>
  );
}
