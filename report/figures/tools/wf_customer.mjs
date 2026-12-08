// Wireframes of the signed-in customer screens
import { Wireframe, customerBar, FILL } from "./wflib.mjs";

// label on the left, value right-aligned
function kv(wf, x, y, w, k, v, o = {}) {
  wf.text(x, y, w * 0.58, k, { h: 18, bold: o.bold, size: o.size });
  wf.text(x + w * 0.58, y, w * 0.42, v, { h: 18, bold: o.bold, align: "right", size: o.size });
  return y + 22;
}

// left account menu of the customer area
function accountMenu(wf, active, h) {
  wf.panel(24, 86, 176, h, "My Account");
  ["My Profile", "Membership & Points", "My Orders"].forEach((it, i) => {
    if (i === active) wf.box(32, 116 + i * 32, 160, 26, "", { fill: FILL, stroke: FILL, kind: "container" });
    wf.text(42, 120 + i * 32, 146, it, { h: 18, bold: i === active });
  });
}

function checkout() {
  const wf = new Wireframe("WF-CheckoutPage", { title: "KACoffee – Checkout", h: 600 });
  customerBar(wf, -1);
  wf.heading(24, 78, 400, "Checkout", 18);
  // left column: order form
  let y = wf.panel(24, 112, 446, 128, "Where and how");
  wf.select(40, y, 414, "Branch preparing the order", "KACoffee Hoan Kiem – 12 Hang Bai");
  wf.radio(40, y + 54, ["Store pickup", "Delivery (Hanoi only)"], 1);
  y = wf.panel(24, 252, 446, 96, "Recipient");
  wf.input(40, y, 200, "Recipient name", "Nguyen Van A", { filled: true });
  wf.input(254, y, 200, "Recipient phone", "0912 345 678", { filled: true });
  y = wf.panel(24, 360, 446, 152, "Delivery address");
  wf.input(40, y, 414, "Address line", "15 Trang Tien");
  wf.input(40, y + 56, 128, "Ward", "Trang Tien");
  wf.input(183, y + 56, 128, "District", "Hoan Kiem");
  wf.input(326, y + 56, 128, "City *", "Hanoi", { filled: true });
  wf.input(24, 522, 446, "Order note (optional)", "e.g. call before arriving");
  // right column: summary
  y = wf.panel(490, 112, 246, 456, "Order summary");
  wf.text(506, y, 214, "2 × Vietnamese Milk Coffee", { h: 18, size: 11 });
  wf.text(506, y + 20, 214, "1 × Peach Orange Tea", { h: 18, size: 11 });
  wf.text(506, y + 40, 214, "1 × Cold Brew Bottle", { h: 18, size: 11 });
  wf.input(506, y + 70, 136, "Discount code", "KA10", { filled: true });
  wf.button(650, y + 88, 70, "Apply", { h: 26 });
  wf.text(506, y + 124, 214, "KA10 applied: 10% off", { italic: true, h: 18, color: "#555555" });
  let ky = y + 156;
  ky = kv(wf, 506, ky, 214, "Subtotal", "164,000");
  ky = kv(wf, 506, ky, 214, "Discount", "–16,400");
  ky = kv(wf, 506, ky, 214, "Delivery fee", "20,000");
  ky = kv(wf, 506, ky + 4, 214, "Total (VND)", "167,600", { bold: true });
  wf.text(506, ky + 8, 214, "Payment: offline, at the store or on delivery", { h: 34, size: 11, color: "#555555" });
  wf.button(506, 524, 214, "Place Order", { primary: true });
  return wf;
}

function profile() {
  const wf = new Wireframe("WF-ProfilePage", { title: "KACoffee – My Profile", h: 520 });
  customerBar(wf, -1);
  accountMenu(wf, 0, 410);
  wf.heading(220, 86, 400, "My Profile", 18);
  wf.text(220, 120, 516, "Phone number (sign-in ID): 0912 345 678   ·   Rank: Silver", { h: 18, color: "#555555" });
  wf.input(220, 148, 250, "Full name", "Nguyen Van A", { filled: true });
  wf.input(486, 148, 250, "Email", "a.nguyen@example.com", { filled: true });
  const y = wf.panel(220, 210, 516, 210, "Default delivery address");
  wf.input(236, y, 484, "Address line", "15 Trang Tien", { filled: true });
  wf.input(236, y + 56, 152, "Ward", "Trang Tien", { filled: true });
  wf.input(402, y + 56, 152, "District", "Hoan Kiem", { filled: true });
  wf.input(568, y + 56, 152, "City", "Hanoi", { filled: true });
  wf.text(236, y + 120, 484, "Used to pre-fill the checkout form.", { h: 18, size: 11, color: "#555555" });
  wf.button(586, 440, 150, "Save Changes", { primary: true });
  return wf;
}

function orderHistory() {
  const wf = new Wireframe("WF-OrderHistoryPage", { title: "KACoffee – My Orders", h: 426 });
  customerBar(wf, -1, "Cart (0)");
  accountMenu(wf, 2, 316);
  wf.heading(220, 86, 400, "My Orders", 18);
  wf.table(220, 122, [["Order no.", 104], ["Date", 82], ["Method", 70], ["Status", 86], ["Total", 72], ["", 102]], [
    ["KA-0013", "03/12/2026", "Pickup", "Ready", "70,000", "[View]"],
    ["KA-0012", "03/12/2026", "Delivery", "Preparing", "167,600", "[View]"],
    ["KA-0009", "28/11/2026", "Pickup", "Cancelled", "70,000", "[View]"],
    ["KA-0007", "20/11/2026", "Delivery", "Completed", "134,000", "[View]"],
    ["KA-0004", "15/11/2026", "Pickup", "Cancelled", "45,000", "[View]"],
    ["KA-0002", "02/11/2026", "Pickup", "Completed", "98,000", "[View]"],
  ]);
  wf.text(220, 316, 516, "Newest orders first. Select View to open the order details.", { h: 18, size: 11, color: "#555555" });
  return wf;
}

function orderDetail() {
  const wf = new Wireframe("WF-OrderDetailPage", { title: "KACoffee – Order Details", h: 650 });
  customerBar(wf, -1, "Cart (0)");
  accountMenu(wf, 2, 540);
  wf.heading(220, 86, 400, "Order KA-0012", 18);
  // status progress
  ["Preparing", "Ready", "Completed"].forEach((s, i) =>
    wf.box(220 + i * 176, 120, 160, 28, s, { fill: i === 0 ? "#595959" : "#ffffff", color: i === 0 ? "#ffffff" : "#000000", bold: i === 0, rounded: true }));
  wf.text(220 + 160, 125, 16, "›", { h: 18, align: "center", check: false });
  wf.text(220 + 336, 125, 16, "›", { h: 18, align: "center", check: false });
  let y = wf.panel(220, 162, 516, 112, "Order information");
  wf.text(236, y, 240, "Branch: KACoffee Hoan Kiem", { h: 18 });
  wf.text(236, y + 22, 240, "Method: Delivery", { h: 18 });
  wf.text(236, y + 44, 240, "Payment: offline, unpaid", { h: 18 });
  wf.text(486, y, 240, "Recipient: Nguyen Van A", { h: 18 });
  wf.text(486, y + 22, 240, "Phone: 0912 345 678", { h: 18 });
  wf.text(486, y + 44, 240, "Address: 15 Trang Tien, Hanoi", { h: 18 });
  wf.table(220, 286, [["Product", 170], ["Options", 196], ["Qty", 50], ["Line total", 100]], [
    ["Vietnamese Milk Coffee", "Medium · Less ice · Normal sugar", "2", "70,000"],
    ["Peach Orange Tea", "Large · Normal ice · Less sugar", "1", "45,000"],
    ["Cold Brew Bottle", "Bottled", "1", "49,000"],
  ]);
  wf.text(220, 396, 516, "Subtotal 164,000  ·  Discount –16,400  ·  Delivery fee 20,000  ·  Total VND 167,600", { bold: true, h: 18 });
  y = wf.panel(220, 424, 516, 120, "Status history");
  wf.text(236, y, 484, "03/12/2026 09:14  –  Order created, status Preparing", { h: 18 });
  wf.text(236, y + 22, 484, "Next steps appear here as the branch updates the order.", { h: 18, color: "#555555" });
  wf.button(220, 562, 150, "Cancel Order");
  wf.text(384, 567, 220, "Available only while the order is Preparing.", { h: 18, size: 11, color: "#555555" });
  wf.button(616, 562, 120, "Back to Orders");
  return wf;
}

function membership() {
  const wf = new Wireframe("WF-MembershipPage", { title: "KACoffee – Membership & Points", h: 700 });
  customerBar(wf, -1, "Cart (0)");
  accountMenu(wf, 1, 590);
  wf.heading(220, 86, 400, "Membership & Points", 18);
  let y = wf.panel(220, 120, 516, 120, "Current rank: Silver");
  wf.text(236, y, 250, "Total points: 212", { bold: true, h: 18 });
  wf.text(486, y, 234, "88 points to Gold", { align: "right", h: 18 });
  wf.box(236, y + 26, 484, 14, "", { kind: "container" });
  wf.box(236, y + 26, 271, 14, "", { fill: "#999999", stroke: "#999999", kind: "container" });
  wf.text(236, y + 48, 484, "New 0  ·  Silver 100  ·  Gold 300  ·  Diamond 700 points (1 point per VND 1,000)", { h: 18, size: 11, color: "#555555" });
  // notification panel (V_NotificationPanel)
  y = wf.panel(220, 252, 516, 150, "");
  wf.text(230, 258, 300, "Notifications (3 unread)", { bold: true, size: 13, h: 20 });
  y += 22;
  wf.button(586, 258, 140, "Mark all as read", { h: 24 });
  wf.text(236, y + 4, 484, "• Your order KA-0013 is ready for pickup.", { h: 18, bold: true });
  wf.text(236, y + 28, 484, "• Congratulations, you reached the Silver rank.", { h: 18, bold: true });
  wf.text(236, y + 52, 484, "• Welcome to KACoffee membership.", { h: 18, bold: true });
  wf.text(236, y + 80, 484, "Earlier notifications are shown in normal weight once read.", { h: 18, size: 11, color: "#555555" });
  wf.text(236, 418, 300, "Point history", { bold: true, size: 13, h: 20 });
  wf.table(220, 444, [["Date", 110], ["Order no.", 110], ["Points", 80], ["Reason", 216]], [
    ["20/11/2026", "KA-0007", "+114", "Completed delivery order"],
    ["02/11/2026", "KA-0002", "+98", "Completed pickup order"],
  ]);
  y = wf.panel(220, 538, 516, 128, "Available offers for your rank");
  wf.text(236, y, 484, "KA10 – 10% off orders from VND 100,000", { h: 18 });
  wf.text(236, y + 22, 484, "SILVER20 – VND 20,000 off orders from VND 150,000 (Silver and above)", { h: 18 });
  wf.text(236, y + 50, 484, "Enter the code at checkout.", { h: 18, size: 11, color: "#555555" });
  return wf;
}

export default () => [checkout(), profile(), orderHistory(), orderDetail(), membership()];
