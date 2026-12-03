// 4.1.1 Package diagram: MVC architecture of KACoffee split between the
// front-end (browser) and the back-end (application server), with the database.
import { Diagram } from "./lib.mjs";

const FOLDER = "shape=folder;tabWidth=80;tabHeight=20;tabPosition=left;html=1;whiteSpace=wrap;fontSize=14;fontStyle=1;fontFamily=Helvetica;verticalAlign=middle;spacingTop=18;";
const AREA = "rounded=1;arcSize=6;dashed=1;html=1;whiteSpace=wrap;fillColor=none;strokeColor=#000000;verticalAlign=top;align=right;spacingRight=10;spacingTop=6;fontSize=12;fontFamily=Helvetica;";
const TAG = "rounded=0;html=1;whiteSpace=wrap;fontSize=12;fontFamily=Helvetica;";

export default () => {
  const d = new Diagram("PK-Architecture");
  const W = 460;
  d.vertex("fe", "", 20, 20, W, 170, AREA, "container");
  d.vertex("feTag", "Front-end<br>(web browser)", W - 120, 34, 120, 40, TAG + "fillColor=#f8cecc;strokeColor=#b85450;");
  d.vertex("view", "View", 110, 70, 180, 90, FOLDER + "fillColor=#ffe6cc;strokeColor=#d79b00;");

  d.vertex("be", "", 20, 250, W, 320, AREA, "container");
  d.vertex("beTag", "Back-end<br>(application server)", W - 145, 264, 145, 40, TAG + "fillColor=#f8cecc;strokeColor=#b85450;");
  d.vertex("ctl", "Controller", 110, 300, 180, 90, FOLDER + "fillColor=#dae8fc;strokeColor=#6c8ebf;");
  d.vertex("model", "Model", 110, 460, 180, 90, FOLDER + "fillColor=#e1d5e7;strokeColor=#9673a6;");

  d.vertex("db", "Database<br>(MySQL)", 140, 630, 120, 80,
    "shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;size=12;fontSize=13;fontFamily=Helvetica;fillColor=#f5f5f5;strokeColor=#666666;");

  const dep = { dashed: true, endArrow: "open", endFill: 0, endSize: 10 };
  d.edge("view", "ctl", [[200, 160], [200, 300]], { ...dep, label: "HTTP requests\n(JSON)", ox: 52 });
  d.edge("ctl", "model", [[200, 390], [200, 460]], { ...dep });
  d.edge("model", "db", [[200, 550], [200, 630]], { ...dep, label: "SQL", ox: 20 });
  return d;
};
