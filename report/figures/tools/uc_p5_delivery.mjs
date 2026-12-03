import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P5 Delivery
export default () => ucDiagram({
  name: "UC-P5-Delivery",
  title: "Delivery",
  box: { x: 150, y: 20, w: 300, h: 200 },
  ucs: [
    ["UC009", "UC009: Assign Delivery", 300, 90],
    ["UC005", "UC005: Update Delivery Status", 300, 170],
  ],
  actors: [
    ["Manager", "Manager", 60, 90],
    ["Shipper", "Shipper", 540, 170],
  ],
  assoc: [["Manager", "UC009"], ["Shipper", "UC005"]],
});
