// 4.3.1 Entity-relationship diagrams of the KACoffee database, in crow's foot
// notation, split into three subject areas so that every column stays readable.
// Tables of another area that a foreign key points to are drawn as dashed boxes
// with the name only. Columns and keys come from schema.json.
import fs from "node:fs";
import path from "node:path";
import { FIG_DIR } from "./lib.mjs";
import { Diagram, erTable, erSize, gridLayout } from "./clslib.mjs";
import { textW } from "./seq.mjs";

const schema = JSON.parse(fs.readFileSync(path.join(FIG_DIR, "tools", "schema.json"), "utf8"));
const T = Object.fromEntries(schema.map((t) => [t.table, t]));

export const AREAS = [
  { name: "ER-Customers", title: "Customers, membership and discounts",
    tables: ["customers", "membership_ranks", "customer_point_ledger", "customer_notifications", "refresh_tokens",
      "discounts", "discount_rank_eligibilities", "customer_discount_usages"], cols: 3, rows: 4, seed: 3 },
  { name: "ER-Orders", title: "Catalogue, orders and deliveries",
    tables: ["categories", "products", "orders", "order_items", "order_status_history", "deliveries", "delivery_status_history"],
    cols: 3, rows: 4, seed: 12 },
  { name: "ER-Administration", title: "Branches, employees and administration",
    tables: ["branches", "roles", "employees", "bottle_exchange_records", "branch_target_policies", "role_target_policies",
      "audit_logs", "system_settings"], cols: 4, rows: 3, seed: 9 },
];

// Compositions drawn 1..* in CD-Model: an order has at least one line and one
// status entry, a delivery at least one status entry (written when it is created).
const ONE_OR_MANY = new Set(["order_items.order_id", "order_status_history.order_id", "delivery_status_history.delivery_id"]);

function areaDiagram({ name, tables, cols, rows, seed }) {
  const d = new Diagram(name);
  // foreign keys of the area's tables; targets outside the area become stubs
  const links = [];
  for (const t of tables) for (const c of T[t].columns) if (c.fk) links.push({ from: t, to: c.fk.split(".")[0], col: c });
  const stubs = [...new Set(links.map((l) => l.to).filter((t) => !tables.includes(t)))];
  const boxes = {};
  for (const t of tables) boxes[t] = erSize(T[t]);
  for (const t of stubs) boxes[t] = { w: Math.ceil(textW(t, 12) + 30), h: 36 };
  const pos = gridLayout(boxes, links.map((l) => [l.from, l.to]), {
    cols, rows: rows + 1, adaptive: true, gapX: 90, gapY: 70, iters: 60000, seed, area: 0.02,
  });
  for (const t of tables) erTable(d, t, T[t], pos[t].x + 10, pos[t].y + 10, pos[t].w, pos[t].h);
  for (const t of stubs) erTable(d, t, { table: t }, pos[t].x + 10, pos[t].y + 10, pos[t].w, pos[t].h, { stub: true });
  for (const l of links) {
    // child end: many (or zero-or-one for a unique key); parent end: one (zero-or-one if the key is optional)
    const child = l.col.unique ? "ERzeroToOne" : ONE_OR_MANY.has(`${l.from}.${l.col.name}`) ? "ERoneToMany" : "ERzeroToMany";
    const parent = l.col.nullable ? "ERzeroToOne" : "ERmandOne";
    const pts = route(d, l.from, l.to);
    d.edge(l.from, l.to, pts, { endArrow: "none", endFill: 0, kind: "assoc",
      style: `startArrow=${child};startFill=0;startSize=14;endArrow=${parent};endFill=0;endSize=14;` });
  }
  return d;
}

// Orthogonal connector that leaves and enters the boxes at right angles, so that
// the crow's feet sit straight on a side: a straight segment when the boxes
// overlap horizontally or vertically, otherwise an L-shaped route through free space.
function route(d, a, b) {
  const A = d.nodes[a], B = d.nodes[b];
  const cx = (n) => n.x + n.w / 2, cy = (n) => n.y + n.h / 2;
  const others = Object.entries(d.nodes).filter(([id, n]) => id !== a && id !== b && n.kind !== "label").map(([, n]) => n);
  const hit = (pts) => pts.slice(1).some((q, i) => others.some((n) => segHits(pts[i], q, n, 10)))
    || d.edges.some((e) => e.pts.slice(1).some((q, i) => pts.slice(1).some((r, j) => overlapSeg(e.pts[i], q, pts[j], r))))
    // two crow's feet must not share a port
    || d.edges.some((e) => [e.pts[0], e.pts[e.pts.length - 1]].some((p) => [pts[0], pts[pts.length - 1]].some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 26)));
  const ox = [Math.max(A.x, B.x), Math.min(A.x + A.w, B.x + B.w)], oy = [Math.max(A.y, B.y), Math.min(A.y + A.h, B.y + B.h)];
  const right = cx(B) > cx(A), down = cy(B) > cy(A);
  // straight connector when the boxes overlap horizontally or vertically
  for (const o of [0, 30, -30, 60, -60]) {
    const x = (ox[0] + ox[1]) / 2 + o, y = (oy[0] + oy[1]) / 2 + o;
    if (ox[1] - ox[0] >= 30 && x > ox[0] + 12 && x < ox[1] - 12) {
      const p = [[x, down ? A.y + A.h : A.y], [x, down ? B.y : B.y + B.h]];
      if (!hit(p)) return p;
    }
    if (oy[1] - oy[0] >= 24 && y > oy[0] + 10 && y < oy[1] - 10) {
      const p = [[right ? A.x + A.w : A.x, y], [right ? B.x : B.x + B.w, y]];
      if (!hit(p)) return p;
    }
  }
  const gx = right ? (A.x + A.w + B.x) / 2 : (B.x + B.w + A.x) / 2;
  const gy = down ? (A.y + A.h + B.y) / 2 : (B.y + B.h + A.y) / 2;
  // the ports may move along a side (away from the corners) to avoid other boxes and connectors
  const offs = [0, 30, -30, 60, -60, 90, -90, 120, -120];
  const inY = (n, y) => y > n.y + 18 && y < n.y + n.h - 12, inX = (n, x) => x > n.x + 18 && x < n.x + n.w - 18;
  const cands = [];
  for (const oa of offs) for (const ob of offs) {
    const yA = cy(A) + oa, xA = cx(A) + oa, yB = cy(B) + ob, xB = cx(B) + ob;
    // L1: horizontal out of A's side, vertical into B's top or bottom
    if (inY(A, yA) && inX(B, xB)) cands.push([Math.abs(oa) + Math.abs(ob), [[right ? A.x + A.w : A.x, yA], [xB, yA], [xB, down ? B.y : B.y + B.h]]]);
    // L2: vertical out of A's top or bottom, horizontal into B's side
    if (inX(A, xA) && inY(B, yB)) cands.push([Math.abs(oa) + Math.abs(ob), [[xA, down ? A.y + A.h : A.y], [xA, yB], [right ? B.x : B.x + B.w, yB]]]);
    // Z routes: side to side through the gap between the boxes, or top/bottom to top/bottom
    if (inY(A, yA) && inY(B, yB)) cands.push([Math.abs(oa) + Math.abs(ob) + 1, [[right ? A.x + A.w : A.x, yA], [gx, yA], [gx, yB], [right ? B.x : B.x + B.w, yB]]]);
    if (inX(A, xA) && inX(B, xB)) cands.push([Math.abs(oa) + Math.abs(ob) + 1, [[xA, down ? A.y + A.h : A.y], [xA, gy], [xB, gy], [xB, down ? B.y : B.y + B.h]]]);
  }
  cands.sort((p, q) => p[0] - q[0]);
  const ok = cands.find(([, p]) => !hit(p));
  if (!ok) throw new Error(`no orthogonal route ${a} -> ${b}: ${JSON.stringify([A, B, d.edges.map((e) => [e.src, e.dst, e.pts])])}`);
  return ok[1];
}
function segHits(p, q, b, m) {
  for (let t = 0; t <= 1; t += 0.02) {
    const x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t;
    if (x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m) return true;
  }
  return false;
}
// two axis-parallel segments lying on top of each other
function overlapSeg(p, q, r, s) {
  if (p[0] === q[0] && r[0] === s[0] && Math.abs(p[0] - r[0]) < 8)
    return Math.min(Math.max(p[1], q[1]), Math.max(r[1], s[1])) > Math.max(Math.min(p[1], q[1]), Math.min(r[1], s[1]));
  if (p[1] === q[1] && r[1] === s[1] && Math.abs(p[1] - r[1]) < 8)
    return Math.min(Math.max(p[0], q[0]), Math.max(r[0], s[0])) > Math.max(Math.min(p[0], q[0]), Math.min(r[0], s[0]));
  return false;
}

export default () => AREAS.map(areaDiagram);
