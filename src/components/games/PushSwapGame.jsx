import { useMemo, useState } from 'react';
import { OPS, pushSwap } from './engines/push-swap';
import { useFrames } from './hooks';

const SIZES = [5, 10, 25, 50, 100];

function shuffled(size) {
  const list = Array.from({ length: size }, (_, i) => i + 1);
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const startList = [7, 2, 9, 4, 10, 1, 6, 3, 8, 5];

const ranks = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  return list.map(value => sorted.indexOf(value) + 1);
};

// The project page also takes a list that the visitor writes.
function OwnNumbers({ onUse }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const use = (e) => {
    e.preventDefault();
    const list = text.trim().split(/[\s,]+/).filter(Boolean);
    if (list.length < 2 || list.length > 100) return setError('Write between 2 and 100 numbers.');
    if (list.some(value => !/^[+-]?\d+$/.test(value) || Math.abs(Number(value)) > 2147483647)) return setError('Use whole numbers that fit in an int.');
    if (new Set(list.map(Number)).size !== list.length) return setError('Every number can be there only once.');
    setError('');
    return onUse(ranks(list.map(Number)));
  };
  return (
    <form className="push-own" onSubmit={use}>
      <input aria-label="Your own numbers" placeholder="Your numbers, like 42 -7 19 3" value={text} spellCheck="false" autoComplete="off" onChange={e => setText(e.target.value)} />
      <button type="submit" className="demo-button">Use them</button>
      {error && <p role="alert" className="is-bad">{error}</p>}
    </form>
  );
}

export default function PushSwapGame({ active, page }) {
  const [numbers, setNumbers] = useState(startList);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const moves = useMemo(() => pushSwap(numbers), [numbers]);
  const [a, b] = useMemo(() => {
    const left = [...numbers], right = [];
    for (const move of moves.slice(0, step)) OPS[move](left, right);
    return [left, right];
  }, [numbers, moves, step]);
  const done = step === moves.length;

  const wait = useMemo(() => ({ time: 0 }), []);
  useFrames(active && running && !done, (dt) => {
    wait.time += dt;
    // Longer lists move faster, so every size takes about ten seconds.
    const each = Math.min(0.28, 10 / moves.length), jump = Math.floor(wait.time / each);
    if (!jump) return;
    wait.time -= jump * each;
    setStep(now => Math.min(moves.length, now + jump));
  });

  const load = (list) => { setNumbers(list); setStep(0); setRunning(false); };
  const shuffle = size => load(shuffled(size));
  const sort = () => { if (done) setStep(0); setRunning(!running || done); };
  const bars = (list, name) => (
    <div>
      <span>Stack {name}, {list.length}</span>
      <div className="demo-panel push-bars">
        {list.map(value => <i key={value} style={{ height: `${value / numbers.length * 100}%`, background: done && step ? '#7bd88f' : `hsl(${22 + value / numbers.length * 20} 88% ${38 + value / numbers.length * 34}%)` }} />)}
      </div>
    </div>
  );

  return (
    <div className="demo push">
      {page && <OwnNumbers onUse={load} />}
      <div className="demo-bar">
        <div className="demo-choices" role="group" aria-label="How many numbers">
          {SIZES.map(size => <button key={size} type="button" className="demo-button" aria-pressed={numbers.length === size} onClick={() => shuffle(size)}>{size}</button>)}
          <button type="button" className="demo-button" onClick={() => shuffle(numbers.length)}>Shuffle</button>
        </div>
        <button type="button" className="demo-button is-main" onClick={sort}>{running && !done ? 'Pause' : done && step ? 'Sort again' : 'Sort'}</button>
      </div>
      <div className="push-stacks" role="img" aria-label={`Stack A has ${a.length} numbers and stack B has ${b.length}`}>{bars(a, 'A')}{bars(b, 'B')}</div>
      <div className="demo-bar">
        <code className="push-moves">{moves.slice(Math.max(0, step - 12), step).join(' ') || 'pb, ra, rra, sa, pa'}</code>
        <span>{step} / {moves.length} moves</span>
      </div>
    </div>
  );
}
