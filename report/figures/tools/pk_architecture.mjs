// 4.1.1 Package diagram: MVC architecture of KACoffee split between the
// front-end (browser) and the back-end (application server), with the database.
// The front-end holds the View and the client-side part of the Controller
// package (session and cart); every dependency points down or right.
import { Diagram } from "./lib.mjs";

const FOLDER = "shape=folder;tabWidth=80;tabHeight=20;tabPosition=left;html=1;whiteSpace=wrap;fontSize=24;fontStyle=1;fontFamily=Helvetica;verticalAlign=middle;spacingTop=18;";
const AREA = "rounded=1;arcSize=6;dashed=1;html=1;whiteSpace=wrap;fillColor=none;strokeColor=#000000;verticalAlign=top;align=right;spacingRight=10;spacingTop=6;fontSize=12;fontFamily=Helvetica;";
const TAG = "rounded=0;html=1;whiteSpace=wrap;fontSize=18;fontFamily=Helvetica;fillColor=#f8cecc;strokeColor=#b85450;";
const TEXT = "text;html=1;align=center;verticalAlign=middle;fontSize=18;fontFamily=Helvetica;spacing=0;";
const VIEW = "fillColor=#ffe6cc;strokeColor=#d79b00;", CTL = "fillColor=#dae8fc;strokeColor=#6c8ebf;";

export default () => {
  const d = new Diagram("PK-Architecture");
  // front-end: View and the client-side controllers (session, cart)
  d.vertex("fe", "", 20, 20, 580, 200, AREA, "container");
  d.vertex("feTag", "Front-end<br>(web browser)", 420, 30, 170, 52, TAG);
  d.vertex("view", "View", 50, 105, 190, 100, FOLDER + VIEW);
  d.vertex("cctl", "Controller<br><span style=\"font-weight:normal;font-size:19px\">(client side)</span>", 330, 105, 230, 100, FOLDER + CTL);

  // back-end: the server-side controllers and the Model
  d.vertex("be", "", 20, 290, 825, 200, AREA, "container");
  d.vertex("beTag", "Back-end<br>(application server)", 635, 300, 200, 52, TAG);
  d.vertex("ctl", "Controller", 50, 375, 510, 100, FOLDER + CTL);
  d.vertex("model", "Model", 630, 375, 190, 100, FOLDER + "fillColor=#e1d5e7;strokeColor=#9673a6;");

  d.vertex("db", "Database<br>(MySQL)", 960, 383, 130, 85,
    "shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;size=12;fontSize=18;fontFamily=Helvetica;fillColor=#f5f5f5;strokeColor=#666666;");

  const dep = { dashed: true, endArrow: "open", endFill: 0, endSize: 12, style: "strokeWidth=1.5;" };
  d.edge("view", "cctl", [[240, 155], [330, 155]], { ...dep });
  d.edge("view", "ctl", [[145, 205], [145, 375]], { ...dep });
  d.edge("cctl", "ctl", [[445, 205], [445, 375]], { ...dep });
  d.vertex("http", "HTTP requests (JSON)", 205, 241, 180, 22, TEXT, "label");
  d.edge("ctl", "model", [[560, 425], [630, 425]], { ...dep });
  d.edge("model", "db", [[820, 425], [960, 425]], { ...dep });
  d.vertex("sql", "SQL", 875, 395, 60, 22, TEXT, "label");
  return d;
};
