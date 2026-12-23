// The maze of maps/map2.ber with three ghosts.
const MAP = [
  '11111111111111111111111111',
  '1CCCCCCCCCCC11CCCCCCCCCCC1',
  '1C1111C1111C11C1111C1111C1',
  '1C1111C1111C11C1111C1111C1',
  '1C1111C1111C11C1111C1111C1',
  '1CCCCVCCCCCCCCCCCCCCVCCCC1',
  '1C111CC1C11111111C1CC111C1',
  '1CCCCCC1CCCC11CCCC1CCCCCC1',
  '1C1111C111101101111C1111C1',
  '1C1111C1CCCCPCCCCC1C1111C1',
  '1C1111C101CCCCCC101C1111C1',
  '1ECCCCCCCCCCCCCCCCCCCCCCC1',
  '111111C101111111101C111111',
  '111111C1CCCCVCCCCC1C111111',
  '111111C101111111101C111111',
  '1CCCCCCCCCCC11CCCCCCCCCCC1',
  '11111111111111111111111111',
];
export const WIDTH = MAP[0].length;
export const HEIGHT = MAP.length;

const DIRECTIONS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const OPPOSITE = { left: 'right', right: 'left', up: 'down', down: 'up' };
const ALL = Object.keys(DIRECTIONS);
const PLAYER_SPEED = 6.4;
// The ghosts hunt for seven seconds, then drift to their corners for three.
const HUNT = 10;
const REST = 3;
const GHOSTS = [
  { colour: '#ff4d4d', speed: 3.9, plan: 'chase', corner: [24, 1] },
  { colour: '#ff9ad5', speed: 3.5, plan: 'ambush', corner: [1, 1] },
  { colour: '#ffb347', speed: 3.1, plan: 'flank', corner: [24, 15] },
];

const wall = (x, y) => MAP[y]?.[x] === '1' || MAP[y]?.[x] === undefined;
const key = (x, y) => y * WIDTH + x;

// Steps to every tile from one tile, by breadth first search.
function distances(x, y, blocked) {
  const steps = new Int16Array(WIDTH * HEIGHT).fill(-1);
  const queue = [[x, y]];
  steps[key(x, y)] = 0;
  for (const [cx, cy] of queue) {
    for (const [dx, dy] of Object.values(DIRECTIONS)) {
      const nx = cx + dx,
        ny = cy + dy,
        k = key(nx, ny);
      if (wall(nx, ny) || steps[k] >= 0 || blocked?.has(k)) continue;
      steps[k] = steps[key(cx, cy)] + 1;
      queue.push([nx, ny]);
    }
  }
  return steps;
}

export class SoLong {
  constructor(onChange) {
    this.onChange = onChange;
    this.start();
  }

  start() {
    this.margin = 3;
    this.food = new Set();
    this.ghosts = [];
    this.moves = 0;
    this.time = 0;
    this.end = 0;
    this.sparks = [];
    this.state = 'play';
    MAP.forEach((row, y) =>
      [...row].forEach((tile, x) => {
        if (tile === 'C') this.food.add(key(x, y));
        if (tile === 'P') this.player = { x, y, dir: 'left', next: null, moving: false, travel: 0 };
        if (tile === 'E') this.exit = { x, y };
        if (tile === 'V')
          this.ghosts.push({
            ...GHOSTS[this.ghosts.length],
            x,
            y,
            dir: 'left',
            travel: 0,
            wait: 1 + this.ghosts.length * 4,
          });
      }),
    );
    this.total = this.food.size;
    this.lives = 3;
    this.home = { player: { ...this.player }, ghosts: this.ghosts.map(ghost => ({ ...ghost })) };
    this.onChange?.(this);
  }

  turn(direction) {
    this.player.next = direction;
  }

  // Position between two tiles.
  at({ x, y, dir, travel, moving = true }) {
    const [dx, dy] = DIRECTIONS[dir];
    return moving ? [x + dx * travel, y + dy * travel] : [x, y];
  }

  update(dt) {
    this.time += dt;
    this.sparks = this.sparks.filter(spark => (spark.life -= dt * 2.4) > 0);
    if (this.state !== 'play') {
      this.end += dt;
      if (this.state === 'eaten' && this.lives && this.end > 1.1) this.retry();
      return;
    }
    this.movePlayer(dt);
    this.ghosts.forEach(ghost => this.moveGhost(ghost, dt));
    const [px, py] = this.at(this.player);
    for (const ghost of this.ghosts) {
      const [gx, gy] = this.at(ghost);
      ghost.near = Math.hypot(gx - px, gy - py);
      if (ghost.near < 0.62) return this.finish('eaten');
    }
  }

  // Everybody goes home, the dots that were eaten stay eaten.
  retry() {
    this.player = { ...this.home.player };
    this.ghosts = this.home.ghosts.map(ghost => ({ ...ghost }));
    this.state = 'play';
    this.onChange?.(this);
  }

  finish(state) {
    this.state = state;
    if (state === 'eaten') this.lives--;
    this.end = 0;
    this.onChange?.(this);
  }

  movePlayer(dt) {
    const p = this.player;
    if (this.auto && !p.travel) p.next = this.pilot();
    if (p.moving && p.next === OPPOSITE[p.dir]) {
      const [dx, dy] = DIRECTIONS[p.dir];
      Object.assign(p, { x: p.x + dx, y: p.y + dy, dir: p.next, travel: 1 - p.travel, next: null });
    }
    if (!p.moving && !this.choose()) return;
    p.travel += PLAYER_SPEED * dt;
    while (p.travel >= 1) {
      const [dx, dy] = DIRECTIONS[p.dir];
      p.x += dx;
      p.y += dy;
      p.travel -= 1;
      this.moves++;
      this.eat();
      if (this.state !== 'play') return;
      if (this.auto) p.next = this.pilot();
      if (!this.choose()) {
        p.travel = 0;
        break;
      }
    }
  }

  // Takes the turn the player asked for as soon as the maze allows it.
  choose() {
    const p = this.player;
    const open = dir => dir && !wall(p.x + DIRECTIONS[dir][0], p.y + DIRECTIONS[dir][1]);
    if (open(p.next)) {
      p.dir = p.next;
      p.next = null;
      p.moving = true;
    } else p.moving = p.moving && open(p.dir);
    return p.moving;
  }

  eat() {
    const { x, y } = this.player,
      k = key(x, y);
    if (this.food.delete(k)) {
      this.bite = this.time;
      for (let i = 0; i < 5; i++) this.sparks.push({ x, y, angle: Math.random() * 6.3, life: 1 });
    }
    if (!this.food.size && x === this.exit.x && y === this.exit.y) this.finish('escaped');
    else this.onChange?.(this);
  }

  target(ghost) {
    const { x, y, dir } = this.player,
      [dx, dy] = DIRECTIONS[dir];
    if (this.time % HUNT > HUNT - REST) return ghost.corner;
    if (ghost.plan === 'chase') return [x, y];
    const ahead = ghost.plan === 'ambush' ? 4 : -4;
    for (let i = Math.abs(ahead); i > 0; i--) {
      const tx = x + dx * i * Math.sign(ahead),
        ty = y + dy * i * Math.sign(ahead);
      if (!wall(tx, ty)) return [tx, ty];
    }
    return [x, y];
  }

  // At every tile a ghost takes the shortest way to the player.
  moveGhost(ghost, dt) {
    if (ghost.wait > 0) {
      ghost.wait -= dt;
      return;
    }
    if (!ghost.steered) this.steer(ghost);
    ghost.travel += ghost.speed * dt;
    while (ghost.travel >= 1) {
      const [dx, dy] = DIRECTIONS[ghost.dir];
      ghost.x += dx;
      ghost.y += dy;
      ghost.travel -= 1;
      this.steer(ghost);
    }
  }

  steer(ghost) {
    ghost.steered = true;
    const { x, y } = this.player;
    const [tx, ty] = Math.hypot(x - ghost.x, y - ghost.y) < 5 ? [x, y] : this.target(ghost);
    const steps = distances(tx, ty);
    const taken = new Set(this.ghosts.filter(other => other !== ghost).map(other => key(other.x, other.y)));
    const back = OPPOSITE[ghost.dir];
    let best = Infinity;
    for (const dir of ALL) {
      const nx = ghost.x + DIRECTIONS[dir][0],
        ny = ghost.y + DIRECTIONS[dir][1];
      if (wall(nx, ny)) continue;
      const cost = steps[key(nx, ny)] + (dir === back ? 6 : 0) + (taken.has(key(nx, ny)) ? 2 : 0);
      if (cost < best) {
        best = cost;
        ghost.dir = dir;
      }
    }
  }

  // Plays on its own until somebody takes over. It only walks where it arrives well before every ghost.
  pilot() {
    const { x, y } = this.player;
    const danger = this.ghosts.map(ghost => distances(ghost.x, ghost.y));
    const threat = k => Math.min(...danger.map(steps => steps[k]));
    const goal = this.food.size ? this.food : new Set([key(this.exit.x, this.exit.y)]);
    const seen = new Map([[key(x, y), null]]);
    const queue = [[x, y, 0, null]];
    let retreat = null,
      farthest = -Infinity;
    for (const [cx, cy, steps, first] of queue) {
      const k = key(cx, cy),
        room = threat(k) - steps * 0.75;
      if (first && goal.has(k)) return first;
      if (first && room + steps * 0.2 > farthest) {
        farthest = room + steps * 0.2;
        retreat = first;
      }
      for (const dir of ALL) {
        const nx = cx + DIRECTIONS[dir][0],
          ny = cy + DIRECTIONS[dir][1],
          next = key(nx, ny);
        if (wall(nx, ny) || seen.has(next) || threat(next) - (steps + 1) * 0.75 < this.margin) continue;
        seen.set(next, k);
        queue.push([nx, ny, steps + 1, first ?? dir]);
      }
    }
    if (retreat) return retreat;
    return ALL.filter(dir => !wall(x + DIRECTIONS[dir][0], y + DIRECTIONS[dir][1])).sort(
      (a, b) =>
        threat(key(x + DIRECTIONS[b][0], y + DIRECTIONS[b][1])) -
        threat(key(x + DIRECTIONS[a][0], y + DIRECTIONS[a][1])),
    )[0];
  }
}

const TAU = Math.PI * 2;

function drawWalls(size) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * size;
  canvas.height = HEIGHT * size;
  const c = canvas.getContext('2d');
  const trace = width => {
    c.lineWidth = width;
    c.beginPath();
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        if (!wall(x, y)) continue;
        const cx = (x + 0.5) * size,
          cy = (y + 0.5) * size;
        c.moveTo(cx, cy);
        c.lineTo(cx + 0.01, cy);
        for (const [dx, dy] of [
          [1, 0],
          [0, 1],
        ]) {
          if (MAP[y + dy]?.[x + dx] === '1') {
            c.moveTo(cx, cy);
            c.lineTo(cx + dx * size, cy + dy * size);
          }
        }
      }
    }
    c.stroke();
    // Fill the holes left inside solid blocks.
    for (let y = 0; y < HEIGHT - 1; y++) {
      for (let x = 0; x < WIDTH - 1; x++) {
        if (MAP[y].slice(x, x + 2) === '11' && MAP[y + 1].slice(x, x + 2) === '11')
          c.fillRect((x + 0.5) * size, (y + 0.5) * size, size, size);
      }
    }
  };
  c.lineCap = c.lineJoin = 'round';
  c.fillStyle = c.strokeStyle = '#1f9dff';
  trace(size * 0.66);
  c.fillStyle = c.strokeStyle = '#04121f';
  trace(size * 0.66 - Math.max(3, size * 0.16));
  return canvas;
}

function drawPlayer(c, game, size) {
  const p = game.player,
    [x, y] = game.at(p),
    gone = game.state === 'eaten' ? Math.min(1, game.end * 1.5) : 0;
  const angle = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[p.dir];
  const mouth = gone ? 0.3 + gone * (Math.PI - 0.3) : p.moving ? 0.06 + Math.abs(Math.sin(game.time * 15)) * 0.72 : 0.3;
  if (gone >= 1) return;
  c.save();
  c.translate((x + 0.5) * size, (y + 0.5) * size);
  c.rotate(gone ? -Math.PI / 2 : angle);
  const r = size * 0.62;
  const skin = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  skin.addColorStop(0, '#fff3a8');
  skin.addColorStop(0.5, '#ffd93b');
  skin.addColorStop(1, '#e79a00');
  c.fillStyle = skin;
  c.beginPath();
  c.moveTo(-r * 0.12, 0);
  c.arc(0, 0, r, mouth, TAU - mouth);
  c.closePath();
  c.fill();
  if (!gone) {
    c.fillStyle = '#1a1200';
    c.beginPath();
    c.arc(r * 0.12, p.dir === 'left' ? r * 0.5 : -r * 0.5, r * 0.13, 0, TAU);
    c.fill();
  }
  c.restore();
}

function drawGhost(c, game, ghost, size) {
  const [x, y] = game.at(ghost),
    [px, py] = game.at(game.player);
  const r = size * 0.6,
    hungry = game.state === 'play' && ghost.near < 4.2;
  const bob = Math.sin(game.time * 5 + ghost.speed * 9) * size * 0.05;
  c.save();
  c.translate((x + 0.5) * size, (y + 0.5) * size + bob);
  if (hungry) c.scale(1.12, 1.12);
  const body = c.createLinearGradient(0, -r, 0, r * 1.1);
  body.addColorStop(0, '#fff');
  body.addColorStop(0.18, ghost.colour);
  body.addColorStop(1, ghost.colour);
  c.fillStyle = body;
  c.beginPath();
  c.arc(0, -r * 0.1, r * 0.92, Math.PI, 0);
  const waves = 3,
    wide = (r * 1.84) / waves,
    lift = Math.sin(game.time * 11) * r * 0.1;
  c.lineTo(r * 0.92, r * 0.85);
  for (let i = 0; i < waves; i++) {
    const from = r * 0.92 - i * wide;
    c.quadraticCurveTo(from - wide * 0.25, r * (1.12 + (i % 2 ? -1 : 1) * 0.04) + lift, from - wide * 0.5, r * 0.78);
    c.quadraticCurveTo(from - wide * 0.75, r * 0.5 - lift, from - wide, r * 0.85);
  }
  c.closePath();
  c.fill();
  const look = Math.atan2(py - y, px - x);
  for (const side of [-1, 1]) {
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(side * r * 0.36, -r * 0.28, r * 0.25, r * 0.31, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#10205c';
    c.beginPath();
    c.arc(side * r * 0.36 + Math.cos(look) * r * 0.11, -r * 0.28 + Math.sin(look) * r * 0.14, r * 0.14, 0, TAU);
    c.fill();
    if (hungry) {
      c.strokeStyle = '#1b0408';
      c.lineWidth = Math.max(1.5, r * 0.13);
      c.beginPath();
      c.moveTo(side * r * 0.66, -r * 0.7);
      c.lineTo(side * r * 0.14, -r * 0.46);
      c.stroke();
    }
  }
  if (hungry) {
    const open = r * (0.2 + Math.abs(Math.sin(game.time * 9)) * 0.22);
    c.fillStyle = '#2a0307';
    c.beginPath();
    c.ellipse(0, r * 0.3, r * 0.42, open, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(i * r * 0.22 - r * 0.1, r * 0.3 - open * 0.92);
      c.lineTo(i * r * 0.22 + r * 0.1, r * 0.3 - open * 0.92);
      c.lineTo(i * r * 0.22, r * 0.3 - open * 0.92 + r * 0.17);
      c.fill();
    }
  }
  c.restore();
}

function drawExit(c, game, size) {
  const open = !game.food.size,
    x = (game.exit.x + 0.5) * size,
    y = (game.exit.y + 0.5) * size;
  c.save();
  c.translate(x, y);
  if (open) {
    const pulse = 1 + Math.sin(game.time * 5) * 0.12,
      glow = c.createRadialGradient(0, 0, 0, 0, 0, size * 1.5 * pulse);
    glow.addColorStop(0, 'rgba(0,255,136,.75)');
    glow.addColorStop(1, 'rgba(0,255,136,0)');
    c.fillStyle = glow;
    c.fillRect(-size * 1.5, -size * 1.5, size * 3, size * 3);
  }
  c.fillStyle = open ? '#00ff88' : '#39506a';
  c.beginPath();
  c.roundRect(-size * 0.4, -size * 0.46, size * 0.8, size * 0.92, [size * 0.4, size * 0.4, size * 0.08, size * 0.08]);
  c.fill();
  c.fillStyle = open ? '#e8fff4' : '#0b1624';
  c.beginPath();
  c.roundRect(-size * 0.27, -size * 0.32, size * 0.54, size * 0.78, [size * 0.27, size * 0.27, 0, 0]);
  c.fill();
  c.restore();
}

export function draw(canvas, game) {
  const c = canvas.getContext('2d'),
    size = canvas.width / WIDTH;
  if (game.wallSize !== size) {
    game.walls = drawWalls(Math.max(4, size));
    game.wallSize = size;
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#02060c';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.drawImage(game.walls, 0, 0, canvas.width, canvas.height);
  for (const k of game.food) {
    const x = k % WIDTH,
      y = Math.floor(k / WIDTH),
      shine = 0.75 + Math.sin(game.time * 3 + x * 0.7 + y) * 0.25;
    c.fillStyle = `rgba(255,214,92,${0.18 * shine})`;
    c.beginPath();
    c.arc((x + 0.5) * size, (y + 0.5) * size, size * 0.27, 0, TAU);
    c.fill();
    c.fillStyle = '#ffe9b0';
    c.beginPath();
    c.arc((x + 0.5) * size, (y + 0.5) * size, size * 0.12, 0, TAU);
    c.fill();
  }
  drawExit(c, game, size);
  for (const { x, y, angle, life } of game.sparks) {
    const reach = (1 - life) * size * 1.1;
    c.fillStyle = `rgba(255,220,120,${life})`;
    c.fillRect(
      (x + 0.5) * size + Math.cos(angle) * reach,
      (y + 0.5) * size + Math.sin(angle) * reach,
      size * 0.1,
      size * 0.1,
    );
  }
  if (game.state !== 'escaped') drawPlayer(c, game, size);
  game.ghosts.forEach(ghost => drawGhost(c, game, ghost, size));
}
