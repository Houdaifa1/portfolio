// The maps and colours of bonus/maps, the controls of cub3D_bonus.h.
const CUB = [
  {
    n: 'map.cub',
    f: '#E8AC90',
    c: '#120909',
    a: -1.5708,
    m: [
      '11111111111111111111111111',
      '10000000001100011000000001',
      '11000000011100000000000001',
      '10010000000000000000000001',
      '111111111011000001110000011111111',
      '100000000000000001111101111111111',
      '1111D111111111D1111111D1111111111',
      '111100000000000000000000000001111',
      '11111111111111D111111111111111111',
      '1111111111111100000000111',
      '           11100000111111',
      '           10000000010111',
      '           11100000000111',
      '           110000N0010111',
      '1111111111111000000000111111',
      '11000000110000000000000110011',
      '10000000000000000000000000001',
      '10000000000000000000000000001',
      '11000001D10001011110001110001',
      '1111011101100101 110011110001',
      '1111111101111111 111111111111',
      '11111111011111',
      '10000000000011',
      '11110000001111',
      '111111D1111111',
      '11110000011111',
      '11100000001111',
      '110001D1000111',
      '10001000100011',
      '10010000010001',
      '10100000001001',
      '10010000010001',
      '10001000100001',
      '100011D1100001',
      '11D1100011D111',
      '10000000000011',
      '11111111111111',
    ],
  },
  {
    n: 'map2.cub',
    f: '#ADD8E6',
    c: '#000000',
    a: 3.14159,
    m: [
      '11111111111111',
      '1W000000000011',
      '11110000001111',
      '111111D1111111',
      '11110000011111',
      '11100000001111',
      '110001D1000111',
      '10001000100011',
      '10010000010001',
      '10100000001001',
      '10010000010001',
      '10001000100001',
      '100011D1100001',
      '11D1100011D111',
      '10000000000011',
      '11111111111111',
    ],
  },
  {
    n: 'map1.cub',
    f: '#ADD8E6',
    c: '#000000',
    a: -1.5708,
    m: [
      '11111111111111111111111111111111',
      '1N000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000100100000000000001',
      '10000000000001000010000000000001',
      '10000000000010000001000000000001',
      '10000000000100000000100000000001',
      '10000000001000000000010000000001',
      '10000000010000000000001000000001',
      '10000000010000000000001000000001',
      '10000000001000000000010000000001',
      '10000000000100000000100000000001',
      '10000000000010000001000000000001',
      '10000000000001000010000000000001',
      '10000000000000100100000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '10000000000000000000000000000001',
      '11111111111111111111111111111111',
    ],
  },
];

// Horizontal field of view.
const FIELD = 1.34;

class Cub {
  constructor(cv, walls, gun) {
    this.cv = cv;
    this.walls = walls;
    this.gun = gun;
    this.k = {};
    this.v = { f: 0, s: 0, a: 0 };
    this.bob = 0;
    this.shot = 0;
    this.load(0);
  }
  load(i) {
    const M = CUB[i];
    this.i = i;
    this.M = M;
    this.w = Math.max(...M.m.map(r => r.length));
    this.m = M.m.map(r => [...r.padEnd(this.w, ' ')]);
    this.a = M.a;
    this.doors = {};
    this.m.forEach((r, y) =>
      r.forEach((c, x) => {
        if ('NSWE'.includes(c)) {
          this.x = x + 0.5;
          this.y = y + 0.5;
          r[x] = '0';
        }
        if (c === 'D') this.doors[x + ',' + y] = { o: 0, t: 0 };
      }),
    );
    // Never start with the nose on a wall: turn to the longest open view.
    if (this.view(this.a) < 2) {
      const turns = [0, 1, 2, 3].map(n => (n * Math.PI) / 2);
      this.a = turns.reduce((best, turn) => (this.view(turn) > this.view(best) ? turn : best));
    }
  }
  view(angle) {
    let steps = 1;
    while (steps < 40 && this.at(this.x + Math.cos(angle) * steps, this.y + Math.sin(angle) * steps) === '0') steps++;
    return steps;
  }
  at(x, y) {
    return (this.m[y] || [])[x] || '1';
  }
  solid(x, y) {
    x = Math.floor(x);
    y = Math.floor(y);
    const c = this.at(x, y);
    return c === 'D' ? this.doors[x + ',' + y].o < 0.8 : c !== '0';
  }
  free(x, y) {
    const r = 0.22;
    return (
      !this.solid(x - r, y - r) && !this.solid(x + r, y - r) && !this.solid(x - r, y + r) && !this.solid(x + r, y + r)
    );
  }
  busy() {
    const v = this.v;
    return (
      Object.values(this.k).some(Boolean) ||
      Math.abs(v.f) + Math.abs(v.s) + Math.abs(v.a) > 0.01 ||
      this.shot > 0 ||
      Object.values(this.doors).some(d => d.o !== d.t)
    );
  }
}

// cub3D: one textured strip per screen column, flat floor and ceiling, eleven gun frames and the minimap; the C project's method with new art.
// The pictures are decoded once, away from the page, as soon as this file is loaded.
let loaded;
export function pictures() {
  const get = async src => createImageBitmap(await (await fetch(src)).blob());
  loaded ??= Promise.all([get('/games/walls.webp'), get('/games/gun.webp')]).then(async ([walls, gun]) => {
    const mips = [];
    for (let n = 512; n >= 32; n /= 2) {
      const c = document.createElement('canvas'), from = mips.at(-1) ?? { c: walls, n: 512 };
      c.width = n * 5;
      c.height = n;
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      for (let t = 0; t < 5; t++) x.drawImage(from.c, t * from.n, 0, from.n, from.n, t * n, 0, n, n);
      mips.push({ c, n });
      await new Promise(done => setTimeout(done, 20));
    }
    return { mips, gun };
  });
  loaded.catch(() => { loaded = null; });
  return loaded;
}

export class CubView extends Cub {
  constructor(cv) {
    super(cv);
    this.ready = false;
    this.fr = 0;
    this.ft = 0;
    pictures().then(({ mips, gun }) => {
      this.mips = mips;
      this.gun = gun;
      this.ready = true;
      this.onready && this.onready();
    }).catch(() => {});
  }
  load(i) {
    super.load(i);
    this.h = this.m.length;
    this.fr = 0;
  }
  // Space opens the door in front, and every door shuts itself once you are two cells away
  door() {
    const q = Math.round(this.a / (Math.PI / 2)),
      x = Math.floor(this.x) + Math.round(Math.cos((q * Math.PI) / 2)),
      y = Math.floor(this.y) + Math.round(Math.sin((q * Math.PI) / 2)),
      d = this.doors[x + ',' + y];
    if (d && !d.t) {
      d.t = 1;
      this.beep && this.beep('door');
    }
    return !!d;
  }
  fire() {
    if (this.fr) return;
    this.fr = 1;
    this.ft = 0;
    this.beep && this.beep('shot');
  }
  step(dt) {
    const k = this.k,
      v = this.v,
      e = 1 - Math.exp(-dt * 14),
      num = (a, b) => (+a || 0) - (+b || 0),
      f = num(k.f, k.b) + (k.y || 0),
      s = num(k.r, k.l) + (k.x || 0),
      n = Math.max(1, Math.hypot(f, s));
    v.f += ((f / n) * 3.4 - v.f) * e;
    v.s += ((s / n) * 3.4 - v.s) * e;
    v.a += (num(k.tr, k.tl) * 2.1 - v.a) * e;
    this.a += v.a * dt;
    const c = Math.cos(this.a),
      z = Math.sin(this.a),
      nx = this.x + (c * v.f - z * v.s) * dt,
      ny = this.y + (z * v.f + c * v.s) * dt;
    if (this.free(nx, this.y)) this.x = nx;
    if (this.free(this.x, ny)) this.y = ny;
    this.bob += Math.hypot(v.f, v.s) * dt * 2.4;
    if (this.fr) {
      this.ft += dt;
      while (this.ft > 5 / 60) {
        this.ft -= 5 / 60;
        this.fr = (this.fr + 1) % 11;
        if (!this.fr) break;
      }
    }
    for (const q in this.doors) {
      const d = this.doors[q],
        [x, y] = q.split(',').map(Number);
      if (d.t && Math.max(Math.abs(x + 0.5 - this.x), Math.abs(y + 0.5 - this.y)) > 1.6) d.t = 0;
      d.o += Math.max(-dt * 3, Math.min(dt * 3, d.t - d.o));
    }
    this.draw();
  }
  busy() {
    return !this.ready || this.fr > 0 || super.busy();
  }
  draw() {
    const cv = this.cv,
      c = cv.getContext('2d', { alpha: false }),
      W = cv.width,
      H = cv.height,
      M = this.M;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = M.c;
    c.fillRect(0, 0, W, H / 2);
    c.fillStyle = M.f;
    c.fillRect(0, H / 2, W, H / 2);
    let g = c.createLinearGradient(0, H / 2, 0, H);
    g.addColorStop(0, 'rgba(14,7,6,.94)');
    g.addColorStop(0.3, 'rgba(24,12,10,.7)');
    g.addColorStop(1, 'rgba(34,18,14,.42)');
    c.fillStyle = g;
    c.fillRect(0, H / 2, W, H / 2);
    if (!this.ready) return;
    const flash = this.fr === 1 || this.fr === 3 || this.fr === 5,
      ca = Math.cos(this.a),
      sa = Math.sin(this.a),
      proj = Math.max(W, H * 1.05) / 2 / Math.tan(FIELD / 2),
      pl = W / 2 / proj,
      st = Math.max(1, Math.round(W / 1100));
    c.imageSmoothingEnabled = true;
    for (let i = 0; i < W; i += st) {
      const p = ((2 * (i + st / 2)) / W - 1) * pl,
        dx = ca - sa * p,
        dy = sa + ca * p;
      let mx = Math.floor(this.x),
        my = Math.floor(this.y);
      const ex = Math.abs(1 / dx),
        ey = Math.abs(1 / dy),
        sx = dx < 0 ? -1 : 1,
        sy = dy < 0 ? -1 : 1;
      let tx = (dx < 0 ? this.x - mx : mx + 1 - this.x) * ex,
        ty = (dy < 0 ? this.y - my : my + 1 - this.y) * ey,
        q = 0.1,
        u = 0,
        tex = 0,
        side = 0;
      for (let n = 0; n < 90; n++) {
        if (tx < ty) {
          q = tx;
          tx += ex;
          mx += sx;
          side = 0;
        } else {
          q = ty;
          ty += ey;
          my += sy;
          side = 1;
        }
        const cell = this.at(mx, my);
        if (cell === '0') continue;
        u = side ? this.x + q * dx : this.y + q * dy;
        u -= Math.floor(u);
        if (cell === 'D') {
          const o = this.doors[mx + ',' + my].o;
          if (o > 0.99) continue;
          const h = o / 2;
          if (o > 0) {
            if (Math.abs(u - 0.5) < h) continue;
            u = u < 0.5 ? u + h : u - h;
          }
          tex = 4;
        } else {
          if (side ? sy > 0 : sx < 0) u = 1 - u;
          tex = side ? (sy < 0 ? 0 : 1) : sx < 0 ? 3 : 2;
        }
        break;
      }
      const h = proj / Math.max(q, 0.05),
        y = (H - h) / 2,
        m = this.mips[Math.max(0, Math.min(this.mips.length - 1, Math.floor(Math.log2(512 / h) + 0.4)))],
        N = m.n,
        a = Math.min(0.8, Math.max(0, (q - 1) / 13)) + (side ? 0 : 0.1) - (flash ? 0.12 : 0);
      if (h > H) {
        const k = H / h;
        c.drawImage(m.c, tex * N + Math.min(N - 1.01, u * N), (N * (1 - k)) / 2, 1, N * k, i, 0, st, H);
      } else c.drawImage(m.c, tex * N + Math.min(N - 1.01, u * N), 0, 1, N, i, y, st, h);
      if (a > 0.01) {
        c.fillStyle = `rgba(0,0,0,${a.toFixed(3)})`;
        c.fillRect(i, Math.max(0, y - 1), st, Math.min(H, h + 2));
      }
    }
    const G = this.gun;
    if (G) {
      const fw = G.naturalWidth / 4,
        fh = G.naturalHeight / 3,
        gh = H * 0.58,
        gw = (gh * fw) / fh,
        f = this.fr,
        b = Math.sin(this.bob),
        k = Math.min(1, Math.hypot(this.v.f, this.v.s) / 3.4);
      this.sway = k;
      c.drawImage(
        G,
        (f % 4) * fw + 1,
        Math.floor(f / 4) * fh + 1,
        fw - 2,
        fh - 3,
        (W - gw) / 2 + W * 0.015 + b * k * W * 0.006,
        H - gh + 2 + Math.abs(b) * k * H * 0.012,
        gw,
        gh,
      );
    }
    this.mini();
  }
  // The same window of 13 by 13 cells as minimap_bonus.c, drawn as a small plan: stone walls, orange doors, a red arrow and what you can see
  mini() {
    const c = this.cv.getContext('2d'),
      W = this.cv.width,
      H = this.cv.height,
      z = (W > H ? W * 0.145 : W * 0.31) / 13,
      m = z * 1.1,
      S = z * 13,
      fit = (p, n) => Math.max(0, Math.min(p - 6.5, n - 13)),
      ox = fit(this.x, this.w),
      oy = fit(this.y, this.h),
      at = (x, y) => (this.m[y] || [])[x] || ' ';
    c.save();
    c.translate(m, m);
    c.beginPath();
    c.roundRect
      ? c.roundRect(-z * 0.45, -z * 0.45, S + z * 0.9, S + z * 0.9, z * 0.7)
      : c.rect(-z * 0.45, -z * 0.45, S + z * 0.9, S + z * 0.9);
    c.fillStyle = 'rgba(12,8,8,.78)';
    c.fill();
    c.beginPath();
    c.rect(0, 0, S, S);
    c.clip();
    c.translate(-ox * z, -oy * z);
    const X0 = Math.floor(ox),
      Y0 = Math.floor(oy),
      px = this.x * z,
      py = this.y * z,
      each = f => {
        for (let y = Y0; y < Y0 + 15; y++) for (let x = X0; x < X0 + 15; x++) f(x, y, at(x, y));
      };
    c.fillStyle = '#6E5B50';
    each((x, y, t) => {
      if (t === '0' || t === 'D') c.fillRect(x * z - 0.5, y * z - 0.5, z + 1, z + 1);
    });
    const R = 5.2 * z,
      g = c.createRadialGradient(px, py, 0, px, py, R);
    g.addColorStop(0, 'rgba(255,226,170,.75)');
    g.addColorStop(1, 'rgba(255,226,170,0)');
    c.save();
    c.beginPath();
    each((x, y, t) => {
      if (t === '0' || t === 'D') c.rect(x * z, y * z, z, z);
    });
    c.clip();
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(px, py);
    c.arc(px, py, R, this.a - FIELD / 2, this.a + FIELD / 2);
    c.fill();
    c.restore();
    c.strokeStyle = '#F0E2CC';
    c.lineWidth = Math.max(1.2, z * 0.16);
    c.lineCap = 'round';
    c.beginPath();
    each((x, y, t) => {
      if (t !== '0' && t !== 'D') return;
      for (const [a, b, p, q, r, s] of [
        [0, -1, 0, 0, 1, 0],
        [0, 1, 0, 1, 1, 1],
        [-1, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 1],
      ]) {
        const n = at(x + a, y + b);
        if (n === '1' || n === ' ') {
          c.moveTo((x + p) * z, (y + q) * z);
          c.lineTo((x + r) * z, (y + s) * z);
        }
      }
    });
    c.stroke();
    each((x, y, t) => {
      if (t !== 'D') return;
      const d = this.doors[x + ',' + y],
        o = d ? d.o : 0,
        v = at(x - 1, y) === '0' || at(x + 1, y) === '0';
      c.fillStyle = '#FF8633';
      const l = (1 - o * 0.75) / 2;
      for (const k of [0, 1]) {
        const u = k ? 1 - l : 0;
        v
          ? c.fillRect((x + 0.34) * z, (y + u) * z, z * 0.32, l * z)
          : c.fillRect((x + u) * z, (y + 0.34) * z, l * z, z * 0.32);
      }
    });
    c.translate(px, py);
    c.rotate(this.a);
    c.fillStyle = '#FF3B2F';
    c.strokeStyle = '#fff';
    c.lineWidth = Math.max(1, z * 0.1);
    c.beginPath();
    c.moveTo(z * 0.72, 0);
    c.lineTo(-z * 0.46, z * 0.46);
    c.lineTo(-z * 0.2, 0);
    c.lineTo(-z * 0.46, -z * 0.46);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
}
