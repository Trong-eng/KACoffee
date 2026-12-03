// Helpers for the package-level use case diagrams (one diagram per package,
// as the course slides recommend: "a use case is a sequence of events, not a
// group of functions"). Geometry is explicit so the lib.mjs checks apply.
import { Diagram } from "./lib.mjs";

export const UC_W = 210, UC_H = 56;
const S = {
  boundary: "rounded=0;whiteSpace=wrap;html=1;fillColor=none;verticalAlign=top;align=center;fontSize=15;fontStyle=1;spacingTop=6;fontFamily=Helvetica;",
  uc: "ellipse;whiteSpace=wrap;html=1;fontSize=12;fontFamily=Helvetica;fillColor=#ffffff;",
  actor: "shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=13;fontFamily=Helvetica;",
  actorAbs: "shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=13;fontStyle=2;fontFamily=Helvetica;",
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Width of a use case ellipse: wide enough that the name keeps a margin to the outline.
const ucWidth = (label) => Math.max(UC_W, Math.ceil((label.length * 7.6) / 10) * 10);

// spec: { name, title, box: {x, y, w, h},
//         ucs: [[id, label, cx, cy, {ep?: [extension point names]}]],
//         actors: [[id, label, cx, cy, abstract?]],
//         assoc: [[actorId, ucId]], ext: [[fromUc, toUc, lx?]], gen: [[child, parent, gutterX]] }
// A use case with extension points is drawn with the UML extension points compartment.
export function ucDiagram(spec) {
  const d = new Diagram(spec.name);
  const b = spec.box;
  d.vertex("boundary", spec.title, b.x, b.y, b.w, b.h, S.boundary, "container", false);
  const ucs = {};
  // use cases in the same column share one width, set by the longest name
  const colW = {};
  for (const [, label, cx] of spec.ucs) colW[cx] = Math.max(colW[cx] || 0, ucWidth(label));
  for (const [id, label, cx, cy, opts = {}] of spec.ucs) {
    const ep = opts.ep || [];
    const w = opts.w || colW[cx], h = ep.length ? UC_H + 22 + 15 * ep.length : UC_H;
    ucs[id] = { cx, cy, a: w / 2, e: h / 2 };
    const x = cx - w / 2, y = cy - h / 2;
    if (!ep.length) { d.vertex(id, label, x, y, w, h, S.uc); continue; }
    const body = `${esc(label)}<div style="border-top:1px solid #000000;margin:4px 14px 0 14px;padding-top:2px;font-size:11px">` +
      `<i>extension points</i><br>${ep.map(esc).join("<br>")}</div>`;
    d.cells.push(`<mxCell id="${id}" value="${esc(body)}" style="${S.uc}" vertex="1" parent="1">` +
      `<mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
    d.nodes[id] = { x, y, w, h, kind: "node", label, ellipse: true };
  }
  for (const [id, label, cx, cy, abs] of spec.actors) {
    d.vertex(id, label, cx - 15, cy - 30, 30, 60, abs ? S.actorAbs : S.actor);
    const n = d.nodes[id]; n.g = { x: n.x, y: n.y, w: n.w, h: n.h };
    const lw = Math.max(30, label.length * 7.5);
    n.x = cx - lw / 2; n.w = lw; n.h += 20; n.fig = { cx, cy };
  }
  const ellipsePt = (id, tx, ty) => {
    const { cx, cy, a, e } = ucs[id];
    const dx = tx - cx, dy = ty - cy; const k = 1 / Math.sqrt((dx * dx) / (a * a) + (dy * dy) / (e * e));
    return [+(cx + dx * k).toFixed(1), +(cy + dy * k).toFixed(1)];
  };
  for (const [a, u] of spec.assoc || []) {
    const f = d.nodes[a].fig;
    const side = f.cx < ucs[u].cx ? "r" : "l";
    const p = side === "r" ? [f.cx + 15, f.cy] : [f.cx - 15, f.cy];
    const q = [ucs[u].cx + (side === "r" ? -ucs[u].a : ucs[u].a), ucs[u].cy];
    d.edge(a, u, [p, q], { endArrow: "none", kind: "assoc" });
  }
  for (const [from, to, lx = 0] of spec.ext || []) {
    const p = ellipsePt(from, ucs[to].cx, ucs[to].cy), q = ellipsePt(to, ucs[from].cx, ucs[from].cy);
    // keep the «extend» keyword beside the dashed line, on its upper side
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    let nx = -(q[1] - p[1]) / len, ny = (q[0] - p[0]) / len;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const off = 12 + 20 * Math.abs(nx);
    d.edge(from, to, [p, q], { dashed: true, endArrow: "open", endFill: 0, label: "«extend»", lx,
      ox: Math.round(nx * off), oy: Math.round(ny * off), kind: "extend" });
  }
  for (const [child, parent, gx] of spec.gen || []) {
    const c = d.nodes[child].fig, p = d.nodes[parent].fig;
    const pts = gx === undefined
      ? [[c.cx, c.cy - 32], [p.cx, p.cy + 52]]
      : [[c.cx + 15, c.cy + 8], [gx, c.cy + 8], [gx, p.cy - 8], [p.cx + 15, p.cy - 8]];
    d.edge(child, parent, pts, { endArrow: "block", endFill: 0, endSize: 14, kind: "gen" });
  }
  return d;
}

// UML package (folder) with its name in the tab and its use cases listed inside.
export function pkgDiagram(spec) {
  const d = new Diagram(spec.name);
  const TAB_H = 24;
  for (const p of spec.packages) {
    const tabW = Math.min(p.w - 20, Math.ceil(p.title.length * 7.2 + 20));
    const style = `shape=folder;tabWidth=${tabW};tabHeight=${TAB_H};tabPosition=left;html=1;whiteSpace=wrap;align=left;verticalAlign=top;spacingLeft=10;spacingTop=${TAB_H + 6};fontSize=11;fontFamily=Helvetica;fillColor=#ffffff;`;
    d.cells.push(`<mxCell id="${p.id}" value="${esc(p.items.join("<br>"))}" style="${style}" vertex="1" parent="1"><mxGeometry x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" as="geometry"/></mxCell>`);
    d.cells.push(`<mxCell id="${p.id}_tab" value="${esc(p.title)}" style="text;html=1;align=left;verticalAlign=middle;spacingLeft=8;fontSize=12;fontStyle=1;fontFamily=Helvetica;" vertex="1" parent="1"><mxGeometry x="${p.x}" y="${p.y}" width="${tabW}" height="${TAB_H}" as="geometry"/></mxCell>`);
    d.nodes[p.id] = { x: p.x, y: p.y, w: p.w, h: p.h, kind: "node", label: p.title };
  }
  for (const [a, b, pts, label, lx, ox, oy] of spec.deps || []) {
    d.edge(a, b, pts, { dashed: true, endArrow: "open", endFill: 0, label, lx: lx ?? 0, ox, oy, kind: "dep" });
  }
  return d;
}
