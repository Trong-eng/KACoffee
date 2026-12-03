// 4.1.2.1 Detailed package diagram of the Model package: the 23 entity classes
// and their associations with multiplicities. Attributes and methods are
// suppressed here; they are listed in section 4.2.1.
import { Diagram, gridLayout, connect } from "./clslib.mjs";
import { textW } from "./seq.mjs";
import { MODEL, MODEL_LINKS } from "./design_classes.mjs";

const NAME = 16, MULT = 15;
// layout found by a seed search over the annealing grid (few crossings, no edge through a box)
const GRID = { cols: 4, rows: 7, cellW: 270, cellH: 120, iters: 150000, seed: 3 };

export default () => {
  const d = new Diagram("CD-Model");
  const boxes = Object.fromEntries(Object.keys(MODEL).map((n) => [n, { w: Math.ceil(textW(n, NAME) * 1.08 + 28), h: 40 }]));
  const pos = gridLayout(boxes, MODEL_LINKS.map(([a, b]) => [a, b]), GRID);
  for (const [n, p] of Object.entries(pos))
    d.vertex(n, n, p.x + 10, p.y + 10, p.w, p.h,
      `rounded=0;whiteSpace=wrap;html=1;fontStyle=1;fontSize=${NAME};fontFamily=Helvetica;fillColor=#ffffff;strokeColor=#000000;`);

  const segs = [];
  const ends = [];
  for (const [a, b, ma, mb, kind, label] of MODEL_LINKS) {
    const style = kind === "comp" ? "startArrow=diamondThin;startFill=1;startSize=16;" : "";
    const e = connect(d, a, b, style);
    const [p, q] = d.edges.find((x) => x.id === e).pts;
    segs.push([p, q]);
    ends.push({ p, q, ma, mb, kind, label });
  }

  // place every label at the first free candidate position: no overlap with
  // boxes, other labels or any connector, and closer to its own connector than
  // to any other one, so that a multiplicity cannot be read as another link's
  const hitSeg = (b, [p, q]) => {
    for (let t = 0; t <= 1; t += 0.02) {
      const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
      if (x > b.x - 1 && x < b.x + b.w + 1 && y > b.y - 1 && y < b.y + b.h + 1) return true;
    }
    return false;
  };
  const dist = ([x, y], [p, q]) => {
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy);
  };
  const free = (b, own, strict) => !Object.values(d.nodes).some((n) => b.x < n.x + n.w + 2 && b.x + b.w + 2 > n.x && b.y < n.y + n.h + 2 && b.y + b.h + 2 > n.y)
    && !segs.some((s) => hitSeg(b, s))
    && segs.every((s, i) => { const c = [b.x + b.w / 2, b.y + b.h / 2], o = dist(c, segs[own]); return i === own || dist(c, s) > (strict ? Math.max(o + 8, o * 1.7) : o + 6); });
  let k = 0;
  const put = (text, size, cands, own) => {
    const w = Math.ceil(textW(text, size)) + 4, h = size + 4;
    for (const strict of [true, false]) for (const [cx, cy] of cands) {
      const b = { x: cx - w / 2, y: cy - h / 2, w, h };
      if (free(b, own, strict)) {
        d.vertex(`t${k++}`, text, b.x, b.y, w, h, `text;html=1;align=center;verticalAlign=middle;fontSize=${size};fontFamily=Helvetica;spacing=0;`, "label");
        return;
      }
    }
    throw new Error(`no room for label ${text}`);
  };
  ends.forEach(({ p, q, ma, mb, kind, label }, i) => {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len, nx = -uy, ny = ux;
    const near = (pt, dir, shift = 0) => {
      const c = [];
      for (const t of [18, 26, 36, 48, 62, 78]) for (const s of [13, -13, 19, -19, 26, -26])
        c.push([pt[0] + dir * ux * (t + shift) + nx * s, pt[1] + dir * uy * (t + shift) + ny * s]);
      return c;
    };
    put(ma, MULT, near(p, 1, kind === "comp" ? 10 : 0), i);
    put(mb, MULT, near(q, -1), i);
    if (label) {
      const c = [];
      for (const s of [14, -14, 20, -20, 27, -27, 34, -34]) for (const t of [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75, 0.2, 0.8])
        c.push([p[0] + (q[0] - p[0]) * t + nx * s, p[1] + (q[1] - p[1]) * t + ny * s]);
      put(label, MULT - 1, c, i);
    }
  });
  return d;
};
