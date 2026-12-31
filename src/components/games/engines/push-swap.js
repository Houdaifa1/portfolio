// push_swap: small_sort.c for five or fewer, otherwise the cheapest-push loop of sorting.c
export const OPS = {
  sa: a => a.length > 1 && a.unshift(...a.splice(0, 2).reverse()),
  sb: (a, b) => b.length > 1 && b.unshift(...b.splice(0, 2).reverse()),
  ss: (a, b) => {
    OPS.sa(a);
    OPS.sb(a, b);
  },
  pa: (a, b) => b.length && a.unshift(b.shift()),
  pb: (a, b) => a.length && b.unshift(a.shift()),
  ra: a => a.length && a.push(a.shift()),
  rb: (a, b) => b.length && b.push(b.shift()),
  rr: (a, b) => {
    OPS.ra(a);
    OPS.rb(a, b);
  },
  rra: a => a.length && a.unshift(a.pop()),
  rrb: (a, b) => b.length && b.unshift(b.pop()),
  rrr: (a, b) => {
    OPS.rra(a);
    OPS.rrb(a, b);
  },
};
const inOrder = a => a.every((v, i) => !i || a[i - 1] < v);
export function pushSwap(nums) {
  const a = [...nums],
    b = [],
    out = [],
    o = k => {
      OPS[k](a, b);
      out.push(k);
    },
    big = s => s.indexOf(Math.max(...s)) + 1;
  if (inOrder(a)) return out;
  const three = () => {
    if (inOrder(a)) return;
    const i = big(a);
    if (i === 1) o('ra');
    else if (i === 2) o('rra');
    else o('sa');
    if (a[0] > a[1]) o('sa');
  };
  const four = () => {
    if (inOrder(a)) return;
    let i = big(a);
    if (i <= 3) while (i-- > 1) o('ra');
    else o('rra');
    o('pb');
    three();
    o('pa');
    o('ra');
  };
  if (a.length === 2) {
    o('sa');
    return out;
  }
  if (a.length === 3) {
    three();
    return out;
  }
  if (a.length === 4) {
    four();
    return out;
  }
  if (a.length === 5) {
    let i = big(a);
    if (i <= 3) while (i-- !== 1) o('ra');
    else if (i === 4) {
      o('rra');
      o('rra');
    } else o('rra');
    o('pb');
    four();
    o('pa');
    o('ra');
    return out;
  }
  const spin = (i, n, up, down) => {
    if (i <= Math.floor(n / 2) + 1) while (i-- > 1) o(up);
    else while (i++ <= n) o(down);
  };
  const cost = (i, n) => (i > Math.floor(n / 2) + 1 ? n - i + 2 : i);
  o('pb');
  o('pb');
  let n = a.length;
  while (n--) {
    let best = [1e9, 1, 1];
    const mb = big(b);
    a.forEach((v, i) => {
      let t = 0,
        tv = -Infinity;
      b.forEach((x, j) => {
        if (x < v && x > tv) {
          tv = x;
          t = j + 1;
        }
      });
      if (!t) t = mb;
      const k = cost(i + 1, a.length) + cost(t, b.length) - 2;
      if (k < best[0]) best = [k, i + 1, t];
    });
    spin(best[1], a.length, 'ra', 'rra');
    spin(best[2], b.length, 'rb', 'rrb');
    o('pb');
  }
  n = b.length;
  while (n--) {
    let i = big(b),
      k = b.length;
    if (i <= k / 2) while (i-- > 1) o('rb');
    else if (k > 1) while (i++ <= k) o('rrb');
    o('pa');
  }
  return out;
}
