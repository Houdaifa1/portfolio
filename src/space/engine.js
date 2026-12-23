import { Hole } from './hole';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// Pulls a value to its target like a damper: no jump in speed, no bounce.
function follow(s, target, rate, dt) {
  const d = s.at - target, t = (s.speed + rate * d) * dt, e = Math.exp(-rate * dt);
  s.speed = (s.speed - rate * t) * e;
  s.at = target + (d + t) * e;
}

// A smooth curve through points. It never swings past them, and it rests where the direction changes.
function curve(at, values) {
  const n = at.length, slope = at.slice(1).map((v, i) => (values[i + 1] - values[i]) / (v - at[i]));
  const lean = values.map((_, i) => {
    if (!i || i === n - 1 || slope[i - 1] * slope[i] <= 0) return 0;
    return 2 / (1 / slope[i - 1] + 1 / slope[i]);
  });
  return (v) => {
    if (v <= at[0]) return values[0];
    if (v >= at[n - 1]) return values[n - 1];
    let i = 0;
    while (v > at[i + 1]) i++;
    const w = at[i + 1] - at[i], t = (v - at[i]) / w, r = 1 - t;
    return values[i] * (1 + 2 * t) * r * r + values[i + 1] * t * t * (3 - 2 * t) + w * t * r * (lean[i] * r - lean[i + 1] * t);
  };
}

// Where the hole sits beside each part of the page: x and y in screen fractions, then distance.
// "door" is the small hole above an open project.
const WIDE = { top: [.745, .46, 17], skills: [.13, .74, 27], projects: [.5, .31, 25], writing: [.13, .76, 27], about: [.13, .76, 27], contact: [.5, .29, 24] };
const TALL = { top: [.5, .92, 33], skills: [.8, .12, 60], projects: [.5, .37, 46], writing: [.8, .9, 60], about: [.8, .08, 60], contact: [.5, .28, 44] };
const DOOR = { y: 40, radius: 15 }, LOW_DOOR = { y: 25, radius: 10 };

export function startSpace(canvas, onFail) {
  const hole = new Hole(canvas);
  if (!hole.gl) return null;
  const root = document.documentElement;
  const touch = matchMedia('(pointer: coarse)').matches;
  let alive = true, request = 0, last = 0, frames = 0, spent = 0, wide = 0, tall = 0, slow = 0;
  let route = null, drag = null, called = false;

  const ratio = () => Math.min(devicePixelRatio || 1, 2);
  function measure() {
    const width = root.clientWidth, height = canvas.clientHeight;
    // The bar of a phone browser comes and goes while scrolling. That is not a new size.
    if (width !== wide || !touch || Math.abs(height - tall) > 160) {
      wide = width;
      tall = height;
      hole.size(width, height, ratio());
    }
    // The scroll positions where each part of the page is in view, and the place of the hole for each.
    const view = innerHeight, end = Math.max(1, root.scrollHeight - view), stops = [];
    for (const [id, place] of Object.entries(width / height > .85 ? WIDE : TALL)) {
      const box = (id === 'top' ? document.querySelector('.hero') : document.getElementById(id))?.getBoundingClientRect();
      if (!box) continue;
      const top = box.top + scrollY, spare = Math.max(0, box.height - view), middle = top + (box.height - view) / 2;
      // A part taller than the screen keeps the hole still while it is read.
      for (const at of id === 'top' ? [0] : id === 'contact' ? [end] : spare > 80 ? [top + spare * .2, top + spare * .8] : [middle]) {
        if (!stops.length || at > stops.at(-1).at + 1) stops.push({ at: Math.min(at, end), place });
      }
    }
    const at = stops.map(stop => stop.at);
    route = [0, 1].map(i => curve(at, stops.map(({ place }) => place[i])));
    // Sizes are followed as ratios, so growing looks as even as shrinking.
    route.push(curve(at, stops.map(({ place }) => Math.log(place[2]))), v => v / view);
  }

  function place() {
    if (root.classList.contains('in-project')) {
      const door = innerHeight <= 500 ? LOW_DOOR : DOOR;
      return [.5, door.y / hole.height, Math.log(hole.distanceFor(door.radius * (called ? 1.35 : 1))), motion[3].at];
    }
    return route.map(find => find(scrollY));
  }
  const motion = [0, 0, 0, 0].map(() => ({ at: 0, speed: 0 }));

  function tick(now) {
    request = requestAnimationFrame(tick);
    if (document.hidden) return;
    const passed = now - last;
    const calm = drag === null && Math.abs(hole.spin) < .02 && scrollY === hole.scroll && hole.settled && hole.fade === 1;
    // The gas turns slowly, so half the frames are enough when nothing else happens.
    if (calm && passed < 30) return;
    last = now;
    const dt = Math.min(.034, passed / 1000);
    const target = place(), first = hole.scroll === undefined;
    motion.forEach((value, i) => {
      if (first) value.at = target[i];
      else follow(value, target[i], root.classList.contains('in-project') ? 16 : 11, dt);
    });
    [hole.x, hole.y] = [motion[0].at, motion[1].at];
    hole.distance = Math.exp(motion[2].at);
    hole.drift = motion[3].at;
    hole.scroll = scrollY;
    hole.settled = motion.every((value, i) => Math.abs(value.at - target[i]) < .0005 && Math.abs(value.speed) < .002);
    hole.fade = Math.min(1, hole.fade + dt * 1.6);
    hole.frame(dt);
    // A slower graphics card draws a softer hole, never fewer frames.
    if (calm || passed > 200) return;
    frames++;
    spent += passed;
    if (frames < 12) return;
    if (spent / frames > 19 && hole.quality > .35) {
      hole.quality *= spent / frames > 28 ? .6 : .8;
      hole.size(hole.width, hole.height, ratio());
    }
    // Not even the smallest one is smooth here, so the picture stays instead.
    else if (spent / frames > 40) { slow++; if (slow > 3) { onFail(); return; } } else slow = 0;
    frames = spent = 0;
  }

  const hero = document.querySelector('.hero');
  // A mouse on the letters selects them. Anywhere else it turns the hole and selects nothing.
  const letters = document.createRange();
  const onLetters = (e) => [...hero.querySelectorAll('h1,p')].some((text) => {
    letters.selectNodeContents(text);
    return [...letters.getClientRects()].some(r => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom);
  });
  const grab = (e) => {
    if (e.target.closest('a,button') || (e.pointerType === 'mouse' && (e.button || onLetters(e)))) return;
    drag = e.clientX;
  };
  const hold = (e) => {
    if (e.button || e.target.closest('a,button') || onLetters(e)) return;
    e.preventDefault();
    getSelection().removeAllRanges();
  };
  const move = (e) => { if (drag !== null) { hole.spin = clamp((e.clientX - drag) * .35, -6, 6); drag = e.clientX; } };
  const letGo = () => { drag = null; };
  hero?.addEventListener('pointerdown', grab);
  hero?.addEventListener('mousedown', hold);
  addEventListener('pointermove', move, { passive: true });
  addEventListener('pointerup', letGo);
  addEventListener('pointercancel', letGo);
  const watcher = new ResizeObserver(measure);

  hole.ready('/sky.webp').then((works) => {
    if (!alive) return;
    if (!works) { onFail(); return; }
    measure();
    watcher.observe(document.body);
    addEventListener('resize', measure);
    // At the top of the page the live hole takes over from its picture, elsewhere it fades in.
    if (scrollY < innerHeight / 2) hole.fade = 1;
    request = requestAnimationFrame((now) => {
      last = now - 16;
      tick(now);
      root.classList.add('has-hole');
    });
  }).catch(onFail);

  return {
    hole,
    get on() { return hole.fade > 0; },
    // The small hole answers the pointer.
    call(on) { called = on; },
    // The disk turns with the projects around it.
    turn(by) { hole.spin = clamp(hole.spin + by, -3, 3); },
    stop(lost) {
      alive = false;
      cancelAnimationFrame(request);
      watcher.disconnect();
      root.classList.remove('has-hole');
      hero?.removeEventListener('pointerdown', grab);
      hero?.removeEventListener('mousedown', hold);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', letGo);
      removeEventListener('pointercancel', letGo);
      removeEventListener('resize', measure);
      if (!lost) hole.dispose();
    },
  };
}
