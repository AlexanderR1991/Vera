// One closed curve. In each sixth of its period the radius repeats, while
// the angle increases by 6 full turns and another 60 degrees (37 = 6·6 + 1).
// Work in SVG coordinates, clockwise from twelve o'clock.
export const parts = 6;
export const turns = 37;
const wave = parts * (turns + 1);
const {cos, sin, PI} = Math;

export function point(t) {
  const r = 150 + 64*cos(wave*t) + 50*cos(parts*t);
  const a = turns*t + (cos(parts*t) - 1)/2;
  const dr = -64*wave*sin(wave*t) - 50*parts*sin(parts*t);
  const da = turns - parts*sin(parts*t)/2;
  return {x:r*sin(a), y:-r*cos(a),
    dx:dr*sin(a) + r*cos(a)*da, dy:-dr*cos(a) + r*sin(a)*da};
}

// Cubic Hermite interpolation with analytic end tangents. The other five
// pieces are rigid rotations of this path, so only ship one SVG definition.
export function threadPath() {
  const segments = 600;
  const dt = 2*PI / (parts*segments);
  const fmt = n => Number(n.toFixed(2));
  const xy = ({x,y,dx,dy}, offset=0) => fmt(x+dx*offset)+" "+fmt(y+dy*offset);
  let p = point(0);
  let path = "M"+xy(p);
  for (let i=1; i<=segments; ++i) {
    const next = point(i*dt);
    path += "C"+xy(p, dt/3)+" "+xy(next, -dt/3)+" "+xy(next);
    p = next;
  }
  return path;
}
