import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P1 Account (one primary actor per use case)
export default () => ucDiagram({
  name: "UC-P1-Account",
  title: "Account",
  box: { x: 150, y: 20, w: 300, h: 360 },
  ucs: [
    ["UC001", "UC001: Register as Customer", 300, 85],
    ["UC006", "UC006: Log In", 300, 170],
    ["UC007", "UC007: Log Out", 300, 255],
    ["UC011", "UC011: Update Profile", 300, 335],
  ],
  actors: [
    ["Guest", "Guest", 60, 85],
    ["Customer", "Customer", 60, 335],
    ["User", "User", 545, 212, true],
  ],
  assoc: [["Guest", "UC001"], ["User", "UC006"], ["User", "UC007"], ["Customer", "UC011"]],
});
