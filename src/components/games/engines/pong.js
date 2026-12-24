import { PongView } from './pong-art';

// The rules of backend_srcs/src/game/game.service.ts: the same speeds, bounces and goals.
export class Pong {
  constructor(cv, say) {
    this.cv = cv;
    this.say = say;
    this.view = new PongView(cv);
    this.mode = 'Joker';
    this.easy = true;
    this.human = false;
    this.start();
  }
  start() {
    this.s = {
      b: { x: 500, y: 300, vx: 0, vy: 0 },
      l: { x: 50, y: 300, tx: 50, ty: 300 },
      r: { x: 950, y: 300, tx: 950, ty: 300 },
      sl: 0,
      sr: 0,
    };
    this.v = { b: { x: 500, y: 300 }, l: { x: 50, y: 300 }, r: { x: 950, y: 300 } };
    this.ai = { l: this.mind(), r: this.mind() };
    this.over = false;
    this.acc = 0;
  }
  mind() {
    return { ty: 300, tx: 850, last: 0, off: 0, lock: false };
  }
  think(side, dt) {
    const { b } = this.s,
      m = this.ai[side],
      f = side === 'l',
      X = f ? 1000 - b.x : b.x,
      VX = f ? -b.vx : b.vx,
      e = this.easy,
      rnd = Math.random;
    m.last += dt;
    if (m.last >= (e ? 350 : 200)) {
      m.last = 0;
      if (b.vx === 0 && b.vy === 0) {
        m.lock = false;
        m.ty = b.y + (rnd() - 0.5) * (e ? 80 : 30);
        m.tx = Math.max(545, Math.min(955, X));
      } else if (X > 500) {
        if (X > 850 && (b.y < 200 || b.y > 400)) {
          m.ty = 300 + (rnd() - 0.5) * 80;
          m.tx = 920 + rnd() * 30;
          m.lock = false;
        } else {
          if (!m.lock) {
            m.lock = true;
            m.off =
              rnd() < 1 - (e ? 0.4 : 0.2)
                ? (rnd() - 0.5) * (e ? 90 : 60)
                : (rnd() < 0.5 ? -1 : 1) * ((e ? 50 : 60) + rnd() * (e ? 40 : 30));
          }
          const k = e ? 3 : 6;
          m.ty = b.y + b.vy * k + m.off;
          m.tx = X + VX * k + 30 + rnd() * 30;
        }
      } else {
        m.lock = false;
        m.tx = 860 + (rnd() - 0.5) * 40;
        m.ty = b.y + (rnd() - 0.5) * (e ? 120 : 60);
      }
      m.ty = Math.max(45, Math.min(555, m.ty));
      m.tx = Math.max(545, Math.min(955, m.tx));
    }
    const p = this.s[side];
    p.tx = f ? 1000 - m.tx : m.tx;
    p.ty = m.ty;
  }
  aim(x, y) {
    const p = this.s.r;
    p.tx = Math.max(545, Math.min(955, x));
    p.ty = Math.max(45, Math.min(555, y));
  }
  goal() {
    Object.assign(this.s.b, { x: 500, y: 300, vx: 0, vy: 0 });
    this.s.l.x = 50;
    this.s.r.x = 950;
    this.s.l.y = this.s.r.y = 300;
  }
  tick(dt) {
    const s = this.s,
      b = s.b,
      sp = 18 * (dt / 16),
      as = sp * (this.easy ? 0.55 : 0.7),
      k = dt / 16;
    this.think('l', dt);
    if (!this.human) this.think('r', dt);
    const go = (p, v) => {
      const dx = p.tx - p.x,
        dy = p.ty - p.y,
        d = Math.hypot(dx, dy);
      if (d < v) {
        p.x = p.tx;
        p.y = p.ty;
      } else {
        p.x += (dx / d) * v;
        p.y += (dy / d) * v;
      }
    };
    go(s.l, as);
    go(s.r, this.human ? sp : as);
    b.x += b.vx * k;
    b.y += b.vy * k;
    if (b.y <= 25) {
      b.vy *= -1;
      b.y = 25;
    } else if (b.y >= 575) {
      b.vy *= -1;
      b.y = 575;
    }
    if (b.x <= 25) {
      if (b.y > 200 && b.y < 400) {
        s.sr++;
        this.view.goal({ ...b }, 'r');
        this.goal();
        this.end();
        return;
      }
      b.vx *= -1;
      b.x = 25;
    } else if (b.x >= 975) {
      if (b.y > 200 && b.y < 400) {
        s.sl++;
        this.view.goal({ ...b }, 'l');
        this.goal();
        this.end();
        return;
      }
      b.vx *= -1;
      b.x = 975;
    }
    for (const p of [s.l, s.r]) {
      const dx = b.x - p.x,
        dy = b.y - p.y,
        d = Math.hypot(dx, dy);
      if (d < 70) {
        const nx = d ? dx / d : 1,
          ny = d ? dy / d : 0;
        b.vx = nx * 14;
        b.vy = ny * 14;
        b.x = p.x + nx * 70;
        b.y = p.y + ny * 70;
        this.view.hit(p.x + nx * 45, p.y + ny * 45, nx, ny, p === s.l ? 'l' : 'r');
        this.beep && this.beep('hit');
      }
    }
    const v = Math.hypot(b.vx, b.vy);
    if (v > 0.5 && v < 10) {
      b.vx *= 10 / v;
      b.vy *= 10 / v;
    }
  }
  end() {
    const { sl, sr } = this.s;
    if (sl < 10 && sr < 10) return;
    this.over = true;
    const won = sr > sl,
      xp = Math.max(10, 20 + Math.abs(sl - sr) * 5);
    if (this.human)
      this.say(
        won
          ? `You win ${sr} to ${sl}. On the server that is worth ${xp} XP.`
          : `The computer wins ${sl} to ${sr}. You still get ${sr * 0.5} XP.`,
      );
    else this.start();
  }
  frame(dt, still) {
    const V = this.view,
      old = { ...this.s.b };
    if (!this.over && !V.g && !this.paused) {
      this.acc = Math.min(100, this.acc + dt);
      while (this.acc >= 16 && !this.over && !V.g) {
        this.tick(16);
        this.acc -= 16;
      }
    }
    const L = (a, b, t) => {
        a.x += (b.x - a.x) * t;
        a.y += (b.y - a.y) * t;
      },
      r = Math.min(1.5, dt / 16);
    L(this.v.b, this.s.b, 1 - 0.2 ** r);
    L(this.v.l, this.s.l, 1 - 0.6 ** r);
    L(this.v.r, this.s.r, 1 - 0.6 ** r);
    V.draw(this, this.mode, dt, {
      sl: this.s.sl,
      sr: this.s.sr,
      still,
      over: this.over && !V.g,
      won: this.s.sl > this.s.sr ? 'l' : 'r',
    });
  }
}
