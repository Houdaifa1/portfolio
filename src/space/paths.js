// Light that passes a black hole stays in one plane, and its path depends only on how close it was
// aimed (b). So every path is followed once, here, and the shader looks the answers up.
const TURN = 8.6; // the angle a path is followed for
const CRITICAL = 2.598076; // below this b the light falls in
const ROWS = 512, STEPS = 512;

// Rows are packed around the critical b, where the paths differ most. The shader does the reverse.
const aim = (row) => {
  const x = (row + .5) / ROWS * 2 - 1, y = Math.min(Math.abs(x) ** 3, .985);
  return Math.max(.02, CRITICAL + Math.sign(x) * 2.6 * y / (1 - y));
};

export async function paths(rest) {
  const curve = new Float32Array(ROWS * STEPS * 2), leave = new Float32Array(ROWS);
  const step = TURN / (STEPS - 1), h = step / 2;
  for (let row = 0; row < ROWS; row++) {
    if (row % 64 === 0) await rest();
    let u = 0, v = 1 / aim(row), end = 0;
    for (let i = 0; i < STEPS; i++) {
      const at = (row * STEPS + i) * 2;
      curve[at] = u;
      curve[at + 1] = v;
      if (end || u >= 1.2) {
        // Gone: a straight line after leaving, nothing after falling in.
        if (end) u += v * step; else v = 0;
        continue;
      }
      for (let k = 0; k < 2; k++) {
        const a = 1.5 * u * u - u, next = u + v * h + a * h * h / 2;
        v += (a + 1.5 * next * next - next) * h / 2;
        u = Math.min(next, 1.2);
      }
      if (u < 0) end = (i + 1) * step - u / v;
    }
    leave[row] = end || TURN;
  }
  return { ROWS, STEPS, curve, leave };
}
