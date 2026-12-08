import { Activity } from "./lib.mjs";

// AD-UC004 Create Discount Code
export default function () {
  const d = new Activity("AD-UC004", {
    title: "Create Discount Code",
    pre: "The Admin is signed in with the admin role. The membership ranks exist (needed to restrict a code by rank).",
    post: "A new active discount code exists with zero or more eligible ranks.",
    lanes: ["Admin", "KACoffee System"],
    laneWs: [330, 300],
    rowH: 66,
  });
  const A = 0, S = 1;
  d.start("s", A, 0);
  d.action("open", "Open the “Discount Codes” page", A, 1, { w: 210 });
  d.action("list", "Display the existing codes and the creation form with ranks", S, 1, { w: 210, h: 50 });
  d.decision("mE", A, 2);
  d.action("enter", "Enter the code, description, type, value and minimum order value", A, 2.9, { w: 256, h: 50 });
  d.decision("dR", A, 3.9);
  d.action("ranks", "Select the eligible ranks", A, 4.9, { w: 190 });
  d.decision("mR", A, 5.9);
  d.decision("dL", A, 6.8);
  d.end("eL", A, 6.8, { dx: 140 });
  d.action("sub", "Submit the form", A, 7.8);
  d.action("val", "Normalise the code, validate the fields and check uniqueness", S, 8.8, { w: 236, h: 50 });
  d.decision("dV", S, 9.8);
  d.action("save", "Save the active code with its rank links", S, 10.8, { w: 236 });
  d.action("done", "Show success, refresh the list and reset the form", S, 11.8, { w: 210, h: 50 });
  d.end("e", S, 12.8);

  const ax = d.cx(A);
  d.flow("s", "open");
  d.flow("open", "list", "r", "l");
  d.flow("list", "mE", "b", "r");
  d.flow("mE", "enter");
  d.flow("enter", "dR");
  d.flow("dR", "ranks", "b", "t", { label: "[restrict by rank]", lx: -0.1, ox: 56 });
  d.edge("dR", "mR", [d.port("dR", "r"), [ax + 120, d.port("dR", "r")[1]], [ax + 120, d.port("mR", "r")[1]], d.port("mR", "r")], { label: "[no rank]", lx: -0.75, oy: -10 });
  d.flow("ranks", "mR");
  d.flow("mR", "dL");
  d.flow("dL", "eL", "r", "l", { label: "[leave the page]", lx: 0, oy: -11 });
  d.flow("dL", "sub", "b", "t", { label: "[submit]", lx: -0.1, ox: 30 });
  d.flow("sub", "val", "r", "t");
  d.flow("val", "dV");
  d.loop("dV", "mE", ax - 145, "l", "l", { label: "[duplicate or\ninvalid]", lx: -1, ox: -50, oy: -18 });
  d.flow("dV", "save", "b", "t", { label: "[valid]", lx: -0.1, ox: 26 });
  d.flow("save", "done");
  d.flow("done", "e");
  return d.finish(13.8);
}
