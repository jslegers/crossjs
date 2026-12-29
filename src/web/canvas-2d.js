/**
 * @module canvas-2d
 * Dependency-free software renderer for a subset of the Canvas 2D API: paths,
 * solid fills and strokes, dashes, transforms, clipping, pixel data and PNG.
 * Text, images, gradients, patterns, shadows, filters and compositing modes
 * other than source-over are not implemented and throw.
 */
import { DOMMatrix } from "./geometry.js";
import { parseColor, serializeColor } from "./canvas-color.js";
import { encodePNG } from "./canvas-png.js";
import { btoaPolyfill } from "./base64.js";

const TAU = Math.PI * 2;
const SAMPLES = 8; // sub-scanlines per pixel row
const MAX_PIXELS = 1 << 26;
const finite = (...values) => values.every(Number.isFinite);

function domError(name, message) {
  const error = new Error(message);
  error.name = name;
  return error;
}
const unsupported = feature => () => {
  throw domError("NotSupportedError", `${feature} is not supported by the JavaScript canvas renderer`);
};

export class ImageData {
  constructor(dataOrWidth, width, height) {
    let data = null;
    if (typeof dataOrWidth === "number") [width, height] = [dataOrWidth, width];
    else data = dataOrWidth;
    if (data) height = height === undefined ? data.length / 4 / width : height;
    if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
      throw domError("IndexSizeError", "ImageData dimensions must be positive integers");
    }
    if (data && (!(data instanceof Uint8ClampedArray) || data.length !== width * height * 4)) {
      throw domError("InvalidStateError", "ImageData data must be a Uint8ClampedArray of width * height * 4");
    }
    this.width = width;
    this.height = height;
    this.data = data || new Uint8ClampedArray(width * height * 4);
  }
}

/** Call paint(pixelIndex, coverage) for every pixel the polygons touch. */
function rasterize(polygons, rule, width, height, paint) {
  const edges = [];
  for (const points of polygons) {
    for (let i = 0; i < points.length; i += 2) {
      const j = (i + 2) % points.length;
      let [x0, y0, x1, y1] = [points[i], points[i + 1], points[j], points[j + 1]];
      if (y0 === y1 || !finite(x0, y0, x1, y1)) continue;
      const direction = y0 < y1 ? 1 : -1;
      if (direction < 0) [x0, y0, x1, y1] = [x1, y1, x0, y0];
      edges.push({ x0, y0, y1, slope: (x1 - x0) / (y1 - y0), direction });
    }
  }
  if (!edges.length) return;
  edges.sort((a, b) => a.y0 - b.y0);
  const top = Math.max(0, Math.floor(edges[0].y0));
  const bottom = Math.min(height, Math.ceil(edges.reduce((max, e) => Math.max(max, e.y1), 0)));
  const row = new Float64Array(width);
  let next = 0;
  let active = [];
  for (let y = top; y < bottom; y++) {
    while (next < edges.length && edges[next].y0 < y + 1) active.push(edges[next++]);
    active = active.filter(e => e.y1 > y);
    let left = width;
    let right = 0;
    for (let sample = 0; sample < SAMPLES; sample++) {
      const sy = y + (sample + 0.5) / SAMPLES;
      const hits = [];
      for (const e of active) {
        if (e.y0 <= sy && sy < e.y1) hits.push([e.x0 + (sy - e.y0) * e.slope, e.direction]);
      }
      hits.sort((a, b) => a[0] - b[0]);
      let winding = 0;
      for (let i = 0; i + 1 < hits.length; i++) {
        winding += hits[i][1];
        if (rule === "evenodd" ? !(winding & 1) : !winding) continue;
        const from = Math.max(0, hits[i][0]);
        const to = Math.min(width, hits[i + 1][0]);
        if (to <= from) continue;
        const first = Math.floor(from);
        const last = Math.ceil(to);
        for (let x = first; x < last; x++) row[x] += (Math.min(to, x + 1) - Math.max(from, x)) / SAMPLES;
        left = Math.min(left, first);
        right = Math.max(right, last);
      }
    }
    for (let x = left; x < right; x++) {
      if (row[x] > 0) paint(y * width + x, Math.min(1, row[x]));
      row[x] = 0;
    }
  }
}

/** Number of line segments that keeps an arc within about 0.1px. */
function arcSteps(radius, sweep) {
  const step = 2 * Math.acos(Math.max(0, 1 - 0.1 / Math.max(radius, 0.1)));
  return Math.min(2048, Math.max(2, Math.ceil(Math.abs(sweep) / step)));
}

// Every stroke piece gets the same orientation so that nonzero filling unions them.
function oriented(points) {
  let area = 0;
  for (let i = 0; i < points.length; i += 2) {
    const j = (i + 2) % points.length;
    area += points[i] * points[j + 1] - points[j] * points[i + 1];
  }
  if (area >= 0) return points;
  const reversed = [];
  for (let i = points.length - 2; i >= 0; i -= 2) reversed.push(points[i], points[i + 1]);
  return reversed;
}

function disc(x, y, radius, scale) {
  const steps = Math.max(8, arcSteps(radius * scale, TAU));
  const points = [];
  for (let i = 0; i < steps; i++) points.push(x + radius * Math.cos(TAU * i / steps), y + radius * Math.sin(TAU * i / steps));
  return points;
}

/** Split a polyline ([[x, y], ...]) into its dashed pieces. */
function dash(points, pattern, offset) {
  const total = pattern.reduce((a, b) => a + b, 0);
  if (!total) return [points];
  let index = 0;
  let left = ((offset % total) + total) % total;
  while (left >= pattern[index]) {
    left -= pattern[index];
    index = (index + 1) % pattern.length;
  }
  left = pattern[index] - left;
  const pieces = [];
  let piece = index % 2 === 0 ? [points[0]] : null;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const length = Math.hypot(x1 - x0, y1 - y0);
    let at = 0;
    while (length - at > left) {
      at += left;
      const point = [x0 + (x1 - x0) * at / length, y0 + (y1 - y0) * at / length];
      if (piece) {
        piece.push(point);
        pieces.push(piece);
        piece = null;
      } else piece = [point];
      index = (index + 1) % pattern.length;
      left = pattern[index];
    }
    left -= length - at;
    if (piece) piece.push(points[i]);
  }
  if (piece) pieces.push(piece);
  return pieces;
}

function strokePolyline(points, closed, state, scale) {
  const half = state.lineWidth / 2;
  const polygons = [];
  const count = points.length;
  const directions = [];
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % count];
    const length = Math.hypot(x1 - x0, y1 - y0);
    const dx = (x1 - x0) / length;
    const dy = (y1 - y0) / length;
    directions.push([dx, dy]);
    const nx = -dy * half;
    const ny = dx * half;
    polygons.push(oriented([x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny]));
  }
  for (let i = closed ? 0 : 1; i < (closed ? count : count - 1); i++) {
    const [x, y] = points[i];
    const [ax, ay] = directions[(i + directions.length - 1) % directions.length];
    const [bx, by] = directions[i];
    const cross = ax * by - ay * bx;
    const dot = ax * bx + ay * by;
    if (Math.abs(cross) < 1e-9 && dot > 0) continue;
    if (state.lineJoin === "round") {
      polygons.push(oriented(disc(x, y, half, scale)));
      continue;
    }
    const side = cross > 0 ? -half : half;
    const a = [x - ay * side, y + ax * side];
    const b = [x - by * side, y + bx * side];
    const miter = state.lineJoin === "miter" && 1 + dot > 1e-9 && Math.sqrt(2 / (1 + dot)) <= state.miterLimit;
    const tip = miter ? [x - (ay + by) * side / (1 + dot), y + (ax + bx) * side / (1 + dot)] : [];
    polygons.push(oriented([x, y, ...a, ...tip, ...b]));
  }
  if (!closed && state.lineCap !== "butt") {
    const ends = [[points[0], directions[0], -1], [points[count - 1], directions[directions.length - 1], 1]];
    for (const [[x, y], [dx, dy], sign] of ends) {
      if (state.lineCap === "round") polygons.push(oriented(disc(x, y, half, scale)));
      else {
        const ex = x + dx * half * sign;
        const ey = y + dy * half * sign;
        const nx = -dy * half;
        const ny = dx * half;
        polygons.push(oriented([x + nx, y + ny, ex + nx, ey + ny, ex - nx, ey - ny, x - nx, y - ny]));
      }
    }
  }
  return polygons;
}

const defaults = () => ({
  matrix: [1, 0, 0, 1, 0, 0],
  fillStyle: [0, 0, 0, 1],
  strokeStyle: [0, 0, 0, 1],
  globalAlpha: 1,
  lineWidth: 1,
  lineCap: "butt",
  lineJoin: "miter",
  miterLimit: 10,
  lineDash: [],
  lineDashOffset: 0,
  clip: null
});

export class SoftwareContext2D {
  #state = defaults();
  #stack = [];
  #path = []; // subpaths in device space: { points: [x, y, ...], closed }

  constructor(canvas) {
    this.canvas = canvas;
  }

  _reset() {
    this.#state = defaults();
    this.#stack = [];
    this.#path = [];
  }

  save() {
    const s = this.#state;
    this.#stack.push({ ...s, matrix: s.matrix.slice(), lineDash: s.lineDash.slice() });
  }
  restore() {
    if (this.#stack.length) this.#state = this.#stack.pop();
  }

  // Styles. Invalid values are ignored, as in browsers.
  #setStyle(name, value) {
    if (typeof value !== "string") unsupported("Gradient and pattern styles")();
    const color = parseColor(value);
    if (color) this.#state[name] = color;
  }
  get fillStyle() { return serializeColor(this.#state.fillStyle); }
  set fillStyle(v) { this.#setStyle("fillStyle", v); }
  get strokeStyle() { return serializeColor(this.#state.strokeStyle); }
  set strokeStyle(v) { this.#setStyle("strokeStyle", v); }
  get globalAlpha() { return this.#state.globalAlpha; }
  set globalAlpha(v) { if (v >= 0 && v <= 1) this.#state.globalAlpha = +v; }
  get lineWidth() { return this.#state.lineWidth; }
  set lineWidth(v) { if (v > 0 && finite(+v)) this.#state.lineWidth = +v; }
  get miterLimit() { return this.#state.miterLimit; }
  set miterLimit(v) { if (v > 0 && finite(+v)) this.#state.miterLimit = +v; }
  get lineCap() { return this.#state.lineCap; }
  set lineCap(v) { if (["butt", "round", "square"].includes(v)) this.#state.lineCap = v; }
  get lineJoin() { return this.#state.lineJoin; }
  set lineJoin(v) { if (["miter", "round", "bevel"].includes(v)) this.#state.lineJoin = v; }
  get lineDashOffset() { return this.#state.lineDashOffset; }
  set lineDashOffset(v) { if (finite(+v)) this.#state.lineDashOffset = +v; }
  setLineDash(segments) {
    const list = Array.from(segments, Number);
    if (list.every(n => n >= 0 && finite(n))) this.#state.lineDash = list.length % 2 ? list.concat(list) : list;
  }
  getLineDash() { return this.#state.lineDash.slice(); }

  get globalCompositeOperation() { return "source-over"; }
  set globalCompositeOperation(v) { if (v !== "source-over") unsupported(`Compositing mode "${v}"`)(); }
  get shadowBlur() { return 0; }
  set shadowBlur(v) { if (v !== 0) unsupported("Shadows")(); }
  get shadowOffsetX() { return 0; }
  set shadowOffsetX(v) { if (v !== 0) unsupported("Shadows")(); }
  get shadowOffsetY() { return 0; }
  set shadowOffsetY(v) { if (v !== 0) unsupported("Shadows")(); }
  get filter() { return "none"; }
  set filter(v) { if (v !== "none") unsupported("Filters")(); }

  // Transforms
  transform(a, b, c, d, e, f) {
    if (!finite(a, b, c, d, e, f)) return;
    const [A, B, C, D, E, F] = this.#state.matrix;
    this.#state.matrix = [
      A * a + C * b, B * a + D * b,
      A * c + C * d, B * c + D * d,
      A * e + C * f + E, B * e + D * f + F
    ];
  }
  setTransform(a, b, c, d, e, f) {
    const m = typeof a === "object" || a === undefined ? a || {} : { a, b, c, d, e, f };
    const values = [m.a ?? 1, m.b ?? 0, m.c ?? 0, m.d ?? 1, m.e ?? 0, m.f ?? 0];
    if (finite(...values)) this.#state.matrix = values;
  }
  resetTransform() { this.setTransform(); }
  getTransform() { return new DOMMatrix(this.#state.matrix.slice()); }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(angle) { this.transform(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), 0, 0); }

  #map(x, y) {
    const [a, b, c, d, e, f] = this.#state.matrix;
    return [a * x + c * y + e, b * x + d * y + f];
  }
  /** Device to user space; null when the matrix cannot be inverted. */
  #inverse() {
    const [a, b, c, d, e, f] = this.#state.matrix;
    const det = a * d - b * c;
    if (!det || !finite(det)) return null;
    return (x, y) => [(d * (x - e) - c * (y - f)) / det, (a * (y - f) - b * (x - e)) / det];
  }
  #scale() {
    const [a, b, c, d] = this.#state.matrix;
    return Math.max(Math.hypot(a, b), Math.hypot(c, d));
  }

  // Paths
  beginPath() { this.#path = []; }
  moveTo(x, y) {
    if (finite(x, y)) this.#path.push({ points: this.#map(x, y), closed: false });
  }
  lineTo(x, y) {
    if (!finite(x, y)) return;
    if (!this.#path.length) return this.moveTo(x, y);
    this.#path[this.#path.length - 1].points.push(...this.#map(x, y));
  }
  closePath() {
    const last = this.#path[this.#path.length - 1];
    if (!last) return;
    last.closed = true;
    this.#path.push({ points: last.points.slice(0, 2), closed: false });
  }
  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    if (!finite(c1x, c1y, c2x, c2y, x, y)) return;
    if (!this.#path.length) this.moveTo(c1x, c1y);
    const points = this.#path[this.#path.length - 1].points;
    const [x0, y0] = points.slice(-2);
    const [x1, y1] = this.#map(c1x, c1y);
    const [x2, y2] = this.#map(c2x, c2y);
    const [x3, y3] = this.#map(x, y);
    const bend = Math.max(Math.hypot(x0 - 2 * x1 + x2, y0 - 2 * y1 + y2), Math.hypot(x1 - 2 * x2 + x3, y1 - 2 * y2 + y3));
    const steps = Math.min(2048, Math.max(1, Math.ceil(Math.sqrt(7.5 * bend))));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const [p, q, r, s] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      points.push(p * x0 + q * x1 + r * x2 + s * x3, p * y0 + q * y1 + r * y2 + s * y3);
    }
  }
  quadraticCurveTo(cx, cy, x, y) {
    if (!finite(cx, cy, x, y)) return;
    if (!this.#path.length) this.moveTo(cx, cy);
    const inverse = this.#inverse();
    if (!inverse) return;
    const [x0, y0] = inverse(...this.#path[this.#path.length - 1].points.slice(-2));
    this.bezierCurveTo(x0 + 2 / 3 * (cx - x0), y0 + 2 / 3 * (cy - y0), x + 2 / 3 * (cx - x), y + 2 / 3 * (cy - y), x, y);
  }
  ellipse(x, y, radiusX, radiusY, rotation, start, end, counterclockwise = false) {
    if (!finite(x, y, radiusX, radiusY, rotation, start, end)) return;
    if (radiusX < 0 || radiusY < 0) throw domError("IndexSizeError", "Radius must not be negative");
    const delta = counterclockwise ? start - end : end - start;
    // Angles a whole turn apart draw a full circle in either direction.
    const size = delta >= TAU ? TAU : ((delta % TAU) + TAU) % TAU || (start === end ? 0 : TAU);
    const sweep = counterclockwise ? -size : size;
    const steps = arcSteps(Math.max(radiusX, radiusY) * this.#scale(), sweep);
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    for (let i = 0; i <= steps; i++) {
      const angle = start + sweep * i / steps;
      const px = radiusX * Math.cos(angle);
      const py = radiusY * Math.sin(angle);
      this.lineTo(x + px * cos - py * sin, y + px * sin + py * cos);
    }
  }
  arc(x, y, radius, start, end, counterclockwise = false) {
    this.ellipse(x, y, radius, radius, 0, start, end, counterclockwise);
  }
  arcTo(x1, y1, x2, y2, radius) {
    if (!finite(x1, y1, x2, y2, radius)) return;
    if (radius < 0) throw domError("IndexSizeError", "Radius must not be negative");
    if (!this.#path.length) this.moveTo(x1, y1);
    const inverse = this.#inverse();
    if (!inverse) return;
    const [x0, y0] = inverse(...this.#path[this.#path.length - 1].points.slice(-2));
    const a = Math.hypot(x0 - x1, y0 - y1);
    const b = Math.hypot(x2 - x1, y2 - y1);
    if (!a || !b || !radius) return this.lineTo(x1, y1);
    const [ux, uy, vx, vy] = [(x0 - x1) / a, (y0 - y1) / a, (x2 - x1) / b, (y2 - y1) / b];
    const cross = ux * vy - uy * vx;
    if (Math.abs(cross) < 1e-9) return this.lineTo(x1, y1);
    const half = Math.acos(Math.max(-1, Math.min(1, ux * vx + uy * vy))) / 2;
    const along = radius / Math.tan(half);
    const away = radius / Math.sin(half) / Math.hypot(ux + vx, uy + vy);
    const cx = x1 + (ux + vx) * away;
    const cy = y1 + (uy + vy) * away;
    const start = Math.atan2(y1 + uy * along - cy, x1 + ux * along - cx);
    const end = Math.atan2(y1 + vy * along - cy, x1 + vx * along - cx);
    this.arc(cx, cy, radius, start, end, cross > 0);
  }
  rect(x, y, w, h) {
    if (!finite(x, y, w, h)) return;
    this.#path.push({ points: [...this.#map(x, y), ...this.#map(x + w, y), ...this.#map(x + w, y + h), ...this.#map(x, y + h)], closed: true });
    this.moveTo(x, y);
  }
  roundRect(x, y, w, h, radii = 0) {
    if (!finite(x, y, w, h)) return;
    const list = Array.isArray(radii) ? radii : [radii];
    if (list.length < 1 || list.length > 4) throw new RangeError("Expected 1 to 4 radii");
    const corners = list.map(r => (typeof r === "number" ? { x: r, y: r } : { x: r.x ?? 0, y: r.y ?? 0 }));
    if (corners.some(r => r.x < 0 || r.y < 0)) throw new RangeError("Radius must not be negative");
    let tl = corners[0];
    let tr = corners[1] || tl;
    let br = corners[2] || tl;
    let bl = corners[3] || tr;
    // Negative sizes mirror the rectangle, keeping each radius at its own corner.
    if (w < 0) [x, w, tl, tr, bl, br] = [x + w, -w, tr, tl, br, bl];
    if (h < 0) [y, h, tl, bl, tr, br] = [y + h, -h, bl, tl, br, tr];
    const fit = Math.min(1, w / (tl.x + tr.x || 1), w / (bl.x + br.x || 1), h / (tl.y + bl.y || 1), h / (tr.y + br.y || 1));
    [tl, tr, br, bl] = [tl, tr, br, bl].map(r => ({ x: r.x * fit, y: r.y * fit }));
    this.moveTo(x + tl.x, y);
    this.ellipse(x + w - tr.x, y + tr.y, tr.x, tr.y, 0, -Math.PI / 2, 0);
    this.ellipse(x + w - br.x, y + h - br.y, br.x, br.y, 0, 0, Math.PI / 2);
    this.ellipse(x + bl.x, y + h - bl.y, bl.x, bl.y, 0, Math.PI / 2, Math.PI);
    this.ellipse(x + tl.x, y + tl.y, tl.x, tl.y, 0, Math.PI, Math.PI * 1.5);
    this.closePath();
    this.moveTo(x, y);
  }

  // Painting
  #paint(polygons, rule, color) {
    const { width, height, _pixels: data } = this.canvas;
    const { clip, globalAlpha } = this.#state;
    const [r, g, b, alpha] = color;
    rasterize(polygons, rule, width, height, (index, coverage) => {
      const source = alpha * globalAlpha * coverage * (clip ? clip[index] : 1);
      if (!source) return;
      const i = index * 4;
      const below = data[i + 3] / 255 * (1 - source);
      const out = source + below;
      data[i] = (r * source + data[i] * below) / out;
      data[i + 1] = (g * source + data[i + 1] * below) / out;
      data[i + 2] = (b * source + data[i + 2] * below) / out;
      data[i + 3] = out * 255;
    });
  }
  #strokePolygons(subpaths) {
    const inverse = this.#inverse();
    if (!inverse) return [];
    const state = this.#state;
    const scale = this.#scale();
    const polygons = [];
    for (const { points, closed } of subpaths) {
      let user = [];
      for (let i = 0; i < points.length; i += 2) {
        const point = inverse(points[i], points[i + 1]);
        const last = user[user.length - 1];
        if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) > 1e-9) user.push(point);
      }
      const loops = closed && user.length > 1;
      if (loops && Math.hypot(user[0][0] - user.at(-1)[0], user[0][1] - user.at(-1)[1]) <= 1e-9) user.pop();
      if (user.length < 2) continue;
      const dashed = state.lineDash.some(n => n > 0);
      const pieces = dashed ? dash(loops ? [...user, user[0]] : user, state.lineDash, state.lineDashOffset) : [user];
      for (const piece of pieces) {
        if (piece.length < 2) continue;
        for (const polygon of strokePolyline(piece, loops && !dashed, state, scale)) {
          const mapped = [];
          for (let i = 0; i < polygon.length; i += 2) mapped.push(...this.#map(polygon[i], polygon[i + 1]));
          polygons.push(mapped);
        }
      }
    }
    return polygons;
  }
  fill(rule = "nonzero") {
    if (typeof rule !== "string") unsupported("Path2D")();
    this.#paint(this.#path.map(p => p.points), rule, this.#state.fillStyle);
  }
  stroke(path) {
    if (path !== undefined) unsupported("Path2D")();
    this.#paint(this.#strokePolygons(this.#path), "nonzero", this.#state.strokeStyle);
  }
  #rectPoints(x, y, w, h) {
    return [...this.#map(x, y), ...this.#map(x + w, y), ...this.#map(x + w, y + h), ...this.#map(x, y + h)];
  }
  fillRect(x, y, w, h) {
    if (finite(x, y, w, h) && w && h) this.#paint([this.#rectPoints(x, y, w, h)], "nonzero", this.#state.fillStyle);
  }
  strokeRect(x, y, w, h) {
    if (!finite(x, y, w, h) || (!w && !h)) return;
    const points = !w || !h ? [...this.#map(x, y), ...this.#map(x + w, y + h)] : this.#rectPoints(x, y, w, h);
    this.#paint(this.#strokePolygons([{ points, closed: Boolean(w && h) }]), "nonzero", this.#state.strokeStyle);
  }
  clearRect(x, y, w, h) {
    if (!finite(x, y, w, h)) return;
    const { width, height, _pixels: data } = this.canvas;
    const { clip } = this.#state;
    rasterize([this.#rectPoints(x, y, w, h)], "nonzero", width, height, (index, coverage) => {
      const i = index * 4;
      data[i + 3] *= 1 - coverage * (clip ? clip[index] : 1);
      if (!data[i + 3]) data.fill(0, i, i + 3);
    });
  }
  clip(rule = "nonzero") {
    if (typeof rule !== "string") unsupported("Path2D")();
    const { width, height } = this.canvas;
    const previous = this.#state.clip;
    const mask = new Float32Array(width * height);
    rasterize(this.#path.map(p => p.points), rule, width, height, (index, coverage) => {
      mask[index] = coverage * (previous ? previous[index] : 1);
    });
    this.#state.clip = mask;
  }
  isPointInPath(x, y, rule = "nonzero") {
    let winding = 0;
    for (const { points } of this.#path) {
      for (let i = 0; i < points.length; i += 2) {
        const j = (i + 2) % points.length;
        const [x0, y0, x1, y1] = [points[i], points[i + 1], points[j], points[j + 1]];
        if ((y0 <= y) !== (y1 <= y) && x0 + (y - y0) * (x1 - x0) / (y1 - y0) > x) winding += y1 > y0 ? 1 : -1;
      }
    }
    return rule === "evenodd" ? Boolean(winding & 1) : winding !== 0;
  }

  // Pixel data ignores transforms, clipping and alpha settings.
  createImageData(width, height) {
    if (typeof width === "object") return new ImageData(width.width, width.height);
    return new ImageData(Math.abs(Math.trunc(width)), Math.abs(Math.trunc(height)));
  }
  getImageData(x, y, w, h) {
    [x, y, w, h] = [x, y, w, h].map(Math.trunc);
    if (w < 0) [x, w] = [x + w, -w];
    if (h < 0) [y, h] = [y + h, -h];
    const image = new ImageData(w, h);
    const { width, height, _pixels: data } = this.canvas;
    const from = Math.max(0, x);
    const to = Math.min(width, x + w);
    for (let row = Math.max(0, y); row < Math.min(height, y + h) && from < to; row++) {
      image.data.set(data.subarray((row * width + from) * 4, (row * width + to) * 4), ((row - y) * w + from - x) * 4);
    }
    return image;
  }
  putImageData(image, dx, dy, dirtyX = 0, dirtyY = 0, dirtyWidth = image.width, dirtyHeight = image.height) {
    [dx, dy, dirtyX, dirtyY, dirtyWidth, dirtyHeight] = [dx, dy, dirtyX, dirtyY, dirtyWidth, dirtyHeight].map(Math.trunc);
    if (dirtyWidth < 0) [dirtyX, dirtyWidth] = [dirtyX + dirtyWidth, -dirtyWidth];
    if (dirtyHeight < 0) [dirtyY, dirtyHeight] = [dirtyY + dirtyHeight, -dirtyHeight];
    const { width, height, _pixels: data } = this.canvas;
    const left = Math.max(0, dirtyX, -dx);
    const right = Math.min(image.width, dirtyX + dirtyWidth, width - dx);
    for (let row = Math.max(0, dirtyY, -dy); row < Math.min(image.height, dirtyY + dirtyHeight, height - dy) && left < right; row++) {
      data.set(image.data.subarray((row * image.width + left) * 4, (row * image.width + right) * 4), ((row + dy) * width + left + dx) * 4);
    }
  }
}

for (const [method, feature] of Object.entries({
  fillText: "Text", strokeText: "Text", measureText: "Text", drawImage: "Image drawing",
  createLinearGradient: "Gradients", createRadialGradient: "Gradients", createConicGradient: "Gradients",
  createPattern: "Patterns"
})) SoftwareContext2D.prototype[method] = unsupported(feature);

export class SoftwareCanvas {
  #width = 0;
  #height = 0;
  #context = null;

  constructor(width = 300, height = 150) {
    this.#resize(width, height);
  }
  #resize(width, height) {
    if (![width, height].every(n => Number.isInteger(n) && n >= 0) || width * height > MAX_PIXELS) {
      throw new RangeError("Invalid canvas dimensions");
    }
    this.#width = width;
    this.#height = height;
    this._pixels = new Uint8ClampedArray(width * height * 4);
    this.#context?._reset();
  }
  get width() { return this.#width; }
  set width(value) { this.#resize(value, this.#height); }
  get height() { return this.#height; }
  set height(value) { this.#resize(this.#width, value); }

  getContext(type) {
    if (type !== "2d") return null;
    return (this.#context ||= new SoftwareContext2D(this));
  }
  /** PNG bytes. Only image/png is supported. */
  toBuffer(mimeType = "image/png") {
    if (mimeType !== "image/png") unsupported(`Encoding ${mimeType}`)();
    return encodePNG(this._pixels, this.#width, this.#height);
  }
  toDataURL() {
    if (!this.#width || !this.#height) return "data:,";
    const bytes = this.toBuffer();
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return `data:image/png;base64,${btoaPolyfill(binary)}`;
  }
}
