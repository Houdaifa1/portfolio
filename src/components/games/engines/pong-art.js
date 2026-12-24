// NETPONG art. Faces live in a 100 unit box centred on 0,0.
const PC = {},
  PD = d => PC[d] || (PC[d] = new Path2D(d));
const ink = (c, d, f, s, w) => {
  const p = PD(d);
  if (f) {
    c.fillStyle = f;
    c.fill(p);
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w || 2;
    c.stroke(p);
  }
};
const flip = (c, fn) => {
  fn(1);
  c.save();
  c.scale(-1, 1);
  fn(-1);
  c.restore();
};
const dot = (c, x, y, r, f) => {
  c.fillStyle = f;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};
// m: { lx, ly look direction, b blink 0..1, mood '' | 'win' | 'hurt', t seconds }
function eye(c, x, y, rx, ry, m, o) {
  const line = o.line || '#0C0C0E';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (m.mood === 'win') {
    c.strokeStyle = line;
    c.lineWidth = o.lw || 4.5;
    c.beginPath();
    c.moveTo(x - rx, y + ry * 0.35);
    c.quadraticCurveTo(x, y - ry * 1.15, x + rx, y + ry * 0.35);
    c.stroke();
    return;
  }
  if (m.mood === 'hurt') {
    c.strokeStyle = line;
    c.lineWidth = o.lw || 4.5;
    const k = Math.min(rx, ry) * 0.75;
    c.beginPath();
    c.moveTo(x - k, y - k);
    c.lineTo(x + k, y + k);
    c.moveTo(x + k, y - k);
    c.lineTo(x - k, y + k);
    c.stroke();
    return;
  }
  const h = Math.max(0.08, 1 - m.b);
  c.save();
  c.translate(x, y);
  c.rotate(o.tilt || 0);
  c.beginPath();
  c.ellipse(0, 0, rx, ry * h, 0, 0, 7);
  c.fillStyle = o.white || '#fff';
  c.fill();
  c.clip();
  const ix = m.lx * rx * 0.42,
    iy = m.ly * ry * 0.42;
  c.rotate(-(o.tilt || 0));
  if (o.iris) {
    c.fillStyle = o.iris;
    c.beginPath();
    c.ellipse(ix, iy, o.ir || rx * 0.72, o.ir || rx * 0.72, 0, 0, 7);
    c.fill();
  }
  c.fillStyle = o.pupil || '#0C0C0E';
  c.beginPath();
  c.ellipse(ix, iy, o.slit ? rx * 0.2 : o.pr || rx * 0.42, o.slit ? rx * 0.66 : o.pr || rx * 0.42, 0, 0, 7);
  c.fill();
  dot(c, ix - rx * 0.24, iy - rx * 0.28, rx * 0.17, '#fff');
  c.restore();
}
const lit = (c, d, a = 0.3) => {
  const p = PD(d);
  c.save();
  c.clip(p);
  let g = c.createRadialGradient(-20, -34, 4, -6, -6, 76);
  g.addColorStop(0, `rgba(255,255,255,${a})`);
  g.addColorStop(0.42, 'rgba(255,255,255,0)');
  g.addColorStop(0.62, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,.5)');
  c.fillStyle = g;
  c.fillRect(-110, -110, 220, 220);
  c.restore();
};
const jester = (A, B, sad, lip) => (c, m) => {
  const sw = Math.sin(m.t * 2.2) * 0.05 - m.lx * 0.05,
    FACE = 'M-34-16C-36 14-26 46 0 48C26 46 36 14 34-16C20-28-20-28-34-16Z';
  flip(c, s => {
    c.save();
    c.rotate(sw * s);
    ink(
      c,
      'M-2-20C-14-58-52-78-84-52C-98-40-100-18-92-6C-82-28-60-30-52-12C-46 0-42 8-38 14C-34-2-20-16-2-18Z',
      s > 0 ? A : B,
    );
    ink(c, 'M-84-52C-60-60-34-40-24-20C-40-34-70-44-92-24C-94-36-92-46-84-52Z', 'rgba(255,255,255,.16)');
    dot(c, -92, 1, 9, '#E9AE2B');
    dot(c, -94.5, -2, 3, '#FFE3A0');
    c.strokeStyle = '#5E3B05';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(-99, 4);
    c.lineTo(-85, 4);
    c.stroke();
    c.restore();
  });
  c.save();
  c.rotate(sw * 0.6);
  ink(c, 'M-24-18C-22-46-10-66 4-86C8-62 24-44 24-18Z', sad ? '#0C0C0E' : '#E9AE2B');
  ink(c, 'M4-86C8-62 24-44 24-18H4Z', 'rgba(0,0,0,.2)');
  dot(c, 4, -88, 8, sad ? '#fff' : '#E9AE2B');
  dot(c, 2, -90, 2.8, '#fff');
  c.restore();
  ink(c, FACE, sad ? '#DADCE2' : '#FFF6EA');
  lit(c, FACE, 0.2);
  flip(c, s => {
    ink(c, 'M-17-22L-9 2L-17 26L-25 2Z', s > 0 ? A : B);
  });
  ink(c, 'M-37-16C-20-30 20-30 37-16C38-8 36-6 34-8C18-19-18-19-34-8C-36-6-38-8-37-16Z', '#0C0C0E');
  eye(c, -17, 2, 10.5, 11, m, { iris: sad ? '#1F4C9C' : '#0E5A40' });
  eye(c, 17, 2, 10.5, 11, m, { iris: sad ? '#1F4C9C' : '#0E5A40' });
  c.strokeStyle = '#0C0C0E';
  c.lineWidth = 4;
  c.lineCap = 'round';
  flip(c, () => {
    c.beginPath();
    if (sad) {
      c.moveTo(-29, -9);
      c.quadraticCurveTo(-18, -19, -8, -16);
    } else {
      c.moveTo(-29, -16);
      c.quadraticCurveTo(-20, -20, -8, -8);
    }
    c.stroke();
  });
  if (sad && m.mood !== 'win') {
    ink(c, 'M-12 38C-6 25 6 25 12 38C6 33-6 33-12 38Z', '#0C0C0E');
    ink(c, 'M24 14C29 22 30 26 26 29C21 30 19 24 24 14Z', '#8FB4F2');
  } else {
    ink(c, 'M-27 17C-20 24 20 24 27 17C25 42 8 45 0 45C-8 45-25 42-27 17Z', '#4A0710');
    c.save();
    c.clip(PD('M-27 17C-20 24 20 24 27 17C25 42 8 45 0 45C-8 45-25 42-27 17Z'));
    c.fillStyle = '#fff';
    c.fillRect(-30, 16, 60, 11.5);
    c.strokeStyle = '#4A0710';
    c.lineWidth = 1.5;
    for (let i = -24; i <= 24; i += 8) {
      c.beginPath();
      c.moveTo(i, 14);
      c.lineTo(i, 28);
      c.stroke();
    }
    dot(c, 0, 48, 12, '#B92E1C');
    c.restore();
    ink(c, 'M-31 13C-22 24 22 24 31 13', null, lip, 4);
  }
  if (sad && m.mood !== 'win') ink(c, 'M-20 41C-9 24 9 24 20 41', null, lip, 4);
};
const FOX =
  'M-41-14L-49-70C-34-66-22-56-14-45C-5-48 5-48 14-45C22-56 34-66 49-70L41-14C46 8 26 24 16 40C9 52-9 52-16 40C-26 24-46 8-41-14Z';
const fox = (c, m) => {
  c.strokeStyle = '#0891A5';
  c.lineWidth = 4;
  c.lineCap = 'round';
  const w = Math.sin(m.t * 2.6) * 6;
  flip(c, s => {
    c.beginPath();
    c.moveTo(-40, -2);
    c.quadraticCurveTo(-60, 14, -54 + w * s, 40);
    c.stroke();
    for (let i = -2; i < 3; i++) {
      c.beginPath();
      c.moveTo(-54 + w * s, 40);
      c.lineTo(-54 + w * s + i * 2.6, 58);
      c.stroke();
    }
  });
  ink(c, FOX, '#FBFAF6');
  lit(c, FOX, 0.1);
  flip(c, () => {
    ink(c, 'M-42-54C-34-52-27-46-22-38L-37-25Z', '#0891A5');
    ink(c, 'M-39 8L-22 13L-37 15ZM-35 21L-20 20L-31 27Z', '#0891A5');
  });
  ink(c, 'M0-42C7-34 6-24 0-16C-6-24-7-34 0-42Z', '#0891A5');
  flip(c, () => ink(c, 'M-11-34C-7-30-7-25-9-20C-14-24-14-30-11-34Z', '#0891A5'));
  if (m.mood) {
    eye(c, -20, -1, 11, 9, m, {});
    eye(c, 20, -1, 11, 9, m, {});
  } else {
    flip(c, () => ink(c, 'M-36-14C-26-14-12-6-7 6C-18 11-32 6-36-14Z', '#0C0C0E'));
    const k = 1 - m.b;
    c.fillStyle = '#00E5FF';
    flip(c, s => {
      c.beginPath();
      c.ellipse(-20 + m.lx * 4 * s, -1 + m.ly * 3, 5, 5.5 * k + 0.4, 0, 0, 7);
      c.fill();
    });
  }
  ink(c, 'M-7 31C-4 28 4 28 7 31C6 37 2 39 0 39C-2 39-6 37-7 31Z', '#0C0C0E');
  c.strokeStyle = '#0C0C0E';
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(-9, 43);
  c.quadraticCurveTo(-4, 47, 0, 41);
  c.quadraticCurveTo(4, 47, 9, 43);
  c.stroke();
};
const ONI = 'M-40-12C-44-40-20-48 0-48C20-48 44-40 40-12C46 6 40 26 26 38C14 50-14 50-26 38C-40 26-46 6-40-12Z';
const oni = (c, m) => {
  const w = Math.sin(m.t * 3) * 3;
  c.save();
  c.translate(w * 0.4, 0);
  ink(
    c,
    'M-44 14C-66 8-60-14-56-24C-64-26-66-34-62-44C-50-36-46-40-42-52C-34-46-30-54-24-66C-14-56-4-60 2-76C10-60 18-58 28-68C32-56 38-50 48-54C46-42 52-38 64-42C64-30 58-24 58-16C62-6 60 8 44 14Z',
    '#0C0C0E',
  );
  c.restore();
  ink(c, ONI, '#C63420');
  lit(c, ONI, 0.22);
  flip(c, () => {
    ink(c, 'M-34-32C-44-48-42-66-26-80C-28-62-22-52-14-42C-20-34-28-30-34-32Z', '#F2C869');
    ink(c, 'M-26-80C-28-62-22-52-14-42L-20-37C-30-50-32-62-26-80Z', 'rgba(94,59,5,.4)');
    ink(c, 'M-37-20C-26-26-10-16-5-4C-14-10-28-11-37-20Z', '#0C0C0E');
  });
  eye(c, -19, 2, 11, 9, m, { white: '#FFE08A', pr: 3.6, tilt: 0.25 });
  eye(c, 19, 2, 11, 9, m, { white: '#FFE08A', pr: 3.6, tilt: -0.25 });
  ink(c, 'M-9 12C-5 6 5 6 9 12C12 18 5 19 0 17C-5 19-12 18-9 12Z', '#7E1A0D');
  ink(c, 'M-25 24C-14 20 14 20 25 24C24 40 10 42 0 42C-10 42-24 40-25 24Z', '#2A0503');
  flip(c, () => ink(c, 'M-22 38C-22 28-20 20-17 13C-13 22-12 30-12 40Z', '#FFF6EA'));
  ink(c, 'M-10 23H10L7 30L3 24L0 30L-3 24L-7 30Z', '#FFF6EA');
};
const ZOM = 'M-36-22C-38-50 38-50 36-22C44-6 38 12 32 26C28 44 12 48 0 48C-12 48-28 44-32 26C-38 12-44-6-36-22Z';
const zombie = (c, m) => {
  flip(c, () => ink(c, 'M-36-6C-48-14-54 0-48 12C-44 20-36 18-34 12Z', '#5C8A52'));
  ink(c, ZOM, '#7FB069');
  lit(c, ZOM, 0.22);
  ink(
    c,
    'M-37-24C-40-58-14-66 0-60C16-68 42-56 37-24C28-30 22-20 12-26C2-32-6-22-16-26C-24-30-30-20-37-24Z',
    '#F5A3C4',
  );
  c.strokeStyle = '#B04F7A';
  c.lineWidth = 3;
  c.lineCap = 'round';
  for (const d of [
    'M0-59C-5-50 5-44 0-30',
    'M-27-48C-18-54-12-44-20-38S-28-32-22-29',
    'M27-49C18-54 12-46 20-40S28-33 21-28',
    'M-11-56C-14-48-6-46-10-38',
    'M12-56C16-48 8-46 11-38',
  ])
    c.stroke(PD(d));
  c.strokeStyle = '#2B4526';
  c.lineWidth = 2.4;
  ink(c, 'M-37-22C-24-30 24-18 37-23', null, '#2B4526', 2.4);
  for (let i = -30; i <= 30; i += 10) {
    c.beginPath();
    c.moveTo(i, -29);
    c.lineTo(i + 2, -18);
    c.stroke();
  }
  flip(c, () => {
    c.fillStyle = 'rgba(43,69,38,.45)';
    c.beginPath();
    c.ellipse(-16, 4, 15, 14, 0, 0, 7);
    c.fill();
  });
  eye(c, -16, 2, 13, 13, m, { white: '#FFF9D8', iris: '#B92E1C', ir: 6, pr: 3 });
  eye(c, 17, 5, 8.5, 8.5, m, { white: '#FFF9D8', iris: '#B92E1C', ir: 4.4, pr: 2.2 });
  ink(c, 'M-3 15L-6 22H0Z', '#2B4526');
  ink(c, 'M-20 30C-8 24 10 34 22 26C24 38 12 44 0 42C-10 42-20 40-20 30Z', '#1D2E19');
  ink(c, 'M-14 28L-8 27L-9 35L-14 35ZM4 30L10 30L10 37L5 37ZM-6 41L0 42L0 35L-5 35Z', '#FFF9D8');
  c.strokeStyle = '#2B4526';
  c.lineWidth = 2.2;
  c.stroke(PD('M24 8L34 24M24 15L31 11M27 20L34 16'));
};
const SKU =
  'M-40-14C-42-46-20-58 0-58C20-58 42-46 40-14C40 2 34 10 27 15L26 34C26 44 14 48 0 48C-14 48-26 44-26 34L-27 15C-34 10-40 2-40-14Z';
const skull = (c, m) => {
  ink(c, SKU, '#EDE6D2');
  lit(c, SKU, 0.15);
  flip(c, () => ink(c, 'M-32-6C-34-22-14-24-8-10C-4 2-12 12-22 10C-29 9-31 2-32-6Z', '#171310'));
  if (m.mood) {
    eye(c, -19, -5, 10, 9, m, { line: '#9BE08A' });
    eye(c, 19, -5, 10, 9, m, { line: '#9BE08A' });
  } else {
    c.save();
    c.globalCompositeOperation = 'lighter';
    flip(c, s => {
      const x = -19 + m.lx * 6 * s,
        y = -5 + m.ly * 6,
        g = c.createRadialGradient(x, y, 0, x, y, 13);
      g.addColorStop(0, '#D9FFC9');
      g.addColorStop(0.3, '#5FC24B');
      g.addColorStop(1, 'rgba(20,90,30,0)');
      c.fillStyle = g;
      c.globalAlpha = 1 - m.b;
      c.fillRect(x - 14, y - 14, 28, 28);
    });
    c.restore();
  }
  ink(c, 'M0 6C5 12 8 18 5 20C2 21 0 17 0 17C0 17-2 21-5 20C-8 18-5 12 0 6Z', '#171310');
  c.strokeStyle = '#171310';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.stroke(PD('M-24 28C-12 33 12 33 24 28'));
  for (let i = -18; i <= 18; i += 7.2) {
    c.beginPath();
    c.moveTo(i, 24);
    c.lineTo(i, 38);
    c.stroke();
  }
  c.stroke(PD('M10-57L6-46L15-40L9-31L14-26'));
  c.save();
  c.translate(-32, -36);
  c.rotate(-0.5);
  for (let i = 0; i < 5; i++) {
    c.rotate(1.2566);
    ink(c, 'M0 0C-9-6-7-17 0-18C7-17 9-6 0 0Z', '#B92E1C');
  }
  dot(c, 0, 0, 5, '#E9AE2B');
  c.restore();
};
const CAT =
  'M-39-10L-46-60C-32-58-22-50-15-42C-6-45 6-45 15-42C22-50 32-58 46-60L39-10C46 12 34 42 0 42C-34 42-46 12-39-10Z';
const cat = (fur, dark, iris, calico) => (c, m) => {
  ink(c, 'M-28 34C-14 48 14 48 28 34L25 44C14 56-14 56-25 44Z', '#B92E1C');
  ink(c, CAT, fur);
  c.save();
  c.clip(PD(CAT));
  if (calico) {
    ink(c, 'M-60-70H-6C-2-40-12-14-30-12C-44-10-54-20-60-30Z', '#FF80C8');
    ink(c, 'M14-70H60V-14C44-4 26-16 20-34Z', '#fff');
    ink(c, 'M20 26C30 18 46 24 50 40H16Z', '#D81B90');
  }
  c.restore();
  lit(c, CAT, calico ? 0.1 : 0.3);
  flip(c, s => ink(c, 'M-40-49C-32-46-26-41-22-35L-34-23Z', '#F5A3C4'));
  const e = Math.sin(m.t * 1.7) > 0.985 ? 1 : 0;
  c.translate(e, 0);
  eye(c, -17, -3, 12.5, 12.5, m, { white: iris, slit: true, line: '#3A1420' });
  eye(c, 17, -3, 12.5, 12.5, m, { white: iris, slit: true, line: '#3A1420' });
  ink(c, 'M-6 12C-3 10 3 10 6 12C5 17 2 19 0 19C-2 19-5 17-6 12Z', '#F5A3C4');
  const l = '#3A1420';
  c.strokeStyle = l;
  c.lineWidth = 2.6;
  c.lineCap = 'round';
  c.stroke(PD('M-11 24C-6 30 0 27 0 19C0 27 6 30 11 24'));
  c.lineWidth = 1.8;
  flip(c, () => c.stroke(PD('M-24 15C-36 11-48 11-60 14M-24 20C-36 20-48 23-57 28')));
  dot(c, 0, 49, 8, '#E9AE2B');
  dot(c, -2, 47, 2.6, '#FFE9B8');
  c.strokeStyle = '#5E3B05';
  c.lineWidth = 1.6;
  c.stroke(PD('M-6 50H6'));
};
// Colours below are the ones in the original arena files.
const CAST = {
  Joker: {
    l: jester('#A855F7', '#22C55E', false, '#22C55E'),
    r: jester('#22C55E', '#166534', true, '#EF4444'),
    lg: ['#d8b4fe', '#a855f7', '#6b21a8', '#2e1065'],
    rg: ['#86efac', '#22c55e', '#166534', '#052e16'],
    pg: ['#f5d0fe', '#c084fc', '#9333ea', '#3b0764'],
    thread: '#C084FC',
    glow: '192,132,252',
    line: '#e900f9',
    goal: '#d70707',
    gl: '#860422',
    num: 'rgba(205,4,250,.8)',
    bed: '#000',
  },
  Soul: {
    l: fox,
    r: oni,
    lg: ['#e0ffff', '#00bcd4', '#006064', '#002a2e'],
    rg: ['#fff5f5', '#ef9a9a', '#b71c1c', '#1a0000'],
    pg: ['#fffde7', '#ffd54f', '#e65100', '#1a0a00'],
    thread: '#FFD54F',
    glow: '255,190,80',
    line: '#86869b',
    goal: '#9190c0',
    gl: '#635d7a',
    num: 'rgba(180,150,80,.8)',
    bed: '#0f172a',
  },
  Zombie: {
    l: zombie,
    r: skull,
    lg: ['#dcfce7', '#22c55e', '#166534', '#052e16'],
    rg: ['#fca5a5', '#ef4444', '#b91c1c', '#450a0a'],
    pg: ['#f0fdf4', '#4ade80', '#22c55e', '#14532d'],
    thread: '#4ADE80',
    glow: '74,222,128',
    line: '#2A6A37',
    goal: '#ec2f0d',
    gl: '#ec2f0d',
    num: 'rgba(238,11,11,.8)',
    bed: '#0f172a',
  },
  Kitty: {
    l: cat('#E78C15', '#000', '#FFF3D0', false),
    r: cat('#FFC1E3', '#ccc', '#fff', true),
    lg: ['#e98ed5', '#e27725', '#e78c15', '#a85f05'],
    rg: ['#ffffff', '#ffc1e3', '#ff80c8', '#d81b90'],
    pg: ['#ffffff', '#ffb3e6', '#ff4db8', '#ad1457'],
    thread: '#FF4DB8',
    glow: '255,77,184',
    line: '#f518c8',
    goal: '#eb6cba',
    gl: '#f132bf',
    num: 'rgba(245,8,194,.8)',
    bed: '#000',
  },
};
function orb(c, r, g, dx = 0.3) {
  const o = c.createRadialGradient(-r * dx, -r * dx, r * 0.1, 0, 0, r);
  g.forEach((v, i) => o.addColorStop([0, 0.4, 0.8, 1][i], v));
  c.fillStyle = o;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
}
function mallet(c, k, side, m, hit) {
  const K = CAST[k],
    G = K[side + 'g'];
  c.save();
  c.fillStyle = 'rgba(0,0,0,.5)';
  c.beginPath();
  c.ellipse(5, 14, 48, 45, 0, 0, 7);
  c.fill();
  const h = c.createRadialGradient(0, 0, 40, 0, 0, 74 + hit * 30);
  c.globalAlpha = 0.5 + hit * 0.5;
  h.addColorStop(0, G[1]);
  h.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = h;
  c.globalCompositeOperation = 'lighter';
  c.beginPath();
  c.arc(0, 0, 110, 0, 7);
  c.fill();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  orb(c, 45, G);
  c.strokeStyle = G[0];
  c.globalAlpha = 0.7;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 0, 43.5, 0, 7);
  c.stroke();
  c.globalAlpha = 0.55;
  c.fillStyle = G[3];
  c.beginPath();
  c.arc(0, 2, 36, 0, 7);
  c.fill();
  c.globalAlpha = 1;
  const q = hit * 0.2,
    j = m.mood === 'win' ? Math.abs(Math.sin(m.t * 9)) * 9 : 0;
  c.translate(0, -3 - j);
  c.rotate(m.mood === 'hurt' ? 0.12 : m.lx * 0.07);
  c.scale(0.76 * (1 + q), 0.76 * (1 - q));
  K[side](c, m);
  c.restore();
}
// The floor of each arena. Every shape is a path, so it is as sharp as the screen.
const dice = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const SUITS = [
  'M0-15C9-6 15 0 15 6C15 13 6 14 2 8C2 13 4 15 6 17H-6C-4 15-2 13-2 8C-6 14-15 13-15 6C-15 0-9-6 0-15Z',
  'M0 16C-10 7-16 1-16-6C-16-15-4-16 0-7C4-16 16-15 16-6C16 1 10 7 0 16Z',
  'M0-17L12 0L0 17L-12 0Z',
  'M0-16A7.5 7.5 0 0 1 6-4A7.5 7.5 0 1 1 2 8C2 13 4 15 6 17H-6C-4 15-2 13-2 8A7.5 7.5 0 1 1-6-4A7.5 7.5 0 0 1 0-16Z',
];
const FLOOR = {
  Joker(c) {
    const w = 100, h = 150;
    for (let i = -1; i <= 10; i++)
      for (let j = -1; j <= 8; j++) {
        const x = i * w + (j % 2 ? w / 2 : 0), y = (j * h) / 2;
        c.beginPath();
        c.moveTo(x, y - h / 2);
        c.lineTo(x + w / 2, y);
        c.lineTo(x, y + h / 2);
        c.lineTo(x - w / 2, y);
        c.closePath();
        const tone = (((i + (j >> 1)) % 3) + 3) % 3;
        c.fillStyle = j % 2 ? 'rgba(34,197,94,.075)' : ['rgba(168,85,247,.2)', 'rgba(126,34,206,.13)', 'rgba(168,85,247,.09)'][tone];
        c.fill();
        c.strokeStyle = 'rgba(216,180,254,.17)';
        c.lineWidth = 1.2;
        c.stroke();
        if (j % 2) continue;
        c.save();
        c.translate(x, y);
        ink(c, SUITS[(((i + j) % 4) + 4) % 4], 'rgba(216,180,254,.16)');
        c.restore();
      }
  },
  Soul(c) {
    const r = 50;
    for (let j = 0; j <= 27; j++)
      for (let i = -1; i <= 11; i++) {
        const x = i * r * 2 + (j % 2 ? r : 0), y = j * r * 0.5;
        dot(c, x, y, r, (i + j) % 5 ? '#17192a' : '#241f29');
        c.lineWidth = 1.5;
        for (const [k, a] of [[1, 0.34], [0.74, 0.22], [0.48, 0.15], [0.22, 0.12]]) {
          c.strokeStyle = `rgba(222,178,98,${a})`;
          c.beginPath();
          c.arc(x, y, r * k - 1, 0, 7);
          c.stroke();
        }
      }
  },
  Zombie(c) {
    const rnd = dice(77), nx = 10, ny = 6, P = [];
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++)
        P.push([(i + (rnd() - 0.5) * 0.52 + (j % 2 ? 0.22 : -0.22)) * (1000 / nx), (j + (rnd() - 0.5) * 0.4) * (600 / ny)]);
    c.fillStyle = '#040b09';
    c.fillRect(0, 0, 1000, 600);
    c.lineJoin = 'round';
    for (let j = -1; j <= ny; j++)
      for (let i = -1; i <= nx; i++) {
        const at = (a, b) => {
          const q = P[Math.max(0, Math.min(ny, b)) * (nx + 1) + Math.max(0, Math.min(nx, a))];
          return [a < 0 ? -60 : a > nx ? 1060 : q[0], b < 0 ? -60 : b > ny ? 660 : q[1]];
        };
        const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        const mx = q.reduce((n, v) => n + v[0], 0) / 4, my = q.reduce((n, v) => n + v[1], 0) / 4;
        const e = q.map(([x, y]) => [x + Math.sign(mx - x) * 3.5, y + Math.sign(my - y) * 3.5]);
        const tone = rnd();
        c.beginPath();
        e.forEach((v, n) => (n ? c.lineTo(...v) : c.moveTo(...v)));
        c.closePath();
        c.fillStyle = `rgb(${14 + tone * 12},${38 + tone * 20},${34 + tone * 14})`;
        c.fill();
        c.strokeStyle = 'rgba(0,0,0,.5)';
        c.lineWidth = 1.5;
        c.stroke();
        c.strokeStyle = 'rgba(134,239,172,.2)';
        c.beginPath();
        c.moveTo(...e[3]);
        c.lineTo(...e[0]);
        c.lineTo(...e[1]);
        c.stroke();
        if (tone < 0.5) continue;
        c.strokeStyle = 'rgba(2,8,6,.75)';
        c.lineWidth = 2;
        c.beginPath();
        let [x, y] = e[tone > 0.75 ? 0 : 1];
        c.moveTo(x, y);
        for (let n = 0; n < 4; n++) {
          x += (mx - x) * 0.4 + (rnd() - 0.5) * 16;
          y += (my - y) * 0.4 + (rnd() - 0.5) * 16;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    // Slime hangs from the upper wall.
    c.beginPath();
    c.moveTo(0, 0);
    let x = 0;
    while (x < 1000) {
      const w = 26 + rnd() * 34, h = 8 + rnd() * rnd() * 60;
      c.bezierCurveTo(x + w * 0.1, h * 0.5, x + w * 0.2, h, x + w * 0.5, h);
      c.bezierCurveTo(x + w * 0.8, h, x + w * 0.9, h * 0.5, x + w, 5);
      x += w;
    }
    c.lineTo(x, 0);
    c.closePath();
    c.fillStyle = '#1f7a3e';
    c.fill();
    c.strokeStyle = 'rgba(134,239,172,.55)';
    c.lineWidth = 2;
    c.stroke();
  },
  Kitty(c) {
    c.fillStyle = 'rgba(255,77,184,.055)';
    for (let i = 0; i < 20; i += 2) c.fillRect(i * 50, 0, 50, 600);
    for (let j = 0; j < 12; j += 2) c.fillRect(0, j * 50, 1000, 50);
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 10; i++) {
        if ((i + j) % 2) continue;
        c.save();
        c.translate(i * 100 + 75, j * 100 + 50);
        c.rotate(((i * 7 + j * 5) % 5 - 2) * 0.28);
        const f = 'rgba(255,150,214,.2)';
        if ((i + j * 3) % 4 === 0) {
          c.scale(0.85, 0.85);
          ink(c, SUITS[1], f);
        } else {
          ink(c, 'M0-2C8-2 16 7 15 14C14 21 6 18 0 18C-6 18-14 21-15 14C-16 7-8-2 0-2Z', f);
          for (const [x, y, a] of [[-17, -3, -0.5], [-7, -13, -0.15], [7, -13, 0.15], [17, -3, 0.5]]) {
            c.beginPath();
            c.ellipse(x, y, 5, 7, a, 0, 7);
            c.fillStyle = f;
            c.fill();
          }
        }
        c.restore();
      }
  },
};
const FLOORS = { Joker: ['#1d0f33', '#0b0616'], Soul: ['#1c1d2e', '#0a0e1c'], Zombie: ['#0c1f1b', '#050d0c'], Kitty: ['#3a1030', '#170613'] };
// A fine grain, so the dark colours blend without stripes.
let grain;
function noise() {
  if (grain) return grain;
  grain = document.createElement('canvas');
  grain.width = grain.height = 160;
  const g = grain.getContext('2d'), d = g.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() < 0.5 ? 0 : 255;
    d.data[i + 3] = Math.random() * 11;
  }
  g.putImageData(d, 0, 0);
  return grain;
}
// Same layout as the original drawTable: outline, dashed centre line, circle of 80, goal bars.
function paintArena(c, k, s) {
  const K = CAST[k];
  c.fillStyle = '#060509';
  c.fillRect(-60, -60, 1120, 720);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1000, 600);
  c.clip();
  const f = c.createLinearGradient(0, 0, 0, 600);
  f.addColorStop(0, FLOORS[k][0]);
  f.addColorStop(1, FLOORS[k][1]);
  c.fillStyle = f;
  c.fillRect(0, 0, 1000, 600);
  FLOOR[k](c);
  const v = c.createRadialGradient(500, 300, 240, 500, 300, 640);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.55)');
  c.fillStyle = v;
  c.fillRect(0, 0, 1000, 600);
  // The goal area is painted on the floor.
  for (const x of [0, 1000]) {
    c.beginPath();
    c.arc(x, 300, 130, 0, 7);
    c.fillStyle = K.gl + '3d';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = K.goal + 'cc';
    c.stroke();
    c.beginPath();
    c.arc(x, 300, 112, 0, 7);
    c.lineWidth = 1.2;
    c.strokeStyle = K.goal + '66';
    c.stroke();
  }
  c.restore();
  // The wall around the table.
  c.lineWidth = 1.5;
  c.strokeStyle = K.line + '55';
  c.beginPath();
  c.roundRect(-26, -22, 1052, 644, 20);
  c.stroke();
  const lines = () => {
    c.strokeRect(0, 0, 1000, 600);
    c.setLineDash([15, 15]);
    c.beginPath();
    c.moveTo(500, 0);
    c.lineTo(500, 600);
    c.stroke();
    c.setLineDash([]);
    c.beginPath();
    c.arc(500, 300, 80, 0, 7);
    c.stroke();
    dot(c, 500, 300, 7, K.line);
  };
  c.strokeStyle = K.line;
  c.lineWidth = 4.5;
  c.shadowColor = K.line;
  c.shadowBlur = 9 * s;
  lines();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,255,255,.42)';
  c.lineWidth = 1.3;
  lines();
  for (const x of [-6, 994]) {
    c.shadowBlur = 12 * s;
    c.shadowColor = K.goal;
    c.fillStyle = K.goal;
    c.beginPath();
    c.roundRect(x, 200, 12, 200, 5);
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.fillRect(x + 4.5, 208, 2, 184);
  }
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = c.createPattern(noise(), 'repeat');
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  c.restore();
}
const ZOOM = 1.42;
// Everything the camera sees. The rules above this layer never change.
export class PongView {
  constructor(cv) {
    this.cv = cv;
    this.c = cv.getContext('2d');
    this.trail = [];
    this.fx = [];
    this.ringz = [];
    this.shake = 0;
    this.zoom = 1;
    this.fz = { x: 500, y: 300 };
    this.hl = 0;
    this.hr = 0;
    this.t = 0;
    this.motes = Array.from({ length: 12 }, () => ({
      x: Math.random() * 1000,
      y: Math.random() * 600,
      z: Math.random(),
      p: Math.random() * 7,
    }));
  }
  back(k) {
    const { cv } = this,
      por = cv.height > cv.width,
      key = k + cv.width + 'x' + cv.height;
    if (this.key === key) return por;
    this.key = key;
    this.por = por;
    this.up = por ? Math.PI / 2 : 0;
    // The second copy is larger, so the floor stays sharp when a goal zooms in.
    [this.bg, this.near] = [1, ZOOM].map((size) => {
      const b = document.createElement('canvas');
      b.width = Math.round(cv.width * size);
      b.height = Math.round(cv.height * size);
      const c = b.getContext('2d');
      paintArena(c, k, this.base(c, size));
      return b;
    });
    return por;
  }
  base(c, size = 1) {
    const { cv, por } = this,
      s = (por ? cv.width / 668 : cv.width / 1080) * size;
    if (por) c.setTransform(0, -s, s, 0, 34 * s, 1040 * s);
    else c.setTransform(s, 0, 0, s, 40 * s, 34 * s);
    return s;
  }
  hit(x, y, nx, ny, side) {
    this['h' + side] = 1;
    this.shake = Math.max(this.shake, 7);
    this.ringz.push({ x, y, a: 1 });
    for (let i = 0; i < 12; i++) {
      const a = Math.atan2(ny, nx) + (Math.random() - 0.5) * 1.7,
        v = 3 + Math.random() * 9;
      this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 1, s: 2 + Math.random() * 3 });
    }
  }
  goal(b, side) {
    this.g = { t: 0, side, x: b.x, y: b.y, vx: b.vx, vy: b.vy };
    this.shake = 16;
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * 7,
        v = 2 + Math.random() * 13;
      this.fx.push({
        x: b.x,
        y: b.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        a: 1.5,
        s: 2 + Math.random() * 5,
        th: i % 3 === 0,
      });
    }
  }
  draw(G, k, dt, info) {
    const { c, cv } = this,
      K = CAST[k],
      still = info.still,
      ease = (a, b, r) => a + (b - a) * (1 - Math.exp((-dt / 1000) * r));
    this.t += dt / 1000;
    const por = this.back(k),
      slow = this.g ? 0.28 : 1,
      f = (dt / 16) * slow;
    let b = G.v.b;
    if (this.g) {
      const q = this.g;
      q.t += dt;
      q.x += q.vx * f;
      q.y += q.vy * f;
      q.x = Math.max(-22, Math.min(1022, q.x));
      q.y = Math.max(215, Math.min(385, q.y));
      b = q;
    }
    const tz = this.g && !still ? (this.g.t < 1000 ? ZOOM : 1) : 1;
    this.zoom = ease(this.zoom, tz, 5);
    this.fz.x = ease(this.fz.x, this.g ? b.x : 500 + (b.x - 500) * 0.06, 6);
    this.fz.y = ease(this.fz.y, this.g ? b.y : 300, 6);
    this.shake *= Math.exp(-dt / 90);
    this.hl *= Math.exp(-dt / 110);
    this.hr *= Math.exp(-dt / 110);
    const sc = this.base(c);
    c.save();
    const sh = still ? 0 : this.shake;
    c.translate(500 + (Math.random() - 0.5) * sh, 300 + (Math.random() - 0.5) * sh);
    c.scale(this.zoom, this.zoom);
    const m = 1 - 1 / this.zoom;
    c.translate(-(500 + (this.fz.x - 500) * m), -(300 + (this.fz.y - 300) * m));
    c.save();
    this.unbase(c, sc);
    c.drawImage(this.zoom > 1.03 ? this.near : this.bg, 0, 0, cv.width, cv.height);
    c.restore();
    const light = false,
      put = (x, y, fn) => {
        c.save();
        c.translate(x, y);
        c.rotate(this.up);
        fn();
        c.restore();
      };
    c.fillStyle = K.num;
    c.font = k === 'Soul' ? '700 104px Georgia, serif' : '800 104px "Helvetica Neue", Helvetica, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    put(250, 300, () => c.fillText(info.sl, 0, 8));
    put(750, 300, () => c.fillText(info.sr, 0, 8));
    if (!still)
      for (const o of this.motes) {
        o.p += dt / 1000;
        const v = k === 'Joker' ? 0.25 : 0.5;
        if (por) o.x -= v * f * (0.4 + o.z);
        else o.y += v * f * (0.4 + o.z);
        if (o.y > 610) o.y = -10;
        if (o.x < -10) o.x = 1010;
        const x = o.x + Math.sin(o.p) * 14,
          y = o.y + (por ? Math.cos(o.p) * 14 : 0);
        dot(c, x, y, 1 + o.z * 2.4, `rgba(${K.glow},${0.15 + 0.4 * Math.abs(Math.sin(o.p))})`);
      }
    c.save();
    c.globalCompositeOperation = light ? 'source-over' : 'lighter';
    const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, this.g ? 300 : 150);
    g.addColorStop(0, `rgba(${K.glow},${this.g ? 0.6 : light ? 0.5 : 0.34})`);
    g.addColorStop(1, `rgba(${K.glow},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.rect(0, 0, 1000, 600);
    c.fill();
    c.restore();
    const T = this.trail,
      moving = this.g || G.s.b.vx || G.s.b.vy;
    if (moving) {
      T.push([b.x, b.y]);
      if (T.length > 64) T.shift();
    } else if (T.length) T.splice(0, 3);
    c.lineCap = 'butt';
    for (let i = 2; i < T.length; i++) {
      const a = i / T.length;
      c.strokeStyle = K.thread;
      c.globalAlpha = a;
      c.lineWidth = 1.5 + a * 7;
      c.beginPath();
      c.moveTo(...T[i - 1]);
      c.lineTo(...T[i]);
      c.stroke();
    }
    c.globalAlpha = 1;
    this.ringz = this.ringz.filter(r => (r.a -= 0.055 * f) > 0);
    for (const r of this.ringz) {
      c.strokeStyle = K.thread;
      c.globalAlpha = r.a;
      c.lineWidth = 7 * r.a;
      c.beginPath();
      c.arc(r.x, r.y, 26 + (1 - r.a) * 90, 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
    const face = (p, side) => {
      const q = side === 'l' ? 'r' : 'l',
        dx = b.x - p.x,
        dy = b.y - p.y,
        d = Math.hypot(dx, dy) || 1,
        s = this.g ? (this.g.side === side ? 'win' : 'hurt') : info.over ? (info.won === side ? 'win' : 'hurt') : '';
      const bl = (this.t + (side === 'l' ? 0 : 1.7)) % 3.6;
      const lx = dx / d,
        ly = dy / d;
      put(p.x, p.y, () =>
        mallet(
          c,
          k,
          side,
          {
            lx: por ? ly : lx,
            ly: por ? -lx : ly,
            b: bl < 0.14 ? Math.sin((bl / 0.14) * Math.PI) : 0,
            mood: s,
            t: this.t,
          },
          this['h' + side],
        ),
      );
    };
    dot(c, b.x + 4, b.y + 9, 24, 'rgba(0,0,0,.35)');
    face(G.v.l, 'l');
    face(G.v.r, 'r');
    put(b.x, b.y, () => {
      orb(c, 25, K.pg, 0.35);
      dot(c, -8, -8, 4, 'rgba(255,255,255,.8)');
    });
    this.fx = this.fx.filter(p => (p.a -= 0.022 * f) > 0);
    for (const p of this.fx) {
      p.x += p.vx * f;
      p.y += p.vy * f;
      p.vx *= 1 - 0.03 * f;
      p.vy *= 1 - 0.03 * f;
      c.globalAlpha = Math.min(1, p.a);
      if (p.th) {
        c.strokeStyle = K.thread;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.quadraticCurveTo(p.x - p.vy * 4, p.y + p.vx * 4, p.x - p.vx * 6, p.y - p.vy * 6);
        c.stroke();
      } else dot(c, p.x, p.y, p.s, K.pg[1]);
    }
    c.globalAlpha = 1;
    c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0);
    const W = cv.width,
      H = cv.height;
    if (this.g) {
      const q = this.g.t,
        a = Math.min(1, q / 160) * (q > 1000 ? Math.max(0, 1 - (q - 1000) / 250) : 1),
        h = H * (por ? 0.07 : 0.1) * a;
      if (!still) {
        c.fillStyle = '#000';
        c.fillRect(0, 0, W, h);
        c.fillRect(0, H - h, W, h);
      }
      if (q > 1300) {
        this.g = null;
        this.trail = [];
      }
    }
    if (info.over) this.finale(c, K, k, info, W, H, dt);
    else this.ft = 0;
  }
  finale(c, K, k, info, W, H, dt) {
    this.ft = (this.ft || 0) + dt / 1000;
    const a = Math.min(1, this.ft * 2.5),
      e = 1 - (1 - a) ** 3,
      s = Math.min(W, H) / 270;
    c.fillStyle = `rgba(0,0,0,${0.78 * a})`;
    c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, H * 0.6);
    g.addColorStop(0, `rgba(${K.glow},${0.5 * a})`);
    g.addColorStop(1, `rgba(${K.glow},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(W / 2, H * 0.42 + (1 - e) * 60);
    c.scale(s * e, s * e);
    K[info.won](c, { lx: Math.sin(this.ft) * 0.4, ly: 0, b: 0, mood: this.ft % 3 > 2 ? 'win' : '', t: this.ft });
    c.restore();
    c.globalAlpha = a;
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = `800 ${Math.min(W, H) * 0.15}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    c.fillText(`${info.sl} : ${info.sr}`, W / 2, H * 0.87);
    c.globalAlpha = 1;
  }
  unbase(c, s) {
    if (this.por) {
      c.transform(0, 1 / s, -1 / s, 0, 1040, -34);
    } else c.transform(1 / s, 0, 0, 1 / s, -40, -34);
  }
}
