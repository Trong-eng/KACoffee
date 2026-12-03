// 4.1.2.2 / 4.1.2.3 Detailed package diagrams of the View and Controller packages.
// Each package is split into sub-packages (folders) by user group or business
// area, and drawn on two figures so that the text stays readable on paper.
import { Diagram, classBox, classSize } from "./clslib.mjs";
import { VIEW, CONTROL, VIEW_GROUPS, CONTROL_GROUPS } from "./design_classes.mjs";

const MAXW = 880, GAP = 16, PAD = 14, TAB = 32;
const strip = (s) => s.replace(/\\_/g, "_").replace(/\$\\times\$/g, "x").replace(/\$\\rightarrow\$/g, "->");
const umlClass = (name, c) => ({
  name,
  attrs: c.attrs.map(([n, t]) => `- ${n}: ${strip(t)}`),
  methods: c.methods.map(([sig, , out, acc]) => `${acc === "public" ? "+" : "-"} ${sig}${out === "None" ? "" : ": " + strip(out)}`),
});

function packageDiagram(name, classes, groups, groupKeys, maxW = MAXW) {
  const d = new Diagram(name);
  let y = 10;
  for (const g of groupKeys) {
    const members = Object.entries(classes).filter(([, c]) => c.group === g).map(([n, c]) => umlClass(n, c));
    // shelf packing inside the folder
    let x = PAD, rowY = TAB + PAD, rowH = 0, maxX = 0;
    const placed = [];
    for (const c of members) {
      const s = classSize(c);
      if (x + s.w > maxW - PAD && x > PAD) { x = PAD; rowY += rowH + GAP; rowH = 0; }
      placed.push([c, x, rowY, s]);
      x += s.w + GAP; rowH = Math.max(rowH, s.h); maxX = Math.max(maxX, x);
    }
    const fh = rowY + rowH + PAD, fw = Math.max(maxX - GAP + PAD, 260);
    const fid = `pkg_${g}`;
    d.cells.push(`<mxCell id="${fid}" value="${groups[g]}" style="shape=folder;tabWidth=${Math.min(fw - 10, groups[g].length * 7 + 30)};tabHeight=${TAB - 6};tabPosition=left;html=1;whiteSpace=wrap;align=left;verticalAlign=top;spacingLeft=8;spacingTop=0;fontSize=12;fontStyle=1;fontFamily=Helvetica;fillColor=#ffffff;" vertex="1" parent="1">` +
      `<mxGeometry x="10" y="${y}" width="${fw}" height="${fh}" as="geometry"/></mxCell>`);
    d.nodes[fid] = { x: 10, y, w: fw, h: fh, kind: "container", label: groups[g] };
    for (const [c, cx, cy, s] of placed) classBox(d, c.name, c, 10 + cx, y + cy, s.w, s.h);
    y += fh + 24;
  }
  return d;
}

export default () => [
  // a narrower shelf makes CD-View-1 taller, so its text is larger at full text width
  packageDiagram("CD-View-1", VIEW, VIEW_GROUPS, ["public", "customer"], 700),
  packageDiagram("CD-View-2", VIEW, VIEW_GROUPS, ["staff", "shipper", "admin"]),
  packageDiagram("CD-Control-1", CONTROL, CONTROL_GROUPS, ["account", "ordering", "membership"]),
  packageDiagram("CD-Control-2", CONTROL, CONTROL_GROUPS, ["store", "delivery", "admin"]),
];
