import { Activity } from "./lib.mjs";

// AD-UC010 Process Bottle Exchange
// Lanes: primary actor (Staff) on the left, the supporting participant in the
// middle and the system on the right.
export default function () {
  const d = new Activity("AD-UC010", {
    title: "Process Bottle Exchange",
    pre: "Staff is signed in and assigned to a branch. At least one active bottled product exists.",
    post: "An exchange record exists for the branch with the reward quantity and the member, if identified; an audit log entry is stored.",
    lanes: ["Staff", "Store Customer", "KACoffee System"],
    laneWs: [300, 200, 290],
    rowH: 66,
  });
  const T = 0, K = 1, S = 2;
  d.start("s", K, 0);
  d.action("hand", "Hand over the returned bottles", K, 1, { w: 180 });
  d.action("open", "Open the bottle exchange screen", T, 1, { w: 210 });
  d.action("prod", "Display the eligible bottled reward products", S, 2, { w: 210, h: 50 });
  d.decision("mE", T, 2.95);
  d.action("enter", "Enter bottles, reward product and optional phone; submit", T, 3.9, { w: 210, h: 54 });
  d.action("check", "Check multiple of five, reward product and member", S, 4.9, { w: 250, h: 50 });
  d.decision("dV", S, 5.9);
  d.action("rec", "Calculate the reward quantity; record the exchange and an audit log entry", S, 6.9, { w: 230, h: 54 });
  d.action("show", "Display the recorded exchange", S, 8.05, { w: 210 });
  d.action("give", "Hand the reward products to the customer", T, 9.05, { w: 210, h: 50 });
  d.end("e", T, 10.05);

  d.flow("s", "hand");
  d.flow("hand", "open", "l", "r");
  d.flow("open", "prod", "b", "l");
  d.flow("prod", "mE", "b", "r");
  d.flow("mE", "enter");
  d.flow("enter", "check", "r", "t");
  d.flow("check", "dV");
  d.loop("dV", "mE", d.cx(T) - 125, "l", "l", { label: "[bottles, product\nor member invalid]", lx: -1, ox: -64, oy: -18 });
  d.flow("dV", "rec", "b", "t", { label: "[valid]", lx: -0.1, ox: 26 });
  d.flow("rec", "show");
  d.flow("show", "give", "b", "t");
  d.flow("give", "e");
  return d.finish(11.05);
}
