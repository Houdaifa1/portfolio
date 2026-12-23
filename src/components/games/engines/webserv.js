// webserv: status lines, headers and error page as HttpResponse.cpp and ErrorHandler.cpp send them
export const HTTP = {
  200: 'OK',
  201: 'Created',
  400: 'Bad Request',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  413: 'Payload Too Large',
};
export function serve(files, method, target, body) {
  const [path, qs = ''] = target.split('?'),
    size = s => new TextEncoder().encode(s).length;
  const send = (code, type, b, close) => ({
    code,
    head: `HTTP/1.1 ${code} ${HTTP[code]}\nContent-Type: ${type}\nContent-Length: ${size(b)}\n${close ? 'Connection: close\n' : ''}`,
    body: b,
  });
  const fail = c =>
    send(
      c,
      'text/html',
      `<!DOCTYPE html>\n<html lang="en">\n<head><title>${c} ${HTTP[c]}</title></head>\n<body>\n<h1>${c} ${HTTP[c]}</h1>\n<p>The server encountered an error and could not complete your request.</p>\n</body></html>\n`,
    );
  if (!path.startsWith('/') || /\s/.test(target)) return fail(400);
  if (path.includes('..')) return fail(403);
  if (!['GET', 'POST', 'DELETE'].includes(method)) return fail(405);
  if (path.startsWith('/cgi-bin/')) {
    if (method === 'DELETE') return fail(405);
    if (path !== '/cgi-bin/hello.py') return fail(404);
    const q = new URLSearchParams(method === 'POST' ? body : qs);
    return send(
      200,
      'text/html',
      `<h1>Hello ${(q.get('name') || 'stranger').replace(/[<>&]/g, '')}</h1>\n<p>REQUEST_METHOD=${method}</p>\n<p>QUERY_STRING=${qs.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c])}</p>\n`,
    );
  }
  if (method === 'POST') {
    if (!/^\/upload\/[\w.-]+$/.test(path)) return fail(path.startsWith('/upload') ? 400 : 405);
    if (size(body) > 1024) return fail(413);
    files[path] = body;
    return send(
      201,
      'text/html',
      `<h1>201 Created</h1>\n<p>The resource <strong>${path}</strong> has been successfully created.</p>\n`,
      true,
    );
  }
  if (path === '/private') return fail(403);
  if (method === 'DELETE') {
    if (files[path] === undefined) return fail(404);
    if (!path.startsWith('/upload/')) return fail(403);
    delete files[path];
    return send(
      200,
      'text/html',
      `<h1>File Deleted</h1>\n<p>The resource <strong>${path}</strong> was successfully deleted.</p>\n<a href="/">Return Home</a>\n`,
      true,
    );
  }
  const p = path === '/' ? '/index.html' : path;
  if (files[p] !== undefined) return send(200, /html$/.test(p) ? 'text/html' : 'text/plain', files[p]);
  if (/^\/upload\/?$/.test(path)) {
    const l = Object.keys(files).filter(f => f.startsWith('/upload/'));
    return send(
      200,
      'text/html',
      `<h1>Index of /upload/</h1>\n${l.map(f => `<a href="${f}">${f.slice(8)}</a>`).join('\n') || 'empty'}\n`,
    );
  }
  return fail(404);
}
