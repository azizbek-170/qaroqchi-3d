// ───────────── TO'LQIN: kema ham, suv rasmi ham bitta formuladan foydalanadi ─────────────
// [yo'nalish x, yo'nalish z, zichlik, tezlik, balandlik]
export const TOLQIN = [[.8, .6, .055, .9, .75], [-.35, .94, .092, 1.25, .42], [.97, -.24, .15, 1.7, .22], [-.7, -.71, .25, 2.2, .1]];

export function balandlik(x, z, t, kuch = 1) {
  let y = 0;
  for (const [dx, dz, k, s, b] of TOLQIN) y += Math.sin((x * dx + z * dz) * k + t * s) * b;
  return y * kuch;
}
const f = n => n.toFixed(4);
export const GLSL = `
float balandlik(vec2 p, float t){ return ${TOLQIN.map(([dx, dz, k, s, b]) => `sin(dot(p,vec2(${f(dx)},${f(dz)}))*${f(k)}+t*${f(s)})*${f(b)}`).join('+')}; }
vec2 qiyalik(vec2 p, float t){ return ${TOLQIN.map(([dx, dz, k, s, b]) => `vec2(${f(dx)},${f(dz)})*cos(dot(p,vec2(${f(dx)},${f(dz)}))*${f(k)}+t*${f(s)})*${f(b * k)}`).join('+')}; }`;
