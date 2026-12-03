// Class diagram and ER diagram helpers for section 4 (design), on top of lib.mjs.
// - classBox/classSize: UML class with name, attribute and method compartments
// - erTable/erSize: database table with PK/FK markers
// - gridLayout: places boxes on grid cells by simulated annealing, so that the
//   straight connectors have no crossings and do not pass through other boxes
// - connect: straight connector between two boxes, clipped to their borders
import { Diagram } from "./lib.mjs";
import { textW } from "./seq.mjs";

export const FONT = 11, LINE = 15;
const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ------------------------------------------------------------- UML class
export function classSize(c, { attrs = true, methods = true } = {}) {
  const lines = [...(attrs ? c.attrs || [] : []), ...(methods ? c.methods || [] : [])];
  const w = Math.max(textW(c.name, FONT + 1) + 24, ...lines.map((l) => textW(l, FONT) + 16), 120);
  const comp = (attrs ? 1 : 0) + (methods ? 1 : 0);
  const h = 26 + ((attrs ? (c.attrs || []).length : 0) + (methods ? (c.methods || []).length : 0)) * LINE + comp * 8;
  return { w: Math.ceil(w), h };
}

export function classBox(d, id, c, x, y, w, h, { attrs = true, methods = true, stereo = "" } = {}) {
  const p = (s, extra = "") => `<p style="margin:0px;margin-left:6px;line-height:${LINE}px;${extra}">${escHtml(s)}</p>`;
  let html = `<p style="margin:0px;margin-top:5px;text-align:center;">` +
    (stereo ? `${escHtml(stereo)}<br>` : "") + `<b>${escHtml(c.name)}</b></p>`;
  if (attrs) html += `<hr size="1" style="border-style:solid;"/>` + (c.attrs || []).map((a) => p(a)).join("");
  if (methods) html += `<hr size="1" style="border-style:solid;"/>` + (c.methods || []).map((m) => p(m)).join("");
  const style = `verticalAlign=top;align=left;overflow=fill;html=1;whiteSpace=nowrap;fontSize=${FONT};fontFamily=Helvetica;fillColor=#ffffff;strokeColor=#000000;`;
  d.cells.push(`<mxCell id="${id}" value="${html.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}" style="${style}" vertex="1" parent="1">` +
    `<mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
  d.nodes[id] = { x, y, w, h, kind: "node", label: c.name };
}

// ------------------------------------------------------------- ER table
// cols: [{name, type, pk, fk}]  -> rows "PK id INT", "FK branch_id INT"
export function erSize(t) {
  const rows = t.columns.map((c) => erRow(c));
  const nameW = Math.max(...rows.map((r) => textW(r.name, FONT))) * 1.06, typeW = Math.max(...rows.map((r) => textW(r.type, FONT))) * 1.06;
  const w = Math.max(textW(t.table, FONT + 1) * 1.1 + 24, 30 + nameW + 18 + typeW + 8, 150);
  return { w: Math.ceil(w), h: 30 + rows.length * (LINE - 2) + 6 };
}
const erRow = (c) => ({ key: c.pk ? "PK" : c.fk ? "FK" : "", name: c.name, type: c.type });

export function erTable(d, id, t, x, y, w, h, { stub = false } = {}) {
  let html;
  if (stub) {
    html = `<p style="margin:0px;margin-top:5px;text-align:center;"><b>${escHtml(t.table)}</b></p>`;
  } else {
    const rows = t.columns.map(erRow);
    const typeW = Math.max(...rows.map((r) => textW(r.type, FONT)));
    html = `<p style="margin:0px;margin-top:5px;text-align:center;"><b>${escHtml(t.table)}</b></p><hr size="1" style="border-style:solid;"/>` +
      `<table style="border-collapse:collapse;width:100%;font-size:${FONT}px;line-height:${LINE - 2}px;">` +
      rows.map((r) => `<tr><td style="width:24px;min-width:24px;padding:0 0 0 5px;"><b>${r.key}</b></td>` +
        `<td style="padding:0;${r.key === "PK" ? "text-decoration:underline;" : ""}">${escHtml(r.name)}</td>` +
        `<td style="padding:0 5px 0 8px;text-align:right;white-space:nowrap;width:${Math.ceil(typeW * 1.06)}px;">${escHtml(r.type)}</td></tr>`).join("") +
      `</table>`;
  }
  const style = `verticalAlign=top;align=left;overflow=fill;html=1;whiteSpace=nowrap;fontSize=${FONT};fontFamily=Helvetica;fillColor=#ffffff;strokeColor=#000000;` +
    (stub ? "dashed=1;" : "");
  d.cells.push(`<mxCell id="${id}" value="${html.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}" style="${style}" vertex="1" parent="1">` +
    `<mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`);
  d.nodes[id] = { x, y, w, h, kind: "node", label: t.table };
}

// ------------------------------------------------------------- geometry
const center = (n) => [n.x + n.w / 2, n.y + n.h / 2];
// point where the segment from the centre of n towards p leaves the box
export function clip(n, p) {
  const [cx, cy] = center(n), dx = p[0] - cx, dy = p[1] - cy;
  const sx = dx === 0 ? Infinity : (n.w / 2) / Math.abs(dx), sy = dy === 0 ? Infinity : (n.h / 2) / Math.abs(dy);
  const s = Math.min(sx, sy);
  return [+(cx + dx * s).toFixed(1), +(cy + dy * s).toFixed(1)];
}
function segCross(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
}
function segHitsBox(p, q, b, m) {
  const x1 = b.x - m, y1 = b.y - m, x2 = b.x + b.w + m, y2 = b.y + b.h + m;
  let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [pp, qq] of [[-dx, p[0] - x1], [dx, x2 - p[0]], [-dy, p[1] - y1], [dy, y2 - p[1]]]) {
    if (pp === 0) { if (qq < 0) return false; continue; }
    const r = qq / pp;
    if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
  }
  return t0 < t1;
}

// Simulated annealing on grid cells. boxes: {id:{w,h}}, edges: [[a,b]].
// Returns {id:{x,y,w,h}} with each box centred in its cell.
export function gridLayout(boxes, edges, { cols, rows, cellW, cellH, iters = 60000, seed = 7, pinned = {}, adaptive = false, gapX = 80, gapY = 60, area = 0 }) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const ids = Object.keys(boxes);
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
  const pos = {};
  const used = new Set(Object.values(pinned).map(([c, r]) => `${c},${r}`));
  Object.assign(pos, pinned);
  let k = 0;
  for (const id of ids) if (!pos[id]) { while (used.has(cells[k].join(","))) k++; pos[id] = cells[k]; used.add(cells[k].join(",")); }
  // adaptive grid: each column is as wide as its widest box, each row as tall as
  // its tallest box (gapX/gapY between them); otherwise fixed cellW x cellH cells
  let colX, rowY, colW, rowH;
  const sizeGrid = () => {
    if (!adaptive) return;
    colW = Array(cols).fill(0); rowH = Array(rows).fill(0);
    for (const id of ids) { const [c, r] = pos[id]; colW[c] = Math.max(colW[c], boxes[id].w); rowH[r] = Math.max(rowH[r], boxes[id].h); }
    colX = []; let x = 0; for (let c = 0; c < cols; c++) { colX.push(x); x += colW[c] + (colW[c] ? gapX : 0); }
    rowY = []; let y = 0; for (let r = 0; r < rows; r++) { rowY.push(y); y += rowH[r] + (rowH[r] ? gapY : 0); }
  };
  const place = (id, cell) => {
    const b = boxes[id];
    if (adaptive) return { x: colX[cell[0]] + (colW[cell[0]] - b.w) / 2, y: rowY[cell[1]] + (rowH[cell[1]] - b.h) / 2, w: b.w, h: b.h };
    return { x: cell[0] * cellW + (cellW - b.w) / 2, y: cell[1] * cellH + (cellH - b.h) / 2, w: b.w, h: b.h };
  };
  const cost = () => {
    sizeGrid();
    const P = Object.fromEntries(ids.map((id) => [id, place(id, pos[id])]));
    const seg = edges.map(([a, b]) => { const A = P[a], Bb = P[b]; return [clip(A, center(Bb)), clip(Bb, center(A)), a, b]; });
    let c = 0;
    for (let i = 0; i < seg.length; i++) {
      c += Math.hypot(seg[i][1][0] - seg[i][0][0], seg[i][1][1] - seg[i][0][1]);
      for (let j = i + 1; j < seg.length; j++) if (segCross(seg[i][0], seg[i][1], seg[j][0], seg[j][1])) c += 4000;
      for (const id of ids) if (id !== seg[i][2] && id !== seg[i][3] && segHitsBox(seg[i][0], seg[i][1], P[id], 12)) c += 20000;
    }
    if (adaptive && area) c += area * (colX[cols - 1] + colW[cols - 1]) * (rowY[rows - 1] + rowH[rows - 1]) / 1000;
    return c;
  };
  let cur = cost(), best = cur, bestPos = { ...pos };
  const free = ids.filter((id) => !pinned[id]);
  for (let it = 0; it < iters; it++) {
    const T = 3000 * (1 - it / iters) + 1;
    const a = free[Math.floor(rnd() * free.length)];
    const cell = cells[Math.floor(rnd() * cells.length)];
    const other = ids.find((id) => pos[id][0] === cell[0] && pos[id][1] === cell[1]);
    if (other && pinned[other]) continue;
    const old = pos[a];
    pos[a] = cell; if (other) pos[other] = old;
    const nc = cost();
    if (nc <= cur || rnd() < Math.exp((cur - nc) / T)) { cur = nc; if (cur < best) { best = cur; bestPos = { ...pos }; } }
    else { pos[a] = old; if (other) pos[other] = cell; }
  }
  Object.assign(pos, bestPos); sizeGrid();
  return Object.fromEntries(ids.map((id) => [id, place(id, bestPos[id])]));
}

// Straight connector between two placed boxes; extra = draw.io style (arrows).
export function connect(d, a, b, style = "", label = "") {
  const A = d.nodes[a], Bb = d.nodes[b];
  const p = clip(A, center(Bb)), q = clip(Bb, center(A));
  return d.edge(a, b, [p, q], { endArrow: "none", endFill: 0, style: `endArrow=none;${style}`, label, kind: "assoc" });
}

// small text label placed near point (x,y), registered as a node for overlap checks
export function note(d, id, text, x, y, { size = FONT, align = "center" } = {}) {
  const w = Math.ceil(textW(text, size)) + 4, h = 14;
  d.vertex(id, text, x - (align === "center" ? w / 2 : 0), y - h / 2, w, h,
    `text;html=1;align=${align};verticalAlign=middle;fontSize=${size};fontFamily=Helvetica;labelBackgroundColor=none;spacing=0;`, "label");
  return id;
}

export { Diagram };
