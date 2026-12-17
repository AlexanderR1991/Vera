const points = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
// Top, side and front faces, ordered as in each palette.
const faces = [[0,1,5,4],[0,4,7,3],[4,5,6,7]];
const normal = ["#e6d9c4","#ef9469","#acd4e6"];
const gold = ["#fff1c4","#d67d32","#ffc968"];
const muted = ["#91a7af","#526471","#728895"];

// Orthographic camera, from the front (0°) to the side (90°).
// Fit the entire grid so shuffling one layer never changes the scale.
export function drawCubes(canvas, model, cubes, angle, options = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.width || !canvas.height) return;
  const theta = angle * Math.PI / 180;
  const straight = angle === 0 || angle === 90;
  const pitch = straight ? 0 : .29 * Math.sin(2*theta);
  const c = angle === 90 ? 0 : Math.cos(theta), s = Math.sin(theta);
  const h = Math.sin(pitch), v = Math.cos(pitch);
  const width = model.front[0].length, depth = model.side[0].length, height = model.front.length;
  const scale = Math.min(
    (canvas.width * 1010/1120) / (width*c+depth*s),
    (canvas.height * 506/580) / (height*v+(width*s+depth*c)*h)
  );
  const order = ([x,y,z]) => (z*c-x*s)*v-y*h;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.strokeStyle = "#101316";
  ctx.lineWidth = 1.65 * Math.min(canvas.width/1120,canvas.height/580);
  ctx.lineJoin = "round";
  // At the two exact elevations depth is invisible. Draw each visible cell
  // once, in row order, so antialiasing cannot reveal a hidden permutation.
  if (straight) {
    const axis = angle === 0 ? 0 : 2;
    const columns = axis === 0 ? width : depth;
    const visible = new Set(cubes.map(cube=>cube[1]*columns+cube[axis]));
    for (let i=0; i<columns*height; i++) {
      if (!visible.has(i)) continue;
      const y = Math.floor(i/columns);
      const left = canvas.width/2 + scale*(i%columns-columns/2);
      const top = canvas.height/2 + scale*(y-height/2);
      const palette = options.highlightTop ? (y===0 ? gold : muted) : normal;
      ctx.fillStyle = palette[axis===0 ? 2 : 1];
      ctx.fillRect(left,top,scale,scale);
      ctx.strokeRect(left,top,scale,scale);
    }
    return;
  }
  for (const [x,y,z] of [...cubes].sort((a,b)=>order(a)-order(b))) {
    const palette = options.highlightTop ? (y===0 ? gold : muted) : normal;
    const corners = points.map(([dx,dy,dz])=>{
      const X=x+dx-width/2, Y=y+dy-height/2, Z=z+dz-depth/2;
      return [canvas.width/2+scale*(X*c+Z*s),canvas.height/2+scale*(Y*v+(Z*c-X*s)*h)];
    });
    for (const [face,indices] of faces.entries()) {
      ctx.beginPath();
      for (const i of indices) ctx.lineTo(corners[i][0],corners[i][1]);
      ctx.closePath();
      ctx.fillStyle = palette[face];
      ctx.fill();
      ctx.stroke();
    }
  }
}
