// Orthographic silhouettes, one horizontal row at a time. The two projections
// share height. No occlusion model, perspective camera or supports are assumed.
const glyphs = {
  I: ["111","010","010","010","010","010","111"],
  C: ["01111","10000","10000","10000","10000","10000","01111"],
  H: ["10001","10001","10001","11111","10001","10001","10001"],
  W: ["1000001","1000001","1000001","1001001","1001001","1010101","0100010"],
  R: ["11110","10001","10001","11110","10100","10010","10001"],
  M: ["1000001","1100011","1010101","1001001","1000001","1000001","1000001"],
  E: ["11111","10000","10000","11110","10000","10000","11111"],
};
const mask = word => Array.from({length:7}, (_,y) => [...word].map(c=>glyphs[c][y]).join("0"));
const occupied = row => [...row].flatMap((bit,i)=>bit==="1"?[i]:[]);

export function twoViews(lang) {
  return buildViews(lang === "de" ? ["ICH","WIR"] : ["ME","WE"]);
}

export function weAndI() {
  const model = buildViews(["WE","I"]);
  // Keep the 36-cube solution in place. The two bars of I allow extra
  // depths, so these 13 cubes can be removed without moving any others.
  const extra = [
    [0,0,2],[6,0,0],
    [1,6,1],[1,6,2],[5,6,0],[5,6,2],[8,6,0],[8,6,1],
    [9,6,1],[9,6,2],[10,6,0],[11,6,1],[12,6,2]
  ];
  return {...model, sculpture:[...model.sparse,...extra]};
}

function buildViews(words) {
  const [front, side] = words.map(mask);
  const full = [], sparse = [];
  front.forEach((row,y) => {
    const xs = occupied(row), zs = occupied(side[y]);
    if ((!xs.length) !== (!zs.length)) throw new Error("Incompatible rows");
    for (const x of xs) for (const z of zs) full.push([x,y,z]);
    // Each cube can cover at most one required position per view. Reusing the
    // shorter list cyclically attains that lower bound in both projections.
    for (let i=0; i<Math.max(xs.length,zs.length); i++)
      sparse.push([xs[i%xs.length],y,zs[i%zs.length]]);
  });
  return {words,front,side,full,sparse};
}

// Z up in the file. Front looks along +Y, side along +X. Keep individual
// cubes as unjoined geometry, including the faces between neighbours.
export function cubeObject(cubes) {
  const out = ["# Vera | unit cubes, Z up | independent geometry"];
  const corners = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  const faces = [[4,3,2,1],[5,6,7,8],[1,2,6,5],[2,3,7,6],[3,4,8,7],[4,1,5,8]];
  cubes.forEach(([x,y,z],i)=>{
    out.push("o Vera_"+(i+1));
    for (const [a,b,c] of corners) out.push(`v ${x+a} ${-z-1+b} ${6-y+c}`);
    for (const face of faces) out.push("f "+face.map(v=>8*i+v).join(" "));
  });
  return out.join("\n")+"\n";
}
