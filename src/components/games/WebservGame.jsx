import { useRef, useState } from 'react';
import { HTTP, serve } from './engines/webserv';

const FILES = {
  '/index.html': '<h1>Welcome to webserv</h1>\n<p>Served by one epoll loop.</p>\n',
  '/about.txt': 'C++98, no external libraries.\n',
  '/upload/hello.txt': 'hello from a file\n',
};
const EXAMPLES = [
  ['Home page', 'GET', '/', ''],
  ['Missing page', 'GET', '/nothing-here', ''],
  ['Upload a file', 'POST', '/upload/note.txt', 'I was sent with POST'],
  ['Read it back', 'GET', '/upload/note.txt', ''],
  ['Delete it', 'DELETE', '/upload/note.txt', ''],
  ['Run a CGI script', 'GET', '/cgi-bin/hello.py?name=Morocco', ''],
];
const tone = code => (code < 300 ? 'is-good' : 'is-bad');

export default function WebservGame() {
  const files = useRef({ ...FILES }), count = useRef(4);
  const [request, setRequest] = useState({ method: 'GET', path: '/', body: '' });
  const [answer, setAnswer] = useState(() => serve({ ...FILES }, 'GET', '/', ''));
  const [log, setLog] = useState([{ id: 4, method: 'GET', path: '/', code: 200 }]);

  const send = (next) => {
    const { method, path, body } = next;
    const reply = serve(files.current, method, path.trim(), body);
    count.current += 1;
    setAnswer(reply);
    setLog(lines => [{ id: count.current, method, path, code: reply.code }, ...lines].slice(0, 4));
  };

  return (
    <div className="demo webserv">
      <div className="demo-choices">
        {EXAMPLES.map(([name, method, path, body]) => (
          <button key={name} type="button" className="demo-button" onClick={() => { const next = { method, path, body }; setRequest(next); send(next); }}>{name}</button>
        ))}
      </div>
      <form className="webserv-request" onSubmit={(e) => { e.preventDefault(); send(request); }}>
        <select aria-label="Method" value={request.method} onChange={e => setRequest({ ...request, method: e.target.value })}>
          {['GET', 'POST', 'DELETE', 'PUT'].map(method => <option key={method}>{method}</option>)}
        </select>
        <input aria-label="Path" value={request.path} spellCheck="false" autoCapitalize="off" autoComplete="off" onChange={e => setRequest({ ...request, path: e.target.value })} />
        <button type="submit" className="demo-button is-main">Send</button>
        {request.method === 'POST' && (
          <input className="webserv-body" aria-label="Request body" placeholder="Request body" value={request.body} onChange={e => setRequest({ ...request, body: e.target.value })} />
        )}
      </form>
      <div className="demo-panel webserv-answer" aria-live="polite">
        <strong className={tone(answer.code)}>{answer.code} {HTTP[answer.code]}</strong>
        <pre tabIndex={0} aria-label="Response">{answer.head}{'\n'}<span>{answer.body}</span></pre>
      </div>
      <ul className="webserv-log" aria-label="Requests handled by the event loop">
        {log.map(({ id, method, path, code }) => <li key={id}><span>fd {id}</span><span>{method}</span><span>{path}</span><span className={tone(code)}>{code}</span></li>)}
      </ul>
    </div>
  );
}
