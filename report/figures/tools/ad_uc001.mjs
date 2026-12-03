import { Activity } from "./lib.mjs";

// AD-UC001 Register as Customer
// lx value that puts an edge label `dist` pixels from the start of the polyline
const lxAt = (pts, dist) => {
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return 2 * dist / total - 1;
};
export default function () {
  const d = new Activity("AD-UC001", {
    title: "Register as Customer",
    pre: "The Guest is not signed in and is on the KACoffee website.",
    post: "One customer account exists at the New rank with zero points, and the customer is signed in.",
    lanes: ["Guest", "KACoffee System"],
    laneW: 290,
    rowH: 66,
  });
  const G = 0, S = 1;
  const gx = d.cx(G);
  d.start("s", G, 0);
  d.action("reg", "Select “Register”", G, 1);
  d.action("form", "Present the registration form", S, 1, { w: 180 });
  d.decision("m3", G, 2.25);
  d.action("fill", "Fill out the form", G, 3.1);
  d.decision("dL", G, 4.05);
  d.end("eA", G, 5.05);
  d.action("val", "Validate the required fields and their lengths", S, 5.05, { w: 210 });
  d.decision("d1", S, 6.05);
  d.action("phone", "Check that the phone number is not registered", S, 7.05, { w: 210, h: 48 });
  d.decision("d2", S, 8.05);
  d.decision("dG", G, 8.05);
  d.end("eB", G, 9.05);
  d.action("create", "Create the account (New rank, 0 points) and a welcome notification", S, 9.05, { w: 210, h: 52 });
  d.action("tok", "Issue access and refresh tokens", S, 10.05, { w: 190 });
  d.action("area", "Open the member area", S, 11.05);
  d.end("e", S, 12.05);

  d.flow("s", "reg");
  d.flow("reg", "form", "r", "l");
  d.flow("form", "m3", "b", "r");
  d.flow("m3", "fill");
  d.flow("fill", "dL");
  d.flow("dL", "val", "r", "t", { label: "[submit]", lx: -0.75, oy: -10 });
  d.flow("dL", "eA", "b", "t", { label: "[leave the form]", lx: -0.1, ox: 52 });
  d.flow("val", "d1");
  d.flow("d1", "phone", "b", "t", { label: "[valid]", lx: -0.2, ox: 28 });
  d.loop("d1", "m3", gx - 110, "l", "l", { label: "[invalid data]", lx: -1, ox: -50, oy: -11 });
  d.flow("phone", "d2");
  d.flow("d2", "create", "b", "t", { label: "[not registered]", lx: -0.2, ox: 52 });
  d.flow("d2", "dG", "l", "r", { label: "[duplicate phone]", lx: -0.47, oy: -11 });
  d.flow("dG", "eB", "b", "t", { label: "[sign in instead\n(UC006)]", lx: -0.1, ox: 54, oy: 6 });
  const pG = d.port("dG", "l"), pM = d.port("m3", "t");
  const back = [pG, [gx - 125, pG[1]], [gx - 125, pM[1] - 14], [pM[0], pM[1] - 14], pM];
  d.edge("dG", "m3", back, { label: "[enter another\nphone number]", lx: lxAt(back, 52), oy: -20 });
  d.flow("create", "tok");
  d.flow("tok", "area");
  d.flow("area", "e");
  return d.finish(13.05);
}
