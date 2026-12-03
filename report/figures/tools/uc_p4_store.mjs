import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P4 Store Operations
export default () => ucDiagram({
  name: "UC-P4-StoreOperations",
  title: "Store Operations",
  box: { x: 20, y: 20, w: 620, h: 340 },
  ucs: [
    ["UC016", "UC016: Apply Discount Code", 140, 85],
    ["UC021", "UC021: Look Up Member", 140, 185],
    ["UC003", "UC003: Create Staff-Assisted Order", 480, 135, { ep: ["Look Up Member", "Apply Discount Code"] }],
    ["UC008", "UC008: Update Store Order Status", 480, 230],
    ["UC010", "UC010: Process Bottle Exchange", 480, 315],
  ],
  actors: [["Staff", "Staff", 730, 225]],
  assoc: [["Staff", "UC003"], ["Staff", "UC008"], ["Staff", "UC010"]],
  ext: [["UC016", "UC003"], ["UC021", "UC003"]],
});
