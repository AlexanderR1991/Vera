// Relative luminance in the published sRGB picture, not radiance.
export function linear(byte) {
  const x = byte / 255;
  return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
}

const lut = Array.from({length: 256}, (_, i) => linear(i));

// Pool pixel centres AFTER linearisation. No resampling in gamma-encoded space.
export function lightGrid(rgba, width, height, cols = 360, rows = 240) {
  if (width < cols || height < rows || rgba.length !== width * height * 4)
    throw new RangeError("Incomplete photograph");
  const values = new Float64Array(cols * rows);
  const counts = new Uint32Array(values.length);
  for (let y = 0, k = 0; y < height; y++) {
    const row = Math.floor((y + .5) * rows / height) * cols;
    for (let x = 0; x < width; x++, k += 4) {
      const i = row + Math.floor((x + .5) * cols / width);
      values[i] += .2126 * lut[rgba[k]] + .7152 * lut[rgba[k + 1]] + .0722 * lut[rgba[k + 2]];
      counts[i]++;
    }
  }
  for (let i = 0; i < values.length; i++) values[i] /= counts[i];
  return {values, cols, rows};
}

export function profile({values, cols, rows}, percent) {
  const col = Math.min(cols - 1, Math.max(0, Math.floor(cols * percent / 100)));
  const samples = Array.from({length: rows}, (_, y) => values[y * cols + col]);
  const mean = samples.reduce((sum, y) => sum + y, 0) / rows;
  return {col, samples, mean};
}

// A separable binomial filter for contours only. Extend the edge cells.
export function smooth({values, cols, rows}) {
  const tmp = new Float64Array(values.length), out = new Float64Array(values.length);
  for (let i = 0; i < values.length; i++) {
    const x = i % cols;
    tmp[i] = (values[x ? i - 1 : i] + 2 * values[i] + values[x === cols - 1 ? i : i + 1]) / 4;
  }
  for (let i = 0; i < values.length; i++) {
    out[i] = ((tmp[i - cols] ?? tmp[i]) + 2 * tmp[i] + (tmp[i + cols] ?? tmp[i])) / 4;
  }
  return {values: out, cols, rows};
}

// Marching squares in grid units. Resolve saddles with the bilinear determinant.
export function contours({values: f, cols, rows}, level, draw) {
  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const i = y * cols + x;
      const a = f[i] - level, b = f[i + 1] - level;
      const c = f[i + cols + 1] - level, d = f[i + cols] - level;
      if ((a >= 0) === (b >= 0) && (b >= 0) === (c >= 0) && (c >= 0) === (d >= 0)) continue;
      const u = x + .5, v = y + .5;
      const edges = [];
      if ((a >= 0) !== (b >= 0)) edges.push([u + a / (a - b), v]);
      if ((b >= 0) !== (c >= 0)) edges.push([u + 1, v + b / (b - c)]);
      if ((c >= 0) !== (d >= 0)) edges.push([u + d / (d - c), v + 1]);
      if ((d >= 0) !== (a >= 0)) edges.push([u, v + a / (a - d)]);
      if (edges.length === 4) {
        const det = a * c - b * d;
        if (det === 0) {
          const cross = [edges[0][0], edges[1][1]];
          for (const point of edges) draw(point, cross);
          continue;
        }
        if (det < 0) edges.push(edges.shift());
        draw(edges[2], edges[3]);
      }
      draw(edges[0], edges[1]);
    }
  }
}
