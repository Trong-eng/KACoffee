// 4.1.2.1 Detailed package diagram of the Model package: the 23 entity classes
// and their associations with multiplicities. Attributes and methods are
// suppressed here; they are listed in section 4.2.1.
import { Diagram, gridLayout, connect } from "./clslib.mjs";
import { textW } from "./seq.mjs";
import { MODEL, MODEL_LINKS } from "./design_classes.mjs";

const NAME = 14, MULT = 13;

export default () => {
  const d = new Diagram("CD-Model");
  const boxes = Object.fromEntries(Object.keys(MODEL).map((n) => [n, { w: Math.ceil(textW(n, NAME) * 1.08 + 28), h: 36 }]));
  const pos = gridLayout(boxes, MODEL_LINKS.map(([a, b]) => [a, b]), {
    cols: 4, rows: 7, cellW: 260, cellH: 118, iters: 150000, seed: 5,
  });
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

  // place every label at the first free candidate position (no overlap with
  // boxes, other labels or any connector)
  const placed = [];
  const hitSeg = (b, [p, q]) => {
    for (let t = 0; t <= 1; t += 0.02) {
      const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
      if (x > b.x - 1 && x < b.x + b.w + 1 && y > b.y - 1 && y < b.y + b.h + 1) return true;
    }
    return false;
  };
  const free = (b) => !Object.values(d.nodes).some((n) => b.x < n.x + n.w + 2 && b.x + b.w + 2 > n.x && b.y < n.y + n.h + 2 && b.y + b.h + 2 > n.y)
    && !segs.some((s) => hitSeg(b, s));
  let k = 0;
  const put = (text, size, cands) => {
    const w = Math.ceil(textW(text, size)) + 4, h = size + 4;
    for (const [cx, cy] of cands) {
      const b = { x: cx - w / 2, y: cy - h / 2, w, h };
      if (free(b)) {
        d.vertex(`t${k++}`, text, b.x, b.y, w, h, `text;html=1;align=center;verticalAlign=middle;fontSize=${size};fontFamily=Helvetica;spacing=0;`, "label");
        return;
      }
    }
    throw new Error(`no room for label ${text}`);
  };
  for (const { p, q, ma, mb, kind, label } of ends) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len, nx = -uy, ny = ux;
    const near = (pt, dir) => {
      const c = [];
      for (const t of [20, 30, 42, 56, 70]) for (const s of [13, -13, 20, -20, 28, -28])
        c.push([pt[0] + dir * ux * t + nx * s, pt[1] + dir * uy * t + ny * s]);
      return c;
    };
    if (!(kind === "comp" && ma === "1")) put(ma, MULT, near(p, 1)); else put(ma, MULT, near(p, 1).map(([x, y]) => [x + ux * 10, y + uy * 10]));
    put(mb, MULT, near(q, -1));
    if (label) {
      const c = [];
      for (const s of [14, -14, 24, -24, 34, -34, 46, -46]) for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8])
        c.push([p[0] + (q[0] - p[0]) * t + nx * s, p[1] + (q[1] - p[1]) * t + ny * s]);
      put(label, MULT - 1, c);
    }
  }
  return d;
};
