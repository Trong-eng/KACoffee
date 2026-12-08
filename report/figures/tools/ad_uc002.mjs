import { Activity, ST } from "./lib.mjs";

// AD-UC002 Place Online Order
// Rows are given in pixels (rowH = 1) to keep the diagram compact.
// Every action with more than one incoming flow is preceded by one merge node.
// The checks follow the use case table: step 8 (cart and products E2, branch
// and delivery city E3/E4) before step 9 (discount code re-validation E5).
// Rejections return to the step named in the table:
// E2 -> step 1 (cart), E3/E4 -> step 3 (branch), E1/E5 -> step 5 (discount code).
export default function () {
  const d = new Activity("AD-UC002", {
    title: "Place Online Order",
    pre: "The Customer is signed in.",
    post: "An online order exists with status preparing and payment unpaid; no points are awarded yet.",
    lanes: ["Customer", "KACoffee System"],
    laneWs: [350, 350],
    rowH: 1,
  });
  const C = 0, S = 1;
  const gx = d.cx(C), sx = d.cx(S);
  d.start("s", C, 0);
  d.decision("mS", C, 51);
  d.action("cart", "Review the cart and select “Checkout”", C, 111, { w: 190 });
  d.action("form", "Present branches, fulfilment methods and order summary", S, 111, { w: 210, h: 50 });
  d.decision("mB", C, 171);
  d.action("branch", "Select branch and fulfilment method; enter recipient", C, 234, { w: 200, h: 50 });
  d.decision("dF", C, 297);
  d.action("addr", "Enter the delivery address", C, 359, { w: 180 });
  // one merge for the address, the pickup bypass and both code rejections;
  // a larger diamond so that two flows can enter from the right
  const mz = 48;
  d.vertex("mC", "", gx - mz / 2, d.cy(423) - mz / 2, mz, mz, ST.decision);
  d.decision("dD", C, 485);
  d.action("code", "Enter a discount code and request a preview", C, 550, { w: 210, h: 50 });
  d.action("val", "Validate the code (UC016) and show the result in the order summary", S, 550, { w: 230, h: 54 });
  d.decision("dV", S, 617);
  d.decision("mO", C, 677);
  d.action("conf", "Confirm the order", C, 737);
  d.action("chk", "Check the cart, branch, products and delivery city", S, 737, { w: 230, h: 50 });
  d.decision("dA", S, 800);
  d.action("calc", "Recalculate prices, re-validate the code and add the delivery fee", S, 866, { w: 230, h: 50 });
  d.decision("dC", S, 929);
  d.action("rec", "Record the order (online, preparing, unpaid); clear the cart and show its details", S, 996, { w: 250, h: 54 });
  d.end("e", S, 1056);

  d.flow("s", "mS");
  d.flow("mS", "cart");
  d.flow("cart", "form", "r", "l");
  d.flow("form", "mB", "b", "r");
  d.flow("mB", "branch");
  d.flow("branch", "dF");
  d.flow("dF", "addr", "b", "t", { label: "[delivery]", lx: -0.1, ox: 34 });
  // pickup bypass enters the upper-right facet of the merge
  const m = d.nodes.mC, facet = [m.x + 0.75 * m.w, m.y + 0.25 * m.h];
  d.edge("dF", "mC", [d.port("dF", "r"), [gx + 120, d.port("dF", "r")[1]], [gx + 120, facet[1]], facet], { label: "[pickup]", lx: -0.8, oy: -10 });
  d.flow("addr", "mC");
  d.flow("mC", "dD");
  d.flow("dD", "code", "b", "t", { label: "[has code]", lx: -0.1, ox: 36 });
  d.flow("code", "val", "r", "l");
  d.flow("val", "dV");
  d.loop("dV", "mC", sx + 125, "r", "r", { label: "[invalid code]", lx: -1, ox: 48, oy: -11 });
  d.flow("dV", "mO", "b", "r", { label: "[valid]", lx: -0.95, ox: 28, oy: 4 });
  d.loop("dD", "mO", gx - 112, "l", "l", { label: "[no code]", lx: -1, ox: -32, oy: -11 });
  d.flow("mO", "conf");
  d.flow("conf", "chk", "r", "l");
  d.flow("chk", "dA");
  // step 8 rejections: E2 back to the cart (around the right), E3/E4 back to the branch
  d.edge("dA", "mS", [d.port("dA", "r"), [sx + 150, d.port("dA", "r")[1]], [sx + 150, d.port("mS", "r")[1]], d.port("mS", "r")],
    { label: "[cart empty or\nproduct unavailable]", lx: -1, ox: 66, oy: -18 });
  d.loop("dA", "mB", gx - 145, "l", "l", { label: "[branch or city\nnot accepted]", lx: -1, ox: -56, oy: -18 });
  d.flow("dA", "calc", "b", "t", { label: "[accepted]", lx: -0.1, ox: 36 });
  // step 9 rejection: E5 back to the discount code
  d.flow("calc", "dC");
  d.loop("dC", "mC", gx - 128, "l", "l", { label: "[code no longer\nvalid]", lx: -1, ox: -56, oy: -18 });
  d.flow("dC", "rec", "b", "t", { label: "[valid]", lx: -0.1, ox: 26 });
  d.flow("rec", "e");
  return d.finish(1035);
}
