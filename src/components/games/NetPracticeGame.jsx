import { useMemo, useState } from 'react';

const EXAMPLES = ['192.168.1.10/24', '10.0.0.5/8', '172.16.40.9/20', '10.0.0.2/31'];
const text = n => [24, 16, 8, 0].map(shift => (n >>> shift) & 255).join('.');

function subnet(address, prefix) {
  const parts = address.trim().split('.');
  if (parts.length !== 4 || parts.some(part => !/^\d{1,3}$/.test(part) || Number(part) > 255)) return { error: 'Write four numbers from 0 to 255, separated by dots.' };
  if (!/^\d{1,2}$/.test(prefix) || Number(prefix) > 32) return { error: 'The prefix goes from 0 to 32.' };
  const bits = Number(prefix), [a, b] = parts.map(Number);
  const ip = parts.reduce((sum, part) => (sum * 256 + Number(part)) >>> 0, 0);
  const mask = bits ? (0xffffffff << (32 - bits)) >>> 0 : 0;
  const network = (ip & mask) >>> 0, last = (network | ~mask) >>> 0;
  const host = bits === 32, pair = bits === 31;
  return {
    bits,
    rows: [
      ['Network', `${text(network)}/${bits}`],
      ['Mask', text(mask)],
      ['First host', text(host || pair ? network : network + 1)],
      ['Last host', text(host || pair ? last : last - 1)],
      ['Broadcast', host || pair ? 'none' : text(last)],
      ['Usable hosts', (host ? 1 : pair ? 2 : 2 ** (32 - bits) - 2).toLocaleString('en-US')],
      ['Class', a < 128 ? 'A' : a < 192 ? 'B' : a < 224 ? 'C' : a < 240 ? 'D' : 'E'],
      ['Private', a === 10 || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) ? 'yes' : 'no'],
    ],
  };
}

export default function NetPracticeGame() {
  const [address, setAddress] = useState('192.168.1.10');
  const [prefix, setPrefix] = useState('24');
  const result = useMemo(() => subnet(address, prefix), [address, prefix]);

  return (
    <div className="demo netpractice">
      <div className="netpractice-form">
        <input aria-label="IPv4 address" value={address} inputMode="decimal" spellCheck="false" autoComplete="off" onChange={e => setAddress(e.target.value)} />
        <span aria-hidden="true">/</span>
        <input aria-label="Prefix length" className="netpractice-prefix" value={prefix} inputMode="numeric" autoComplete="off" onChange={e => setPrefix(e.target.value.trim())} />
      </div>
      <input type="range" min="0" max="32" aria-label="Prefix length slider" value={result.error ? 24 : result.bits} onChange={e => setPrefix(e.target.value)} />
      <div className="demo-choices">
        {EXAMPLES.map(example => <button key={example} type="button" className="demo-button" onClick={() => { const [ip, bits] = example.split('/'); setAddress(ip); setPrefix(bits); }}>{example}</button>)}
      </div>
      {result.error ? <p role="alert" className="demo-panel is-bad">{result.error}</p> : (
        <>
          <dl className="netpractice-result" aria-live="polite">
            {result.rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="netpractice-bits" role="img" aria-label={`${result.bits} network bits and ${32 - result.bits} host bits`}>
            {Array.from({ length: 32 }, (_, i) => <i key={i} className={i < result.bits ? 'is-on' : ''} />)}
          </div>
        </>
      )}
    </div>
  );
}
