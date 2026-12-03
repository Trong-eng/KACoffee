// 4.3.1 Entity-relationship diagrams of the KACoffee database, in crow's foot
// notation, split into three subject areas so that every column stays readable.
// Tables of another area that a foreign key points to are drawn as dashed boxes
// with the name only. Columns and keys come from schema.json.
import fs from "node:fs";
import path from "node:path";
import { FIG_DIR } from "./lib.mjs";
import { Diagram, erTable, erSize, gridLayout, connect } from "./clslib.mjs";
import { textW } from "./seq.mjs";

const schema = JSON.parse(fs.readFileSync(path.join(FIG_DIR, "tools", "schema.json"), "utf8"));
const T = Object.fromEntries(schema.map((t) => [t.table, t]));

export const AREAS = [
  { name: "ER-Customers", title: "Customers, membership and discounts",
    tables: ["customers", "membership_ranks", "customer_point_ledger", "customer_notifications", "refresh_tokens",
      "discounts", "discount_rank_eligibilities", "customer_discount_usages"], cols: 3, rows: 4, seed: 3 },
  { name: "ER-Orders", title: "Catalogue, orders and deliveries",
    tables: ["categories", "products", "orders", "order_items", "order_status_history", "deliveries", "delivery_status_history"],
    cols: 4, rows: 3, seed: 4 },
  { name: "ER-Administration", title: "Branches, employees and administration",
    tables: ["branches", "roles", "employees", "bottle_exchange_records", "branch_target_policies", "role_target_policies",
      "audit_logs", "system_settings"], cols: 4, rows: 3, seed: 2 },
];

function areaDiagram({ name, tables, cols, rows, seed }) {
  const d = new Diagram(name);
  // foreign keys of the area's tables; targets outside the area become stubs
  const links = [];
  for (const t of tables) for (const c of T[t].columns) if (c.fk) links.push({ from: t, to: c.fk.split(".")[0], col: c });
  const stubs = [...new Set(links.map((l) => l.to).filter((t) => !tables.includes(t)))];
  const boxes = {};
  for (const t of tables) boxes[t] = erSize(T[t]);
  for (const t of stubs) boxes[t] = { w: Math.ceil(textW(t, 12) + 30), h: 30 };
  const pos = gridLayout(boxes, links.map((l) => [l.from, l.to]), {
    cols, rows: rows + 1, adaptive: true, gapX: 90, gapY: 70, iters: 60000, seed, area: 0.02,
  });
  for (const t of tables) erTable(d, t, T[t], pos[t].x + 10, pos[t].y + 10, pos[t].w, pos[t].h);
  for (const t of stubs) erTable(d, t, { table: t }, pos[t].x + 10, pos[t].y + 10, pos[t].w, pos[t].h, { stub: true });
  for (const l of links) {
    // child end: many (or zero-or-one for a unique key); parent end: one (zero-or-one if the key is optional)
    const child = l.col.unique ? "ERzeroToOne" : "ERzeroToMany";
    const parent = l.col.nullable ? "ERzeroToOne" : "ERmandOne";
    connect(d, l.from, l.to, `startArrow=${child};startFill=0;startSize=14;endArrow=${parent};endFill=0;endSize=14;`);
  }
  return d;
}

export default () => AREAS.map(areaDiagram);
