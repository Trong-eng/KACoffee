import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P8 Reporting and Monitoring
export default () => ucDiagram({
  name: "UC-P8-Reporting",
  title: "Reporting and Monitoring",
  box: { x: 150, y: 20, w: 300, h: 280 },
  ucs: [
    ["UC036", "UC036: View Business Dashboard", 300, 90],
    ["UC037", "UC037: View Audit Log", 300, 170],
    ["UC038", "UC038: View Bottle Exchange History", 300, 250],
  ],
  actors: [
    ["Manager", "Manager", 60, 130],
    ["Admin", "Admin", 545, 250],
  ],
  assoc: [["Manager", "UC036"], ["Manager", "UC037"], ["Admin", "UC038"]],
});
