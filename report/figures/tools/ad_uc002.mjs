import { Activity } from "./lib.mjs";

// AD-UC002 Place Online Order
// Every action with more than one incoming flow is preceded by a merge node.
// Rejections at steps 8-9 return to the step named in the use case table:
// E2 -> step 1 (cart), E3/E4 -> step 3 (branch), E5 -> step 5 (discount code).
export default function () {
  const d = new Activity("AD-UC002", {
    title: "Place Online Order",
    pre: "The Customer is signed in.",
    post: "An online order exists with status preparing and payment unpaid; no points are awarded yet.",
    lanes: ["Customer", "KACoffee System"],
    laneWs: [330, 330],
    rowH: 60,
  });
  const C = 0, S = 1;
  d.start("s", C, 0);
  d.decision("mS", C, 0.9);
  d.action("cart", "Review the cart and select “Checkout”", C, 1.8, { w: 190 });
  d.action("form", "Present branches, fulfilment methods and order summary", S, 1.8, { w: 200, h: 50 });
  d.decision("mB", C, 2.85);
  d.action("branch", "Select branch and fulfilment method; enter recipient", C, 3.75, { w: 190, h: 50 });
  d.decision("dF", C, 4.75);
  d.action("addr", "Enter the delivery address", C, 5.75, { w: 180 });
  d.decision("mF", C, 6.65);
  d.decision("mC", C, 7.5);
  d.decision("dD", C, 8.35);
  d.action("code", "Enter a discount code and request a preview", C, 9.5, { w: 210, h: 50 });
  d.action("val", "Validate the discount code (UC016)", S, 9.5, { w: 190 });
  d.decision("dV", S, 10.5);
  d.action("show", "Show the discount in the order summary", S, 11.5, { w: 190 });
  d.decision("mO", C, 12.45);
  d.action("conf", "Confirm the order", C, 13.3);
  d.action("check", "Check branch, products and delivery city; recalculate prices, code and fee", S, 14.3, { w: 250, h: 54 });
  d.decision("dA", S, 15.35);
  d.decision("dB", S, 16.35);
  d.decision("dC", S, 17.35);
  d.action("rec", "Record the order (online, preparing, unpaid); clear the cart and show its details", S, 18.4, { w: 250, h: 54 });
  d.end("e", S, 19.45);

  const gx = d.cx(C), sx = d.cx(S);
  d.flow("s", "mS");
  d.flow("mS", "cart");
  d.flow("cart", "form", "r", "l");
  d.flow("form", "mB", "b", "r");
  d.flow("mB", "branch");
  d.flow("branch", "dF");
  d.flow("dF", "addr", "b", "t", { label: "[delivery]", lx: -0.1, ox: 34 });
  d.edge("dF", "mF", [d.port("dF", "r"), [gx + 115, d.port("dF", "r")[1]], [gx + 115, d.port("mF", "r")[1]], d.port("mF", "r")], { label: "[pickup]", lx: -0.75, oy: -10 });
  d.flow("addr", "mF");
  d.flow("mF", "mC");
  d.flow("mC", "dD");
  d.flow("dD", "code", "b", "t", { label: "[has code]", lx: -0.1, ox: 36 });
  d.flow("code", "val", "r", "l");
  d.flow("val", "dV");
  d.loop("dV", "mC", sx + 125, "r", "r", { label: "[invalid code]", lx: -1, ox: 48, oy: -11 });
  d.flow("dV", "show", "b", "t", { label: "[valid]", lx: -0.1, ox: 26 });
  d.flow("show", "mO", "b", "r");
  d.loop("dD", "mO", gx - 110, "l", "l", { label: "[no code]", lx: -1, ox: -32, oy: -11 });
  d.flow("mO", "conf");
  d.flow("conf", "check", "r", "t");
  d.flow("check", "dA");
  d.flow("dA", "dB", "b", "t", { label: "[else]", lx: -0.1, ox: 22 });
  d.flow("dB", "dC", "b", "t", { label: "[else]", lx: -0.1, ox: 22 });
  d.flow("dC", "rec", "b", "t", { label: "[valid]", lx: -0.1, ox: 26 });
  d.loop("dA", "mC", gx - 123, "l", "l", { label: "[code no longer\nvalid]", lx: -1, ox: -56, oy: -18 });
  d.loop("dB", "mB", gx - 136, "l", "l", { label: "[branch or city\nnot accepted]", lx: -1, ox: -56, oy: -18 });
  d.loop("dC", "mS", gx - 149, "l", "l", { label: "[cart empty or\nproduct unavailable]", lx: -1, ox: -68, oy: -18 });
  d.flow("rec", "e");
  return d.finish(20.45);
}
