import { Activity } from "./lib.mjs";

// AD-UC003 Create Staff-Assisted Order
// Lanes: primary actor (Staff) on the left, the supporting participant in the
// middle and the system on the right. Every action with more than one incoming
// flow is preceded by a merge node; rejections return to the steps of E2/E3.
export default function () {
  const d = new Activity("AD-UC003", {
    title: "Create Staff-Assisted Order",
    pre: "Staff is signed in and assigned to a branch.",
    post: "An in-store or phone order exists in the staff member's branch with status preparing and payment unpaid.",
    lanes: ["Staff", "Store Customer / Caller", "KACoffee System"],
    laneWs: [310, 200, 290],
    rowH: 58,
  });
  const T = 0, K = 1, S = 2;
  d.start("s", K, 0);
  d.action("tell", "Tell the staff member the order", K, 1, { w: 184 });
  d.action("pos", "Open the POS screen and select the order source", T, 1, { w: 220, h: 50 });
  d.action("prod", "Display the products available in store", S, 2, { w: 200 });
  d.decision("mI", T, 2.95);
  d.action("items", "Select products, quantities and drink options", T, 3.9, { w: 220, h: 50 });
  d.action("sub", "Update the line items and subtotal", S, 4.9, { w: 200 });
  d.decision("mM", T, 6.1);
  d.decision("dM", T, 6.95);
  d.action("phone", "Enter the member's phone number", T, 7.9, { w: 200 });
  d.action("look", "Look up the member (UC021)", S, 7.9, { w: 200 });
  d.decision("dF", S, 8.9);
  d.action("mem", "Display the member's rank and points", S, 9.9, { w: 200 });
  d.decision("mN", T, 10.75);
  d.decision("mR", T, 11.55);
  d.action("recip", "Enter recipient, fulfilment method and discount code", T, 12.5, { w: 200, h: 50 });
  d.decision("dX", T, 13.5);
  d.end("eX", T, 13.5, { dx: 105 });
  d.comment("n1", "Staff can also cancel at any earlier step (A1); nothing is recorded.", K, 12.5, { w: 170, h: 50 });
  d.action("conf", "Confirm the order", T, 14.45);
  d.action("val", "Validate products, delivery data, member and code (UC016); calculate the total", S, 15.45, { w: 230, h: 54 });
  d.decision("dA", S, 16.5);
  d.decision("dB", S, 17.5);
  d.action("rec", "Record the order in the staff member's branch (preparing, unpaid) and display it", S, 18.55, { w: 240, h: 54 });
  d.end("e", S, 19.6);

  const tx = d.cx(T), sx = d.cx(S);
  d.flow("s", "tell");
  d.flow("tell", "pos", "l", "r");
  d.flow("pos", "prod", "b", "l");
  d.flow("prod", "mI", "b", "r");
  d.flow("mI", "items");
  d.flow("items", "sub", "r", "t");
  d.flow("sub", "mM", "b", "t", { my: d.port("mM", "t")[1] - 14 });
  d.flow("mM", "dM");
  d.flow("dM", "phone", "b", "t", { label: "[member]", lx: -0.1, ox: 32 });
  d.flow("phone", "look", "r", "l");
  d.flow("look", "dF");
  d.loop("dF", "mM", sx + 125, "r", "r", { label: "[not found]", lx: -1, ox: 42, oy: -11 });
  d.flow("dF", "mem", "b", "t", { label: "[found]", lx: -0.1, ox: 26 });
  d.flow("mem", "mN", "b", "r");
  d.loop("dM", "mN", tx - 125, "l", "l", { label: "[not a member]", lx: -1, ox: -48, oy: -11 });
  d.flow("mN", "mR");
  d.flow("mR", "recip");
  d.flow("recip", "dX");
  d.flow("dX", "eX", "r", "l", { label: "[cancel]", lx: 0, oy: -11 });
  d.flow("dX", "conf", "b", "t", { label: "[confirm]", lx: -0.1, ox: 34 });
  d.flow("n1", "recip", "l", "r", { endArrow: "none", dashed: true });
  d.flow("conf", "val", "r", "t");
  d.flow("val", "dA");
  d.flow("dA", "dB", "b", "t", { label: "[else]", lx: -0.1, ox: 22 });
  d.flow("dB", "rec", "b", "t", { label: "[valid]", lx: -0.1, ox: 26 });
  d.loop("dA", "mR", tx - 125, "l", "l", { label: "[code or delivery\ndata rejected]", lx: -1, ox: -60, oy: -18 });
  d.loop("dB", "mI", tx - 142, "l", "l", { label: "[dine-in item in a\ndelivery order]", lx: -1, ox: -60, oy: -18 });
  d.flow("rec", "e");
  return d.finish(20.6);
}
