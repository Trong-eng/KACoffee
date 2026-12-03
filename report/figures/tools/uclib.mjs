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

// spec: { name, title, box: {x, y, w, h}, ucs: [[id, label, cx, cy]], actors: [[id, label, cx, cy, abstract?]],
//         assoc: [[actorId, ucId]], ext: [[fromUc, toUc, lx?]], gen: [[child, parent, gutterX]] }
export function ucDiagram(spec) {
  const d = new Diagram(spec.name);
  const b = spec.box;
  d.vertex("boundary", spec.title, b.x, b.y, b.w, b.h, S.boundary, "container", false);
  const ucs = {};
  for (const [id, label, cx, cy] of spec.ucs) {
    ucs[id] = { cx, cy };
    d.vertex(id, label, cx - UC_W / 2, cy - UC_H / 2, UC_W, UC_H, S.uc);
  }
  for (const [id, label, cx, cy, abs] of spec.actors) {
    d.vertex(id, label, cx - 15, cy - 30, 30, 60, abs ? S.actorAbs : S.actor);
    const n = d.nodes[id]; n.g = { x: n.x, y: n.y, w: n.w, h: n.h };
    const lw = Math.max(30, label.length * 7.5);
    n.x = cx - lw / 2; n.w = lw; n.h += 20; n.fig = { cx, cy };
  }
  const ellipsePt = (id, tx, ty) => {
    const { cx, cy } = ucs[id]; const a = UC_W / 2, e = UC_H / 2;
    const dx = tx - cx, dy = ty - cy; const k = 1 / Math.sqrt((dx * dx) / (a * a) + (dy * dy) / (e * e));
    return [+(cx + dx * k).toFixed(1), +(cy + dy * k).toFixed(1)];
  };
  for (const [a, u] of spec.assoc || []) {
    const f = d.nodes[a].fig;
    const side = f.cx < ucs[u].cx ? "r" : "l";
    const p = side === "r" ? [f.cx + 15, f.cy] : [f.cx - 15, f.cy];
    const q = [ucs[u].cx + (side === "r" ? -UC_W / 2 : UC_W / 2), ucs[u].cy];
    d.edge(a, u, [p, q], { endArrow: "none", kind: "assoc" });
  }
  for (const [from, to, lx = 0] of spec.ext || []) {
    const p = ellipsePt(from, ucs[to].cx, ucs[to].cy), q = ellipsePt(to, ucs[from].cx, ucs[from].cy);
    d.edge(from, to, [p, q], { dashed: true, endArrow: "open", endFill: 0, label: "«extend»", lx, kind: "extend" });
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

// UML package (folder) with its use cases listed inside
export function pkgDiagram(spec) {
  const d = new Diagram(spec.name);
  const style = "shape=folder;tabWidth=110;tabHeight=22;tabPosition=left;html=1;whiteSpace=wrap;align=left;verticalAlign=top;spacingLeft=10;spacingTop=26;fontSize=11;fontFamily=Helvetica;fillColor=#ffffff;";
  const pk = {};
  for (const p of spec.packages) {
    const body = `<b style="font-size:13px">${p.title}</b><br>` + p.items.join("<br>");
    d.cells.push(`<mxCell id="${p.id}" value="${body.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")}" style="${style}" vertex="1" parent="1"><mxGeometry x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" as="geometry"/></mxCell>`);
    d.nodes[p.id] = { x: p.x, y: p.y, w: p.w, h: p.h, kind: "node", label: p.title };
    pk[p.id] = p;
  }
  for (const [a, b, pts, label, lx] of spec.deps || []) {
    d.edge(a, b, pts, { dashed: true, endArrow: "open", endFill: 0, label, lx: lx ?? 0, kind: "dep" });
  }
  return d;
}
