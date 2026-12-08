import { Sequence } from "./seq.mjs";

// SD-UC005 Update Delivery Status
export default function () {
  const s = new Sequence("SD-UC005", {
    title: "UC005",
    parts: [
      { id: "sh", kind: "actor", name: "Shipper" },
      { id: "ui", kind: "boundary", name: "ShipperDeliveryScreen" },
      { id: "ctl", kind: "control", name: "DeliveryStatusController" },
      { id: "del", kind: "entity", name: "Delivery" },
      { id: "ord", kind: "entity", name: "Order" },
      { id: "ntf", kind: "entity", name: "Notification" },
      { id: "aud", kind: "entity", name: "AuditLog" },
    ],
    gaps: 60,
    compact: true,
    alignGuards: true,
  });
  s.call("sh", "ui", "openDeliveries()");
  s.call("ui", "ctl", "listAssigned()");
  s.callRet("ctl", "del", "findByShipper(shipperId)", "deliveries");
  s.ret("ctl", "ui", "deliveries");
  s.ret("ui", "sh", "assigned deliveries");
  // A1: with no assigned delivery the shipper only sees the empty list.
  // The loop guard is tested before each pass; a delivered or failed delivery
  // ends it, E1 (not assigned) breaks out of it and ends the use case, and
  // E2 lets the shipper choose another action.
  s.opt("deliveries assigned", () => s.loop("an assigned delivery is not\nyet delivered or failed", () => {
    s.call("sh", "ui", "act(delivery, action, reason)");
    s.alt(
      ["action is failed and\nthe reason is empty", () => {
        s.ret("ui", "sh", "ask for a reason", { end: false });
      }],
      ["else", () => {
        s.call("ui", "ctl", "updateDelivery(id, action, reason)");
        s.callRet("ctl", "del", "find(deliveryId)", "delivery");
        s.brk("not assigned to this shipper", () => {
          s.ret("ctl", "ui", "error: access denied", { end: false });
          s.ret("ui", "sh", "show error", { end: false });
        });
        s.alt(
          ["action not allowed\nfrom the current status", () => {
            s.ret("ctl", "ui", "error: invalid action", { end: false });
            s.ret("ui", "sh", "show error", { end: false });
          }],
          ["action allowed", () => {
            s.alt(
              ["pickup or start", () => s.callRet("ctl", "del", "setStatus(next)", "updated")],
              ["delivered", () => {
                s.callRet("ctl", "del", "setStatus(delivered)", "updated");
                s.callRet("ctl", "ord", "complete()", "completed, paid");
                s.refCall("ctl", "Award Loyalty\nPoints", ["ord", "ntf"], "awardPoints(order)", "done");
                s.callRet("ctl", "aud", "record(deliveryCompleted)", "entry");
              }],
              ["failed", () => {
                s.callRet("ctl", "del", "setFailed(reason)", "updated");
                s.opt("order has a member", () => s.callRet("ctl", "ntf", "createDeliveryFailed(order)", "notification"));
                s.callRet("ctl", "aud", "record(deliveryFailed)", "entry");
              }],
            );
            s.callRet("ctl", "del", "addStatusHistory(change)", "history");
            s.ret("ctl", "ui", "updated delivery");
            s.ret("ui", "sh", "updated delivery");
          }],
        );
      }],
    );
  }));
  return s.finish();
}
