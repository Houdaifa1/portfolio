import { useState, useEffect, useRef, useCallback } from 'react';
import { Shell } from './engines/shell';

const WIDTH = 44;
const box = (rows, top = '', indent = '', [tl, tr, bl, br] = '╭╮╰╯') => [
  { t: 'h', v: `${indent}${tl}${top && `─ ${top} `}${'─'.repeat(WIDTH - (top ? top.length + 3 : 0))}${tr}` },
  ...rows.map(v => ({ t: 'k', v: `${indent}│${`  ${v}`.padEnd(WIDTH)}│` })),
  { t: 'h', v: `${indent}${bl}${'─'.repeat(WIDTH)}${br}` },
];
const HELP = box([
  'ls              list project directories',
  'pwd             print working directory',
  'whoami          display user info',
  'skills          list tech stack',
  'ps              running processes',
  'env             environment variables',
  'git log         commit history',
  'uname -a        system info',
  'cat resume.pdf  view my CV',
  'cat <file>      read file contents',
  'echo <txt>      print text',
  'clear           clear terminal',
  '|  <  >  >>  << work as well',
], 'Available Commands', '', '┌┐└┘');
const WELCOME = [
  ...box(['Minishell v1.0, built from scratch in C']),
  { t: 'sys', v: '' },
  ...HELP,
  { t: 'sys', v: '' },
];

const CMDS = {
  help: HELP,
  ls: [
    { t: 'd', v: '  📁 drwxr-xr-x  ft_transcendence/' },
    { t: 'd', v: '  📁 drwxr-xr-x  webserv/' },
    { t: 'd', v: '  📁 drwxr-xr-x  inception/' },
    { t: 'd', v: '  📁 drwxr-xr-x  minishell/' },
    { t: 'd', v: '  📁 drwxr-xr-x  push_swap/' },
    { t: 'd', v: '  📁 drwxr-xr-x  so_long/' },
    { t: 'd', v: '  📁 drwxr-xr-x  cub3d/' },
    { t: 'o', v: '  📄 -rw-r--r--  resume.pdf' },
    { t: 'o', v: '  📄 -rw-r--r--  README.md' },
    { t: 'o', v: '  📄 -rw-r--r--  Makefile' },
  ],
  whoami: [
    { t: 'g', v: '  houdaifa, Backend & DevOps Engineer' },
    { t: 'g', v: '  @ 1337 School, UM6P, Benguerir, Morocco' },
    { t: 'g', v: '  → houdaifa.dev' },
  ],
  skills: [
    { t: 'g', v: '  ── Languages ──────────────────────────────' },
    { t: 'o', v: '  C, C++, JavaScript, TypeScript, Bash' },
    { t: 'g', v: '  ── Backend ────────────────────────────────' },
    { t: 'o', v: '  Node.js, NestJS, Socket.io, JWT' },
    { t: 'g', v: '  ── DevOps ──────────────────────────────────' },
    { t: 'o', v: '  Docker, K8s, GitHub Actions, DigitalOcean' },
    { t: 'g', v: '  ── Systems ─────────────────────────────────' },
    { t: 'o', v: '  POSIX, pthreads, Mutexes, poll()' },
    { t: 'g', v: '  ── Databases ───────────────────────────────' },
    { t: 'o', v: '  PostgreSQL, MariaDB' },
  ],
  'git log': [
    { t: 'y', v: '  a3f9c12  feat: ft_transcendence → DO' },
    { t: 'y', v: '  b1e4d88  build: HTTP/1.1 server scratch' },
    { t: 'y', v: '  c7a2f01  feat: Docker Compose infra' },
    { t: 'y', v: '  d9e3b44  fix: zero data races philos' },
    { t: 'y', v: '  e2a1c77  feat: Unix shell pipes+signals' },
    { t: 'y', v: '  f8b3556  feat: so_long 2D game MinilibX' },
    { t: 'y', v: '  0c9c144  feat: cub3d raycasting engine' },
  ],
  ps: [
    { t: 'o', v: '  PID   CMD' },
    { t: 'o', v: '  ──────────────────────────────────────────' },
    { t: 'o', v: '   001  nginx (TLS termination)' },
    { t: 'o', v: '   002  node dist/main.js' },
    { t: 'o', v: '   042  ./minishell' },
    { t: 'o', v: '   100  docker-compose up' },
  ],
  'uname -a': [{ t: 'o', v: '  Linux 1337-school 5.15.0 #42 SMP x86_64 GNU/Linux' }],
  env: [
    { t: 'o', v: '  NODE_ENV=production' },
    { t: 'o', v: '  DATABASE_URL=postgresql://localhost:5432/ft_db' },
    { t: 'o', v: '  JWT_SECRET=***hidden***' },
    { t: 'o', v: '  PORT=3000' },
  ],
  clear: 'clear',
};

const CAT = {
  'resume.pdf': [
    ...box([
      'HOUDAIFA DRAHM, Backend & DevOps Engineer',
      'houdaifadrahm@gmail.com, +212 644 645 877',
      'github.com/Houdaifa1',
      'linkedin.com/in/houdaifa-drahm',
      'houdaifa.dev',
    ], '', '  '),
    { t: 'g', v: '  SKILLS: C, C++, Node.js, NestJS, Docker, K8s' },
    { t: 'g', v: '  PROJECTS: ft_transcendence, webserv, inception, minishell' },
    { t: 'g', v: '  SCHOOL: 1337 (42 Network), UM6P, since 2023' },
    { t: 'a', v: '  → Full CV: the RESUME button at the top of the page' },
  ],
  'README.md': [
    { t: 'h', v: '  # Houdaifa Drahm, 42 Network' },
    { t: 'o', v: '  Building from scratch since day one.' },
    { t: 'o', v: '  ft_transcendence | webserv | inception' },
    { t: 'o', v: '  minishell | push_swap | so_long | cub3d' },
  ],
  'Makefile': [
    { t: 'o', v: '  all: build test deploy' },
    { t: 'o', v: '  build:   docker-compose up --build -d' },
    { t: 'o', v: '  deploy:  gh workflow run ci.yml' },
  ],
};


export default function MinishellGame() {
  const [history, setHistory] = useState(WELCOME);
  const [input, setInput] = useState('');
  const [cmdHist, setCmdHist] = useState([]);
  const [hIdx, setHIdx] = useState(-1);
  const inputRef = useRef(null);
  const bodyRef = useRef(null);

  const shell = useRef(null);
  if (!shell.current) shell.current = new Shell();
  const [folder, setFolder] = useState('~/projects');

  const COLS = {
    sys: '#7895b0', h: '#00d4ff', k: '#8db4d1', o: '#8fa8c0',
    d: '#00d4ff', g: '#00ff88', y: '#ffc142', r: '#ff3b5c',
    a: '#c084fc', cmd: '#e0eaf8',
  };

  const run = useCallback((line) => {
    const c = line.trim(), sh = shell.current;
    if (!c && !sh.doc) return;
    setCmdHist(p => [c, ...p.slice(0, 49)]); setHIdx(-1);
    const print = (lines) => setHistory(h => [...h, { t: 'cmd', v: line, folder: sh.doc ? '' : folder }, ...lines, { t: 'sys', v: '' }]);
    const file = c.match(/^cat (\S+)$/)?.[1];
    if (c === 'clear') { setHistory([]); return; }
    if (!sh.doc && folder === '~/projects') {
      if (CMDS[c]) { print(CMDS[c]); return; }
      if (CAT[file]) { print(CAT[file]); return; }
    }
    // Everything else goes through the real parser: pipes, quotes, variables, redirections and heredocs.
    const waiting = sh.doc;
    const out = sh.feed(line);
    setHistory(h => [...h, { t: 'cmd', v: line, folder: waiting ? '' : folder },
      ...out.replace(/\n$/, '').split('\n').filter((v, i, all) => v || all.length > 1).map(v => ({ t: /not found|No such|syntax error|Is a directory|not a valid/.test(v) ? 'r' : 'o', v: `  ${v}` })),
      ...(sh.doc ? [] : [{ t: 'sys', v: '' }])]);
    setFolder(sh.env.PWD.replace('/home/houdaifa/42/projects', '~/projects').replace('/home/houdaifa', '~'));
  }, [folder]);

  // Follow the output, but open at the top.
  const started = useRef(false);
  useEffect(() => {
    if (started.current && bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    started.current = history !== WELCOME;
  }, [history]);

  const handleKeyDown = useCallback((e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); run(input); setInput(''); }
    if (e.key === 'ArrowUp') { e.preventDefault(); const i = Math.min(hIdx + 1, cmdHist.length - 1); setHIdx(i); setInput(cmdHist[i] || ''); }
    if (e.key === 'ArrowDown') { e.preventDefault(); const i = Math.max(hIdx - 1, -1); setHIdx(i); setInput(i === -1 ? '' : cmdHist[i] || ''); }
    if (e.key === 'Tab' && !e.shiftKey) { const all = [...Object.keys(CMDS), ...Object.keys(CAT).map(f => `cat ${f}`)]; const m = all.find(c => c.startsWith(input) && c !== input); if (m && input) { e.preventDefault(); setInput(m); } }
  }, [input, hIdx, cmdHist, run]);

  return (
    <div className="minishell-game"
      style={{ background: '#020508', border: '1px solid #0d2035', borderRadius: 12, overflow: 'hidden', fontFamily: 'var(--mono)', fontSize: 13, boxShadow: '0 0 0 1px rgba(0,212,255,.05),0 32px 64px rgba(0,0,0,.85)', width: '100%', maxWidth: 600 }}
      onClick={() => inputRef.current?.focus()}
    >
      {/* title bar */}
      <div className="minishell-titlebar" style={{ background: 'linear-gradient(90deg,#0a1520,#0c1828)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #0d2035', userSelect: 'none' }}>
        <div style={{ display: 'flex', gap: 7 }}>
          {['#ff5f56','#ffbd2e','#27c93f'].map(col => (
            <div key={col} style={{ width: 12, height: 12, borderRadius: '50%', background: col, boxShadow: `0 0 6px ${col}66` }} />
          ))}
        </div>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <span style={{ fontSize: 11, color: '#86a9c8', letterSpacing: 1 }}>houdaifa@1337</span>
          <span style={{ color: '#1e3a55', margin: '0 6px' }}>/</span>
          <span style={{ fontSize: 11, color: '#7fa6c6', letterSpacing: 1 }}>minishell</span>
        </div>
        <span style={{ fontSize: 10, color: '#6d8aa5', letterSpacing: .5, whiteSpace: 'nowrap' }}>C, readline</span>
      </div>

      {/* terminal output */}
      <div ref={bodyRef} tabIndex={0} role="log" aria-label="Minishell output" style={{ height: 300, overflowY: 'auto', padding: '14px 12px 8px', display: 'flex', flexDirection: 'column', scrollbarWidth: 'thin', scrollbarColor: '#1a3248 transparent' }}>
        {history.map((l, i) => (
          <div key={i} style={{
            lineHeight: 1.6, color: COLS[l.t] || '#8fa8c0',
            display: 'flex', alignItems: 'flex-start', gap: 8,
            flexShrink: 0, minHeight: l.v === '' ? 8 : undefined,
          }}>
            {l.t === 'cmd' && l.folder && (
              <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexShrink: 0 }}>
                <span style={{ color: '#00d4ff', fontSize: 11 }}>houdaifa</span>
                <span style={{ color: '#7f9bb8', fontSize: 11 }}>@1337</span>
                <span style={{ color: '#6d8aa5', fontSize: 11 }}>:</span>
                <span style={{ color: '#00ff88', fontSize: 11 }}>{l.folder}</span>
                <span style={{ color: '#ffc142', fontSize: 11 }}>$</span>
              </div>
            )}
            <span className={/[│─]/.test(l.v) ? 'minishell-box' : undefined} style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{l.v}</span>
          </div>
        ))}
      </div>

      {/* input row — fully bright, clearly interactive */}
      <div className="minishell-input" style={{ borderTop: '1px solid #0d2035', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 4, background: '#030609' }}>
        <span className="minishell-user" style={{ color: '#00d4ff',  fontSize: 11, flexShrink: 0 }}>houdaifa</span>
        <span className="minishell-user" style={{ color: '#7f9bb8',  fontSize: 11, flexShrink: 0 }}>@1337</span>
        <span className="minishell-user" style={{ color: '#6d8aa5',  fontSize: 11, flexShrink: 0 }}>:</span>
        <span style={{ color: '#00ff88',  fontSize: 11, flexShrink: 0 }}>{folder}</span>
        <span style={{ color: '#ffc142',  fontSize: 11, flexShrink: 0, marginRight: 6 }}>$</span>
        <input
          ref={inputRef}
          value={input}
          spellCheck={false}
          autoComplete="off"
          aria-label="Minishell command"
          autoCapitalize="off"
          placeholder="type a command…"
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            background: 'transparent', border: 'none', outline: 'none',
            color: '#e0eaf8',
            flex: 1, minWidth: 0, caretColor: '#00d4ff',
          }}
        />
        <span style={{ width: 8, height: 14, background: '#00d4ff', display: input ? 'none' : 'inline-block', animation: 'blink 1s infinite', opacity: .9, flexShrink: 0 }} />
      </div>

      {/* quick-run bar */}
      <div style={{ background: '#030609', borderTop: '1px solid #0a1820', padding: '4px 10px 4px 16px', display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: '#7895b0', letterSpacing: 1, userSelect: 'none', marginRight: 6 }}>QUICK RUN →</span>
        {['help', 'ls', 'whoami', 'skills', 'cat resume.pdf', 'git log'].map(cmd => (
          <button key={cmd} type="button" className="minishell-run"
            onClick={e => { e.stopPropagation(); run(cmd); }}
            style={{ background: 'none', border: 'none', color: '#7fa6c6', letterSpacing: .5, transition: 'color .15s' }}
            onMouseEnter={e => e.target.style.color = '#00d4ff'}
            onMouseLeave={e => e.target.style.color = '#7fa6c6'}>
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
