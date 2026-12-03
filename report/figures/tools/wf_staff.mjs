// Wireframes of the staff (counter) and shipper screens
import { Wireframe, employeeBar, STAFF_MENU } from "./wflib.mjs";

const SB = 170;          // sidebar width
const X = SB + 16;       // content left
const CW = 760 - X - 16; // content width (558)

function staffFrame(name, title, active, h) {
  const wf = new Wireframe(name, { title, h });
  employeeBar(wf, "Staff Portal", "staff1 · Hoan Kiem");
  wf.sidebar(66, SB, STAFF_MENU, active, "STAFF MENU");
  return wf;
}

function pos() {
  const wf = staffFrame("WF-POSOrderScreen", "KACoffee Staff – New Order (POS)", 1, 750);
  wf.heading(X, 78, 300, "New Order (POS)", 18);
  wf.text(X + 300, 82, 60, "Source:", { h: 18, bold: true });
  wf.radio(X + 368, 82, ["In-store", "Phone"], 0, 16);
  // item selector
  let y = wf.panel(X, 112, CW, 120, "Add item (products available in store)");
  wf.select(X + 16, y, 196, "Product", "Vietnamese Milk Coffee");
  wf.select(X + 224, y, 96, "Size", "Medium");
  wf.select(X + 332, y, 100, "Ice", "Less ice");
  wf.select(X + 444, y, 98, "Sugar", "Normal");
  wf.radio(X + 16, y + 56, ["Takeaway", "Dine-in"], 0, 14);
  wf.text(X + 214, y + 56, 62, "Quantity", { h: 18 });
  wf.button(X + 280, y + 52, 26, "–", { h: 26 });
  wf.box(X + 310, y + 52, 40, 26, "1");
  wf.button(X + 354, y + 52, 26, "+", { h: 26 });
  wf.button(X + 432, y + 52, 110, "Add Item", { h: 26 });
  // line items
  wf.table(X, 244, [["Product", 166], ["Options", 196], ["Serving", 74], ["Qty", 44], ["Line total", 78]], [
    ["Vietnamese Milk Coffee", "Medium · Less ice · Normal sugar", "Takeaway", "2", "70,000"],
    ["Peach Orange Tea", "Large · Normal ice · Less sugar", "Takeaway", "1", "45,000"],
  ]);
  wf.text(X, 328, CW, "Running subtotal: VND 115,000", { bold: true, align: "right", h: 18 });
  // member lookup (UC021)
  y = wf.panel(X, 356, 272, 214, "Member (optional)");
  wf.input(X + 16, y, 160, "Member phone", "0987 654 321", { filled: true });
  wf.button(X + 184, y + 18, 72, "Look Up", { h: 26 });
  wf.text(X + 16, y + 58, 240, "Tran Thi B", { bold: true, h: 18 });
  wf.text(X + 16, y + 80, 240, "Rank: Gold  ·  Points: 420", { h: 18 });
  wf.text(X + 16, y + 110, 240, "Leave empty for a customer who is not a member.", { h: 34, size: 11, color: "#555555" });
  // recipient and fulfilment
  const RX = X + 286, RW = CW - 286;
  y = wf.panel(RX, 356, RW, 214, "Recipient and fulfilment");
  wf.radio(RX + 16, y, ["Pickup", "Delivery"], 0, 14);
  wf.input(RX + 16, y + 26, RW - 32, "Recipient name", "Tran Thi B", { filled: true });
  wf.input(RX + 16, y + 82, RW - 32, "Recipient phone", "0987 654 321", { filled: true });
  wf.text(RX + 16, y + 140, RW - 32, "Delivery shows address fields; the city must be Hanoi.", { h: 34, size: 11, color: "#555555" });
  // discount, total, confirm
  y = wf.panel(X, 582, CW, 108, "");
  wf.input(X + 16, 592, 160, "Discount code", "GOLD15", { filled: true });
  wf.text(X + 16, 644, 176, "Members only; checked when the order is confirmed.", { h: 34, size: 11, color: "#555555" });
  wf.text(X + 200, 610, 150, "Order note (optional)", { h: 16 });
  wf.box(X + 200, 628, 150, 26, "", {});
  wf.button(X + 366, 610, 80, "Cancel");
  wf.button(X + 454, 610, 88, "Confirm", { primary: true });
  wf.text(X + 366, 652, 176, "Total is calculated by the system", { h: 18, size: 11, color: "#555555" });
  // result after Confirm (UC003 step 12)
  wf.box(X, 702, CW, 30, "Order KA-0016 created (Preparing, unpaid): subtotal 115,000 · GOLD15 –17,250 · Total VND 97,750", { fill: "#f7f7f7", align: "left" });
  return wf;
}

function orderStatus() {
  const wf = staffFrame("WF-OrderStatusScreen", "KACoffee Staff – Order Status", 0, 450);
  wf.heading(X, 78, 400, "Branch Orders – Hoan Kiem", 18);
  wf.input(X, 112, 300, "", "Search by order no., name or phone");
  wf.select(X + 316, 112, 242, "", "All statuses");
  wf.table(X, 152, [["Order no.", 76], ["Source", 70], ["Method", 70], ["Customer", 106], ["Status", 80], ["Action", 156]], [
    ["KA-0015", "In-store", "Pickup", "Walk-in", "Ready", "[Complete]"],
    ["KA-0014", "Phone", "Delivery", "Tran Thi B", "Preparing", "[Ready] [Cancel]"],
    ["KA-0013", "Online", "Pickup", "Nguyen Van A", "Ready", "[Complete]"],
    ["KA-0012", "Online", "Delivery", "Nguyen Van A", "Ready", "Awaiting shipper"],
    ["KA-0010", "In-store", "Pickup", "Walk-in", "Completed", "–"],
  ]);
  wf.text(X, 320, CW, "Allowed actions: Preparing → Ready or Cancelled; Ready → Completed for pickup orders only. Delivery orders are completed by the shipper.", { h: 36, size: 11, color: "#555555" });
  wf.box(X, 370, CW, 30, "Order KA-0015 is now Ready. The walk-in customer is informed at the counter.", { fill: "#f7f7f7", align: "left" });
  return wf;
}

function bottleExchange() {
  const wf = staffFrame("WF-BottleExchangeScreen", "KACoffee Staff – Bottle Exchange", 2, 470);
  wf.heading(X, 78, 400, "Bottle Exchange", 18);
  let y = wf.panel(X, 112, 330, 330, "Record an exchange");
  y = wf.input(X + 16, y, 298, "Returned bottles (multiple of 5) *", "10", { filled: true }) + 12;
  y = wf.select(X + 16, y, 298, "Reward product *", "Cold Brew Bottle") + 12;
  y = wf.input(X + 16, y, 298, "Member phone (optional)", "0987 654 321", { filled: true }) + 12;
  y = wf.input(X + 16, y, 298, "Note (optional)", "Internal note") + 12;
  wf.text(X + 16, y, 298, "Reward quantity: 2 (one product per 5 bottles)", { bold: true, h: 18 });
  wf.button(X + 16, y + 28, 298, "Record Exchange", { primary: true });
  y = wf.panel(X + 346, 112, CW - 346, 200, "Eligible reward products");
  ["Cold Brew Bottle", "Milk Coffee Bottle", "Peach Tea Bottle"].forEach((p, i) =>
    wf.text(X + 362, y + i * 24, CW - 378, "• " + p, { h: 18 }));
  wf.text(X + 362, y + 82, CW - 378, "Active bottled products only.", { h: 18, size: 11, color: "#555555" });
  wf.box(X + 346, 324, CW - 346, 70, "Exchange recorded: 10 bottles → 2 × Cold Brew Bottle for Tran Thi B.", { fill: "#f7f7f7", align: "left" });
  return wf;
}

function shipper() {
  const wf = new Wireframe("WF-ShipperDeliveryScreen", { title: "KACoffee Shipper – My Deliveries", h: 560 });
  employeeBar(wf, "Shipper Portal", "shipper1 · Hoan Kiem");
  wf.heading(24, 78, 300, "My Deliveries", 18);
  wf.select(536, 80, 200, "", "All statuses");
  // card 1: assigned
  let y = wf.panel(24, 116, 712, 186, "KA-0012  ·  Assigned");
  wf.text(40, y, 330, "Recipient: Nguyen Van A  ·  0912 345 678", { h: 18 });
  wf.text(40, y + 22, 330, "Address: 15 Trang Tien, Hoan Kiem, Hanoi", { h: 18 });
  wf.text(40, y + 44, 330, "Items: 2 × Milk Coffee, 1 × Peach Tea, 1 × Cold Brew", { h: 18 });
  wf.text(40, y + 66, 330, "Collect on delivery: VND 167,600", { bold: true, h: 18 });
  wf.button(400, y, 150, "Confirm Pickup", { primary: true });
  wf.button(566, y, 150, "Start Delivery");
  wf.input(400, y + 44, 196, "Failure reason (required to fail)", "e.g. customer absent");
  wf.button(604, y + 62, 112, "Report Failed", { h: 26 });
  // card 2: delivering
  y = wf.panel(24, 314, 712, 186, "KA-0011  ·  Delivering");
  wf.text(40, y, 330, "Recipient: Le Van D  ·  0903 111 222", { h: 18 });
  wf.text(40, y + 22, 330, "Address: 8 Ly Thuong Kiet, Hoan Kiem, Hanoi", { h: 18 });
  wf.text(40, y + 44, 330, "Items: 1 × Salted Cream Coffee", { h: 18 });
  wf.text(40, y + 66, 330, "Collect on delivery: VND 55,000", { bold: true, h: 18 });
  wf.button(400, y, 316, "Confirm Delivered", { primary: true });
  wf.input(400, y + 44, 196, "Failure reason (required to fail)", "e.g. wrong address");
  wf.button(604, y + 62, 112, "Report Failed", { h: 26 });
  wf.text(24, 516, 712, "Only deliveries assigned to this shipper are listed; buttons follow the allowed status changes.", { h: 18, size: 11, color: "#555555" });
  return wf;
}

export default () => [pos(), orderStatus(), bottleExchange(), shipper()];
