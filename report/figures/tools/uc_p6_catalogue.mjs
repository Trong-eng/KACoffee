import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P6 Catalogue and Promotions
const rows = [
  ["UC004", "UC004: Create Discount Code"],
  ["UC022", "UC022: Update Discount Code"],
  ["UC023", "UC023: Create Product"],
  ["UC024", "UC024: Update Product"],
  ["UC025", "UC025: Delete Product"],
  ["UC026", "UC026: Create Category"],
  ["UC027", "UC027: Update Category"],
  ["UC028", "UC028: Delete Category"],
];
export default () => ucDiagram({
  name: "UC-P6-Catalogue",
  title: "Catalogue and Promotions",
  box: { x: 20, y: 20, w: 300, h: 690 },
  ucs: rows.map(([id, label], i) => [id, label, 170, 85 + i * 80]),
  actors: [["Admin", "Admin", 470, 365]],
  assoc: rows.map(([id]) => ["Admin", id]),
});
