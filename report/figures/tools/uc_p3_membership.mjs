import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P3 Membership
export default () => ucDiagram({
  name: "UC-P3-Membership",
  title: "Membership",
  box: { x: 150, y: 20, w: 300, h: 200 },
  ucs: [
    ["UC019", "UC019: View Membership and Points", 300, 90],
    ["UC020", "UC020: View Notifications", 300, 170],
  ],
  actors: [["Customer", "Customer", 60, 130]],
  assoc: [["Customer", "UC019"], ["Customer", "UC020"]],
});
