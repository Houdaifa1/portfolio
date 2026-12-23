// The loop of philosophers.c and table_utils.c, stepped one millisecond at a time.
export class Philo {
  constructor(n, die, eat, sleep, log) {
    Object.assign(this, { n, die, eat, sleep, t: 0, stop: '', log });
    this.forks = Array(n).fill(-1);
    this.p = Array.from({ length: n }, (_, i) => ({
      id: i + 1,
      change: 1,
      ate: 0,
      last: 0,
      st: 'thinking',
      wait: 0,
      next: 'loop',
    }));
  }
  say(p, s) {
    this.log(`${this.t}      ${p.id}   ${s}`);
  }
  run(p, i) {
    const odd = p.id % 2,
      L = i,
      R = (i + 1) % this.n,
      A = odd ? L : R,
      B = odd ? R : L;
    for (;;) {
      if (p.wait > this.t) return;
      if (p.next === 'loop') {
        if (p.id % 2 === p.change % 2) p.next = 'f1';
        else if (!p.ate) {
          p.wait = this.t + this.eat;
          p.next = 'turn';
        } else {
          this.say(p, 'is sleeping');
          p.st = 'sleeping';
          p.wait = this.t + this.sleep;
          p.next = 'think';
        }
      } else if (p.next === 'f1') {
        if (this.forks[A] !== -1) return;
        this.forks[A] = i;
        this.say(p, 'has taken a fork');
        p.next = this.n === 1 ? 'stuck' : 'f2';
      } else if (p.next === 'f2') {
        if (this.forks[B] !== -1) return;
        this.forks[B] = i;
        this.say(p, 'has taken a fork');
        this.say(p, 'is eating');
        p.st = 'eating';
        p.last = this.t;
        p.ate++;
        p.wait = this.t + this.eat;
        p.next = 'drop';
      } else if (p.next === 'drop') {
        this.forks[A] = this.forks[B] = -1;
        p.next = 'turn';
      } else if (p.next === 'think') {
        this.say(p, 'is thinking');
        p.st = 'thinking';
        p.wait = this.t + 1 + Math.max(0, this.eat - this.sleep);
        p.next = 'turn';
      } else if (p.next === 'turn') {
        p.change++;
        p.next = 'loop';
      } else return;
    }
  }
  tick() {
    if (this.stop) return;
    this.t++;
    const o = this.t % 2;
    for (let k = 0; k < this.n; k++) {
      const i = o ? k : this.n - 1 - k;
      this.run(this.p[i], i);
    }
    const d = this.p.find(p => this.t - p.last > this.die);
    if (d) {
      d.st = 'died';
      this.stop = `Philosopher ${d.id} died after ${this.t} ms.`;
      this.log(`${this.t}       ${d.id}     died`);
    }
  }
}

const HAIR = [
    '#EDE7DA',
    '#5B3A22',
    '#1B1A1D',
    '#B9562B',
    '#8E8C92',
    '#E3B04B',
    '#3B2A20',
    '#C9C3B8',
    '#6E4A7E',
    '#2B4A7A',
  ],
  SKIN = ['#E8B48C', '#C98A5E', '#8D5A3A', '#F0C6A2', '#A86E47'];
Philo.prototype.draw = function (cv, t, still) {
  const c = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    n = this.n,
    U = Math.min(W / 640, H / 600),
    k = n > 7 ? 0.74 : n > 5 ? 0.88 : 1,
    R = 205,
    ang = i => (i / n) * Math.PI * 2 - Math.PI / 2;
  c.setTransform(U, 0, 0, U, W / 2, H / 2 + 6 * U);
  c.clearRect(-W, -H, W * 2, H * 2);
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.beginPath();
  c.ellipse(6, 16, 158, 150, 0, 0, 7);
  c.fill();
  c.fillStyle = '#7A4A20';
  c.beginPath();
  c.arc(0, 0, 154, 0, 7);
  c.fill();
  c.fillStyle = '#96602C';
  c.beginPath();
  c.arc(0, -5, 150, 0, 7);
  c.fill();
  c.strokeStyle = 'rgba(60,30,8,.3)';
  c.lineWidth = 2;
  for (let r = 24; r < 150; r += 21) {
    c.beginPath();
    c.arc(0, -5, r, r * 0.13, r * 0.13 + 5.2);
    c.stroke();
  }
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(0, -5, 34, 0, 7);
  c.fill();
  c.strokeStyle = '#B92E1C';
  c.lineWidth = 3;
  c.setLineDash([7, 5]);
  c.beginPath();
  c.arc(0, -5, 28, 0, 7);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = '#B92E1C';
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(0, -5);
    c.rotate((i * Math.PI) / 2 + 0.78);
    c.beginPath();
    c.moveTo(0, -20);
    c.lineTo(7, -10);
    c.lineTo(0, 0);
    c.lineTo(-7, -10);
    c.fill();
    c.restore();
  }
  const bowl = i => [Math.cos(ang(i)) * 98, Math.sin(ang(i)) * 98 - 5];
  this.p.forEach((p, i) => {
    const [x, y] = bowl(i);
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath();
    c.ellipse(3, 7, 34, 31, 0, 0, 7);
    c.fill();
    c.fillStyle = '#F4F0E6';
    c.beginPath();
    c.arc(0, 0, 32, 0, 7);
    c.fill();
    c.fillStyle = '#1F4C9C';
    c.beginPath();
    c.arc(0, 0, 27, 0, 7);
    c.fill();
    c.fillStyle = '#F4F0E6';
    c.beginPath();
    c.arc(0, 0, 24, 0, 7);
    c.fill();
    c.strokeStyle = '#E9AE2B';
    c.lineWidth = 3.4;
    for (let j = 0; j < 6; j++) {
      const a = j * 1.05 + (p.st === 'eating' && !still ? t * 2 : 0);
      c.beginPath();
      c.arc(Math.cos(a) * 6, Math.sin(a) * 6, 12 - (j % 3) * 2, a, a + 4.6);
      c.stroke();
    }
    c.restore();
  });
  const fork = (x, y, a, h) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(k, k);
    c.strokeStyle = h ? '#fff' : '#DDE0E6';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 24);
    c.lineTo(0, -8);
    c.stroke();
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-7, -25);
    c.lineTo(-7, -13);
    c.quadraticCurveTo(0, -3, 7, -13);
    c.lineTo(7, -25);
    c.moveTo(0, -25);
    c.lineTo(0, -8);
    c.stroke();
    c.restore();
  };
  this.fk = this.fk || this.forks.map((_, i) => [ang(i - 0.5), 98]);
  this.forks.forEach((h, i) => {
    let a = ang(i - 0.5),
      r = 98;
    if (h >= 0) {
      const b = ang(h),
        d = Math.atan2(Math.sin(b - a), Math.cos(b - a)) || 0.6;
      a = b - Math.sign(d) * (n === 1 ? 0.5 : 0.27 * k * (n < 4 ? 0.9 : 1));
      r = 140;
    }
    const f = this.fk[i],
      q = still ? 1 : 0.25;
    f[0] += Math.atan2(Math.sin(a - f[0]), Math.cos(a - f[0])) * q;
    f[1] += (r - f[1]) * q;
    if (h < 0) fork(Math.cos(f[0]) * f[1], Math.sin(f[0]) * f[1] - 5, f[0] + Math.PI / 2, false);
  });
  this.p.forEach((p, i) => {
    const a = ang(i),
      x = Math.cos(a) * R,
      y = Math.sin(a) * R - 2,
      left = Math.max(0, 1 - (this.t - p.last) / this.die),
      dead = p.st === 'died',
      eat = p.st === 'eating',
      sl = p.st === 'sleeping',
      skin = dead ? '#9A9CA0' : SKIN[i % 5],
      hair = HAIR[i % 10],
      tt = still ? 0 : t;
    if (eat) {
      const [bx, by] = bowl(i);
      c.strokeStyle = '#E9AE2B';
      c.lineWidth = 3.4 * k;
      for (const o of [-5, 4]) {
        c.beginPath();
        c.moveTo(bx + o, by);
        c.quadraticCurveTo((bx + x) / 2 + Math.sin(tt * 9 + o) * 6, (by + y) / 2, x + o * 0.4, y + 20 * k);
        c.stroke();
      }
    }
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.arc(3, 8, 50, 0, 7);
    c.fill();
    c.lineWidth = 7;
    c.strokeStyle = '#08392A';
    c.fillStyle = '#0A4632';
    c.beginPath();
    c.arc(0, 0, 50, 0, 7);
    c.fill();
    c.stroke();
    c.strokeStyle = dead ? '#B92E1C' : left < 0.3 ? '#FF7A5C' : '#fff';
    if (left > 0) {
      c.beginPath();
      c.arc(0, 0, 50, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2);
      c.stroke();
    }
    c.rotate(dead ? 0.45 : sl ? 0.16 + Math.sin(tt * 2 + i) * 0.03 : eat ? Math.sin(tt * 12 + i) * 0.03 : 0);
    if (eat) c.translate(0, Math.abs(Math.sin(tt * 12 + i)) * 1.6);
    const curly = i % 3 === 1,
      bald = i % 4 === 0,
      long = i % 3 === 2;
    if (long) {
      c.fillStyle = hair;
      c.beginPath();
      c.ellipse(0, 4, 36, 38, 0, 0, 7);
      c.fill();
    }
    c.fillStyle = skin;
    c.beginPath();
    c.arc(-29, 2, 6, 0, 7);
    c.arc(29, 2, 6, 0, 7);
    c.fill();
    c.beginPath();
    c.ellipse(0, 0, 28, 31, 0, 0, 7);
    c.fill();
    c.fillStyle = hair;
    if (curly) {
      for (let j = 0; j < 9; j++) {
        const b = Math.PI + (j / 8) * Math.PI;
        c.beginPath();
        c.arc(Math.cos(b) * 27, -9 + Math.sin(b) * 22, 9, 0, 7);
        c.fill();
      }
    } else if (!bald) {
      c.beginPath();
      c.moveTo(-30, -4);
      c.bezierCurveTo(-32, -42, 32, -42, 30, -4);
      c.bezierCurveTo(22, -20, 8, -22, -4, -18);
      c.bezierCurveTo(-16, -16, -26, -14, -30, -4);
      c.fill();
    } else {
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(s * 28, -8, 6, 12, s * 0.2, 0, 7);
        c.fill();
      }
      c.strokeStyle = '#5FA37F';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 6, 29, Math.PI * 1.13, Math.PI * 1.87);
      c.stroke();
      for (let j = 0; j < 7; j++) {
        const b = Math.PI * (1.17 + j * 0.11);
        c.fillStyle = '#5FA37F';
        c.beginPath();
        c.ellipse(Math.cos(b) * 31, 6 + Math.sin(b) * 31, 6, 3, b + 0.7, 0, 7);
        c.fill();
      }
    }
    c.fillStyle = hair;
    c.beginPath();
    c.moveTo(-26, 6);
    c.bezierCurveTo(-27, 30, -14, 44, 0, 46 + (i % 2) * 8);
    c.bezierCurveTo(14, 44, 27, 30, 26, 6);
    c.bezierCurveTo(18, 14, 10, 11, 0, 11);
    c.bezierCurveTo(-10, 11, -18, 14, -26, 6);
    c.fill();
    c.fillStyle = dead ? '#808286' : '#B4603F';
    c.globalAlpha = dead ? 1 : 0.55;
    c.beginPath();
    c.ellipse(0, 6, 4.5, 7, 0, 0, 7);
    c.fill();
    c.globalAlpha = 1;
    c.fillStyle = '#3A1010';
    c.beginPath();
    c.ellipse(0, 22, eat ? 7 : dead ? 5 : 6, eat ? 2 + Math.abs(Math.sin(tt * 12 + i)) * 5 : sl ? 3 : 1.6, 0, 0, 7);
    c.fill();
    c.strokeStyle = '#231815';
    c.lineWidth = 3;
    for (const s of [-1, 1]) {
      const ex = s * 11,
        ey = -5;
      if (dead) {
        c.beginPath();
        c.moveTo(ex - 4, ey - 4);
        c.lineTo(ex + 4, ey + 4);
        c.moveTo(ex + 4, ey - 4);
        c.lineTo(ex - 4, ey + 4);
        c.stroke();
      } else if (sl) {
        c.beginPath();
        c.arc(ex, ey - 2, 5, 0.3, 2.84);
        c.stroke();
      } else {
        c.fillStyle = '#fff';
        c.beginPath();
        c.ellipse(ex, ey, 5.6, 6.4, 0, 0, 7);
        c.fill();
        c.fillStyle = '#231815';
        c.beginPath();
        c.arc(ex + (eat ? 0 : 1.6), ey + (eat ? 2.4 : -2.4), 3, 0, 7);
        c.fill();
      }
      c.strokeStyle = bald ? '#8d8778' : hair;
      c.beginPath();
      c.moveTo(ex - 7, ey - (p.st === 'thinking' ? 14 : 10));
      c.lineTo(ex + 7, ey - (p.st === 'thinking' ? 13 : 10) - s * (dead ? -2 : 1));
      c.stroke();
      c.strokeStyle = '#231815';
    }
    c.restore();
    if (sl && !dead) {
      c.fillStyle = '#fff';
      c.font = '800 20px "Helvetica Neue", Helvetica, Arial, sans-serif';
      c.textAlign = 'center';
      for (let j = 0; j < 2; j++) {
        const q = still ? 0.4 : (tt * 0.7 + j * 0.5 + i * 0.2) % 1;
        c.globalAlpha = Math.sin(q * Math.PI);
        c.fillText('z', x + 40 * k + q * 14 + j * 5, y - 22 * k - q * 26);
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = eat ? '#E9AE2B' : dead ? '#B92E1C' : '#fff';
    c.beginPath();
    c.arc(x - 40 * k, y - 34 * k, 14, 0, 7);
    c.fill();
    c.fillStyle = eat ? '#1A1405' : dead ? '#fff' : '#0E5A40';
    c.font = '800 17px "Helvetica Neue", Helvetica, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(p.id, x - 40 * k, y - 32.5 * k);
    c.textBaseline = 'alphabetic';
  });
  this.forks.forEach((h, i) => {
    if (h >= 0) {
      const f = this.fk[i];
      fork(Math.cos(f[0]) * f[1], Math.sin(f[0]) * f[1] - 5, f[0] - Math.PI / 2, true);
    }
  });
};
