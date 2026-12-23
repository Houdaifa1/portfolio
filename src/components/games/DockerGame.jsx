import { useEffect, useRef, useState } from 'react';

const CONTAINERS = [
  { id: 'nginx', role: 'TLS, the only public port', port: '443', to: 'FastCGI' },
  { id: 'wordpress', role: 'php-fpm 7.4', port: '9000', to: 'SQL' },
  { id: 'mariadb', role: 'data kept in a volume', port: '3306' },
];
const UP = { nginx: 'running', wordpress: 'running', mariadb: 'running' };

function visit(state) {
  if (state.nginx !== 'running') return { reach: 0, ok: false, title: 'This site can’t be reached', text: 'Nothing answers on port 443.' };
  if (state.wordpress !== 'running') return { reach: 1, ok: false, title: '502 Bad Gateway', text: 'nginx is up, but php-fpm does not answer.' };
  if (state.mariadb !== 'running') return { reach: 2, ok: false, title: 'Error establishing a database connection', text: 'WordPress runs without its database.' };
  return { reach: 3, ok: true, title: 'My WordPress site', text: 'The page went through all three containers.' };
}

export default function DockerGame({ active }) {
  const [state, setState] = useState(UP);
  const [log, setLog] = useState(['$ docker compose up -d', 'Network app_net  Created', 'Containers mariadb, wordpress, nginx  Started']);
  const timers = useRef([]);
  const say = line => setLog(lines => [...lines, line].slice(-4));
  const page = visit(state);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const toggle = (id) => {
    const running = state[id] === 'running';
    setState(now => ({ ...now, [id]: running ? 'stopped' : 'running' }));
    say(`$ docker ${running ? 'stop' : 'start'} ${id}`);
  };
  // restart: unless-stopped brings a crashed container back, but not a stopped one.
  const crash = (id) => {
    setState(now => ({ ...now, [id]: 'restarting' }));
    say(`${id} exited with code 137, restarting`);
    timers.current.push(setTimeout(() => {
      setState(now => (now[id] === 'restarting' ? { ...now, [id]: 'running' } : now));
      say(`${id} is up again (unless-stopped)`);
    }, 2200));
  };

  return (
    <div className="demo inception">
      <div className={`demo-panel inception-page ${page.ok ? 'is-up' : ''}`} role="status">
        <span className="inception-url">https://hdrahm.42.fr</span>
        <strong className={page.ok ? 'is-good' : 'is-bad'}>{page.title}</strong>
        <span>{page.text}</span>
      </div>
      <ol className="inception-chain">
        {CONTAINERS.map(({ id, role, port, to }, i) => (
          <li key={id} className={`is-${state[id]}`}>
            <span className={`inception-wire ${page.reach > i ? 'is-live' : ''} ${active ? '' : 'is-paused'}`} aria-hidden="true" />
            <div className="demo-panel">
              <strong>{id}</strong>
              <span className="inception-state">{state[id]}</span>
              <span>{role}</span>
              <span>port {port}{to && `, ${to} to the next`}</span>
              <div className="demo-choices">
                <button type="button" className="demo-button" aria-label={`${state[id] === 'stopped' ? 'Start' : 'Stop'} ${id}`} disabled={state[id] === 'restarting'} onClick={() => toggle(id)}>{state[id] === 'stopped' ? 'Start' : 'Stop'}</button>
                <button type="button" className="demo-button" aria-label={`Crash ${id}`} disabled={state[id] !== 'running'} onClick={() => crash(id)}>Crash</button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <pre className="demo-panel inception-log" aria-label="Docker output">{log.join('\n')}</pre>
    </div>
  );
}
