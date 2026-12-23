const ROOT = '/home/houdaifa/42/projects';
const PROJECTS = {
  ft_transcendence: 'NestJS, Socket.io and PostgreSQL. A multiplayer air hockey platform.',
  webserv: 'An HTTP/1.1 server in C++ with epoll and CGI.',
  inception: 'nginx, WordPress and MariaDB in Docker Compose.',
  minishell: 'A Unix shell in C: fork, execve, pipe, dup2, waitpid.',
  push_swap: 'Sorting with two stacks and eleven moves.',
  so_long: 'A 2D game in C with MinilibX.',
  cub3d: 'A raycasting engine in C with MinilibX.',
};
const FILES = {
  [`${ROOT}/README.md`]: '# Houdaifa Drahm, 42 Network\nBuilding from scratch since day one.\n',
  [`${ROOT}/Makefile`]: 'all: build test deploy\nbuild:\n\tdocker-compose up --build -d\n',
  [`${ROOT}/resume.pdf`]: 'HOUDAIFA DRAHM, Backend & DevOps Engineer\n',
  ...Object.fromEntries(
    Object.entries(PROJECTS).map(([name, about]) => [`${ROOT}/${name}/README.md`, `# ${name}\n${about}\n`]),
  ),
};

// minishell: tokenizer, quotes, $VAR, pipes, redirections, heredocs and the seven builtins
export class Shell {
  constructor() {
    this.env = { USER: 'houdaifa', HOME: '/home/houdaifa', PWD: ROOT, PATH: '/bin:/usr/bin', SHELL: 'minishell' };
    this.code = 0;
    this.doc = null;
    this.fs = { ...FILES };
  }
  dir(p) {
    return p === '/' || Object.keys(this.fs).some(f => f.startsWith(p + '/')) || (this.made || []).includes(p);
  }
  path(p) {
    const o = [];
    (p[0] === '/' ? p : this.env.PWD + '/' + p).split('/').forEach(s => {
      if (s === '..') o.pop();
      else if (s && s !== '.') o.push(s);
    });
    return '/' + o.join('/');
  }
  lex(s) {
    const out = [];
    let w = null,
      i = 0;
    const push = () => {
      if (w !== null) {
        out.push({ w });
        w = null;
      }
    };
    const dollar = () => {
      if (s[i + 1] === '?') {
        i += 2;
        return String(this.code);
      }
      const m = /^\$([A-Za-z_]\w*)/.exec(s.slice(i));
      if (!m) {
        i++;
        return '$';
      }
      i += m[0].length;
      return this.env[m[1]] ?? '';
    };
    while (i < s.length) {
      const c = s[i];
      if (c === "'") {
        const e = s.indexOf("'", i + 1);
        if (e < 0) return null;
        w = (w ?? '') + s.slice(i + 1, e);
        i = e + 1;
      } else if (c === '"') {
        w = w ?? '';
        i++;
        while (s[i] !== '"') {
          if (i >= s.length) return null;
          if (s[i] === '$') w += dollar();
          else w += s[i++];
        }
        i++;
      } else if (c === '$') {
        const v = dollar();
        if (v || w !== null) w = (w ?? '') + v;
      } else if (/\s/.test(c)) {
        push();
        i++;
      } else if ('|<>'.includes(c)) {
        push();
        const d = c !== '|' && s[i + 1] === c ? c + c : c;
        out.push({ op: d });
        i += d.length;
      } else {
        w = (w ?? '') + c;
        i++;
      }
    }
    push();
    return out;
  }
  parse(line) {
    const bad = 'minishell: syntax error near unexpected token \n',
      t = this.lex(line);
    if (!t) return bad;
    const cmds = [{ a: [], r: [] }];
    for (let i = 0; i < t.length; i++) {
      const k = t[i],
        c = cmds[cmds.length - 1];
      if (k.w !== undefined) c.a.push(k.w);
      else if (k.op === '|') {
        if (!c.a.length && !c.r.length) return bad;
        cmds.push({ a: [], r: [] });
      } else {
        if (!t[i + 1] || t[i + 1].op) return bad;
        c.r.push([k.op, t[++i].w]);
      }
    }
    const l = cmds[cmds.length - 1];
    return t.length && !l.a.length && !l.r.length ? bad : cmds;
  }
  feed(line) {
    if (this.doc) {
      const d = this.doc;
      if (line === d.end) {
        this.doc = null;
        return this.exec(d.cmds, d.text);
      }
      d.text += line.replace(/\$(\w+)/g, (_, v) => this.env[v] ?? '') + '\n';
      return '';
    }
    const c = this.parse(line);
    if (typeof c === 'string') {
      this.code = 2;
      return c;
    }
    if (!c[0].a.length && !c[0].r.length) return '';
    for (const k of c)
      for (const [o, f] of k.r)
        if (o === '<<') {
          this.doc = { end: f, cmds: c, text: '' };
          return '';
        }
    return this.exec(c, '');
  }
  exec(cmds, doc) {
    let inp = '',
      err = '',
      one = cmds.length === 1;
    for (const { a, r } of cmds) {
      let to = null,
        fail = false;
      for (const [o, f] of r) {
        const p = this.path(f);
        if (o === '<<') inp = doc;
        else if (o === '<') {
          if (this.fs[p] === undefined) {
            err += `minishell: '${f}': No such file or directory\n`;
            this.code = 1;
            fail = true;
            break;
          }
          inp = this.fs[p];
        } else {
          if (o === '>' || this.fs[p] === undefined) this.fs[p] = '';
          to = p;
        }
      }
      if (fail) {
        inp = '';
        continue;
      }
      if (!a.length) {
        inp = '';
        continue;
      }
      const [out, e, code] = this.cmd(a, inp, one);
      err += e || '';
      this.code = code || 0;
      if (to) {
        this.fs[to] += out;
        inp = '';
      } else inp = out;
    }
    return err + inp;
  }
  cmd([n, ...a], inp, one) {
    const E = this.env,
      flag = f => a.some(x => /^-[a-z]+$/.test(x) && x.includes(f)),
      files = a.filter(x => !/^-\w+$/.test(x)),
      ls = s => s.replace(/\n$/, '').split('\n');
    const read = l => {
      if (!l.length) return [inp, ''];
      let o = '',
        e = '';
      for (const f of l) {
        const p = this.path(f);
        if (this.fs[p] !== undefined) o += this.fs[p];
        else e += `${n}: ${f}: ${this.dir(p) ? 'Is a directory' : 'No such file or directory'}\n`;
      }
      return [o, e];
    };
    switch (n) {
      case 'echo': {
        let k = 0;
        while (/^-n+$/.test(a[k] || '')) k++;
        return [a.slice(k).join(' ') + (k ? '' : '\n')];
      }
      case 'pwd':
        return [E.PWD + '\n'];
      case 'cd': {
        const p = this.path(a[0] || E.HOME);
        if (!this.dir(p)) return ['', `cd: ${a[0]}: No such file or directory\n`, 1];
        if (one) {
          E.OLDPWD = E.PWD;
          E.PWD = p;
        }
        return [''];
      }
      case 'env':
        return [
          Object.entries(E)
            .map(([k, v]) => `${k}=${v}\n`)
            .join(''),
        ];
      case 'export': {
        if (!a.length)
          return [
            Object.keys(E)
              .sort()
              .map(k => `declare -x ${k}="${E[k]}"\n`)
              .join(''),
          ];
        let e = '';
        for (const x of a) {
          const m = /^([A-Za-z_]\w*)(?:=(.*))?$/s.exec(x);
          if (!m) e += `export: '${x}': not a valid identifier\n`;
          else if (one && m[2] !== undefined) E[m[1]] = m[2];
        }
        return ['', e, e ? 1 : 0];
      }
      case 'unset':
        if (one) a.forEach(k => delete E[k]);
        return [''];
      case 'exit':
        return ['exit\nThis one stays open. The C version would have left.\n'];
      case 'ls': {
        const p = this.path(files[0] || '.');
        if (this.fs[p] !== undefined) return [files[0] + '\n'];
        if (!this.dir(p)) return ['', `ls: ${files[0]}: No such file or directory\n`, 1];
        const b = p === '/' ? '/' : p + '/',
          s = new Set(
            Object.keys(this.fs)
              .filter(f => f.startsWith(b))
              .map(f => f.slice(b.length).split('/')[0]),
          );
        return [
          [...s]
            .sort()
            .map(x => {
              const f = this.fs[b + x];
              return flag('l')
                ? `${f === undefined ? 'drwxr-xr-x' : '-rw-r--r--'} visitor ${String(f === undefined ? 64 : f.length).padStart(4)} ${x}\n`
                : x + '\n';
            })
            .join(''),
        ];
      }
      case 'cat': {
        const [o, e] = read(files);
        return [o, e, e ? 1 : 0];
      }
      case 'grep': {
        const [q, ...f] = files;
        if (q === undefined) return ['', 'usage: grep [-ivc] pattern [file]\n', 2];
        const [t, e] = read(f);
        let m;
        try {
          m = new RegExp(q, flag('i') ? 'i' : '');
        } catch {
          m = { test: s => s.includes(q) };
        }
        const l = t ? ls(t).filter(x => m.test(x) !== flag('v')) : [];
        return [flag('c') ? l.length + '\n' : l.map(x => x + '\n').join(''), e, l.length ? 0 : 1];
      }
      case 'wc': {
        const [t, e] = read(files),
          v = [(t.match(/\n/g) || []).length, (t.match(/\S+/g) || []).length, t.length],
          k = [flag('l'), flag('w'), flag('c')],
          all = !k.some(Boolean);
        return [
          v
            .filter((_, i) => all || k[i])
            .map(x => String(x).padStart(8))
            .join('') + '\n',
          e,
          e ? 1 : 0,
        ];
      }
      case 'sort': {
        const [t, e] = read(files);
        let l = t ? ls(t).sort(flag('n') ? (x, y) => parseFloat(x) - parseFloat(y) : undefined) : [];
        if (flag('r')) l.reverse();
        return [l.map(x => x + '\n').join(''), e];
      }
      case 'uniq': {
        const [t, e] = read(files);
        return [
          t
            ? ls(t)
                .filter((x, i, l) => x !== l[i - 1])
                .map(x => x + '\n')
                .join('')
            : '',
          e,
        ];
      }
      case 'head':
      case 'tail': {
        const i = a.indexOf('-n'),
          k = i >= 0 ? +a[i + 1] : 10,
          f = files.filter((_, j) => !(i >= 0 && _ === a[i + 1])),
          [t, e] = read(f),
          l = t ? ls(t) : [];
        return [(n === 'head' ? l.slice(0, k) : l.slice(-k)).map(x => x + '\n').join(''), e];
      }
      case 'rm': {
        let e = '';
        files.forEach(f => {
          const p = this.path(f);
          if (this.fs[p] === undefined) e += `rm: ${f}: No such file or directory\n`;
          else delete this.fs[p];
        });
        return ['', e, e ? 1 : 0];
      }
      case 'mkdir':
        (this.made = this.made || []).push(...files.map(f => this.path(f)));
        return [''];
      case 'touch':
        files.forEach(f => {
          this.fs[this.path(f)] ??= '';
        });
        return [''];
      case 'whoami':
        return [(E.USER || 'visitor') + '\n'];
      case 'date':
        return [new Date().toString().slice(0, 24) + '\n'];
      default:
        return [
          '',
          n.includes('/') ? `minishell: ${n}: No such file or directory\n` : `minishell: command not found: ${n}\n`,
          127,
        ];
    }
  }
}
