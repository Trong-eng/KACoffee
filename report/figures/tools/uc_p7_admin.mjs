import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P7 Branch and Staff Administration
export default () => ucDiagram({
  name: "UC-P7-Administration",
  title: "Branch and Staff Administration",
  box: { x: 150, y: 20, w: 300, h: 610 },
  ucs: [
    ["UC031", "UC031: Create Employee Account", 300, 85],
    ["UC032", "UC032: Update Employee Account", 300, 165],
    ["UC029", "UC029: Create Branch", 300, 260],
    ["UC030", "UC030: Update Branch", 300, 340],
    ["UC033", "UC033: Create Performance Target", 300, 420],
    ["UC034", "UC034: Update Performance Target", 300, 500],
    ["UC035", "UC035: Update System Settings", 300, 580],
  ],
  actors: [
    ["Manager", "Manager", 60, 125],
    ["Admin", "Admin", 545, 420],
  ],
  assoc: [["Manager", "UC031"], ["Manager", "UC032"],
    ["Admin", "UC029"], ["Admin", "UC030"], ["Admin", "UC033"], ["Admin", "UC034"], ["Admin", "UC035"]],
});
