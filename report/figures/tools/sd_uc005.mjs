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
  });
  s.call("sh", "ui", "openDeliveries()");
  s.call("ui", "ctl", "listAssigned()");
  s.callRet("ctl", "del", "findByShipper(shipperId)", "deliveries");
  s.ret("ctl", "ui", "deliveries");
  s.ret("ui", "sh", "assigned deliveries");
  // A1: with no assigned delivery the shipper only sees the empty list.
  // The loop guard is tested before each pass; E1 (no longer assigned) and a
  // delivered or failed delivery end it, E2 lets the shipper choose again.
  s.opt("deliveries assigned", () => s.loop("delivery assigned to this shipper\nand not yet delivered or failed", () => {
    s.call("sh", "ui", "act(delivery, action, reason)");
    s.alt(
      ["action is failed and\nthe reason is empty", () => {
        s.ret("ui", "sh", "ask for a reason", { end: false });
      }],
      ["otherwise", () => {
        s.call("ui", "ctl", "updateDelivery(id, action, reason)");
        s.callRet("ctl", "del", "find(deliveryId)", "delivery");
        s.alt(
          ["not assigned to this shipper\nor action not allowed", () => {
            s.ret("ctl", "ui", "error: reason", { end: false });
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
