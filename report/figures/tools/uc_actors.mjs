import { Diagram } from "./lib.mjs";

// Actors of KACoffee and their generalisation (child -> parent, hollow triangle).
// Every use case has exactly one primary actor; when several actors can perform
// the same use case, they inherit it from a common parent (course slides L04, 33-35).
export default function () {
  const d = new Diagram("UC-Actors");
  const st = (abs) => "shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=13;fontFamily=Helvetica;" + (abs ? "fontStyle=2;" : "");
  const fig = {};
  const actor = (id, label, cx, cy, abs = false) => {
    d.vertex(id, label, cx - 15, cy - 30, 30, 60, st(abs));
    const n = d.nodes[id]; n.g = { x: n.x, y: n.y, w: n.w, h: n.h };
    const lw = Math.max(30, label.length * 7.5); n.x = cx - lw / 2; n.w = lw; n.h += 20;
    fig[id] = { cx, cy };
  };
  actor("Visitor", "Visitor", 200, 50, true);
  actor("Guest", "Guest", 80, 170);
  actor("User", "User", 320, 170, true);
  actor("Customer", "Customer", 200, 290);
  actor("Employee", "Employee", 440, 290, true);
  actor("Staff", "Staff", 370, 410);
  actor("Shipper", "Shipper", 510, 410);
  actor("Manager", "Manager", 370, 530);
  actor("Admin", "Admin", 370, 650);
  const gen = (c, p) => d.edge(c, p, [[fig[c].cx, fig[c].cy - 32], [fig[p].cx, fig[p].cy + 57]],
    { endArrow: "block", endFill: 0, endSize: 14, kind: "gen" });
  gen("Guest", "Visitor");
  gen("User", "Visitor");
  gen("Customer", "User");
  gen("Employee", "User");
  gen("Staff", "Employee");
  gen("Shipper", "Employee");
  gen("Manager", "Staff");
  gen("Admin", "Manager");
  return d;
}
