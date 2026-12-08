// Wireframes of the administration area (Manager and Admin)
import { Wireframe, employeeBar, ADMIN_MENU, MANAGER_MENU } from "./wflib.mjs";

const SB = 170, X = SB + 16, CW = 760 - X - 16; // content area 186..744 (558)
const NOTE = { h: 18, size: 11, color: "#555555" };

function adminFrame(name, title, menu, h, who = "admin · All branches") {
  const mgr = who.startsWith("manager");
  const items = mgr ? MANAGER_MENU : ADMIN_MENU;
  const wf = new Wireframe(name, { title: `KACoffee Admin – ${title}`, h: Math.max(h, mgr ? 380 : 430) });
  employeeBar(wf, "Administration", who);
  wf.sidebar(66, SB, items, items.indexOf(menu), mgr ? "MANAGER MENU" : "ADMIN MENU");
  wf.heading(X, 78, 340, title, 18);
  return wf;
}

// branch filter of a Manager: pinned to the own branch, shown read-only
function fixedBranch(wf, x, y, w, label = "Branch: Hoan Kiem (fixed)") {
  wf.box(x, y, w, 26, label, { fill: "#f2f2f2", stroke: "#999999", color: "#666666", align: "left" });
  return y + 26;
}

function deliveryBoard() {
  const wf = adminFrame("WF-DeliveryBoard", "Deliveries", "Deliveries", 418, "manager1 · Hoan Kiem");
  fixedBranch(wf, X, 112, 190);
  wf.select(X + 202, 112, 166, "", "All delivery statuses");
  wf.input(X + 380, 112, 178, "", "Order no., name or phone");
  wf.table(X, 152, [["Order no.", 72], ["Recipient / address", 180], ["Status", 96], ["Shipper", 124], ["Action", 86]], [
    ["KA-0012", "Nguyen Van A, Trang Tien", "Assigned", "shipper1 ▾", "[Reassign]"],
    ["KA-0011", "Le Van D, Ly Thuong Kiet", "Delivering", "shipper1", "–"],
    ["KA-0008", "Pham Thi E, 3 Hang Bong", "Failed", "shipper2 ▾", "[Reassign]"],
    ["KA-0006", "Do Van F, 21 Hang Gai", "Delivered", "shipper1", "–"],
    ["KA-0005", "Hoang Van G, 5 Hang Ma", "Pending", "Select shipper ▾", "[Assign]"],
  ]);
  wf.text(X, 318, CW, "Only active shippers of the delivery's branch can be chosen. A Manager sees the own branch; an Admin can filter all branches.", { ...NOTE, h: 34 });
  wf.box(X, 362, CW, 30, "KA-0012 assigned to shipper1. It now appears in the shipper's list.", { fill: "#f7f7f7", align: "left" });
  return wf;
}

function kpi(wf, x, y, w, label, value) {
  wf.box(x, y, w, 64, "", { stroke: "#999999", kind: "container" });
  wf.text(x + 10, y + 8, w - 20, label, { h: 18, size: 11, color: "#555555" });
  wf.text(x + 10, y + 30, w - 20, value, { h: 24, bold: true, size: 16 });
}

function dashboard() {
  const wf = adminFrame("WF-DashboardPage", "Business Dashboard", "Dashboard", 640, "manager1 · Hoan Kiem");
  fixedBranch(wf, X + 358, 80, 200);
  const tiles = [["Orders", "1,248"], ["Completed", "1,102"], ["Revenue (VND)", "96.4 M"], ["Customers", "534"], ["Prep. / Ready", "12 / 5"]];
  tiles.forEach(([l, v], i) => kpi(wf, X + i * 113, 116, 106, l, v));
  let y = wf.panel(X, 194, 272, 190, "Revenue by day");
  wf.image(X + 16, y, 240, 140, "revenue chart");
  y = wf.panel(X + 286, 194, 272, 190, "Delivery performance");
  wf.table(X + 302, y, [["Status", 120], ["Count", 120]], [["Delivered", "318"], ["Failed", "9"], ["In progress", "6"]]);
  wf.text(X + 302, y + 112, 240, "Success rate 97.2% (318 of 327)", { h: 18, bold: true });
  y = wf.panel(X, 396, CW, 120, "Staff performance this month");
  // bonus from the role targets (Targets page): Staff 200 orders / 15 M, 2% of extra revenue,
  // 2,000 per extra order, 300,000 flat when met -> 2% x 3.2 M + 12 x 2,000 + 300,000 = 388,000
  wf.table(X + 16, y, [["Employee", 120], ["Role", 80], ["Orders", 70], ["Revenue", 84], ["Deliveries", 84], ["Bonus", 88]], [
    ["staff1", "Staff", "212", "18.2 M", "–", "388,000"], ["shipper1", "Shipper", "–", "–", "150", "300,000"]]);
  y = wf.panel(X, 528, CW, 90, "Branch target progress");
  wf.text(X + 16, y, 120, "Orders 1,248 / 1,500", { h: 18, size: 11 });
  wf.box(X + 140, y + 2, 400, 14, "", { kind: "container" });
  wf.box(X + 140, y + 2, 333, 14, "", { fill: "#999999", stroke: "#999999", kind: "container" });
  wf.text(X + 16, y + 24, 120, "Revenue 96.4 / 120 M", { h: 18, size: 11 });
  wf.box(X + 140, y + 26, 400, 14, "", { kind: "container" });
  wf.box(X + 140, y + 26, 321, 14, "", { fill: "#999999", stroke: "#999999", kind: "container" });
  return wf;
}

function employees() {
  const wf = adminFrame("WF-EmployeePage", "Employee Accounts", "Employees", 614, "manager1 · Hoan Kiem");
  wf.button(X + 418, 78, 140, "New Account", { h: 26 });
  let y = wf.panel(X, 112, CW, 230, "Edit employee account staff2");
  wf.text(X + 16, y, 255, "Branch", { h: 16 });
  fixedBranch(wf, X + 16, y + 18, 255, "Hoan Kiem (fixed)");
  wf.select(X + 287, y, 255, "Role", "Staff");
  wf.text(X + 16, y + 54, 255, "Username", { h: 16 });
  wf.box(X + 16, y + 72, 255, 26, "staff2", { fill: "#f2f2f2", stroke: "#999999", align: "left" });
  wf.input(X + 287, y + 54, 255, "New password (optional)", "Leave empty to keep");
  wf.input(X + 16, y + 108, 255, "Full name", "Tran Van I", { filled: true });
  wf.input(X + 287, y + 108, 255, "Phone", "0911 222 333", { filled: true });
  wf.checkbox(X + 16, y + 168, "Active", false, 80);
  wf.button(X + 312, y + 164, 100, "Cancel", { h: 26 });
  wf.button(X + 424, y + 164, 118, "Save Changes", { primary: true, h: 26 });
  wf.text(X, 354, 170, "Employee list", { bold: true, size: 13, h: 20 });
  wf.select(X + 180, 352, 120, "", "All roles");
  wf.input(X + 312, 352, 246, "", "Search name, username, phone");
  wf.table(X, 388, [["Username", 96], ["Full name", 120], ["Role", 80], ["Branch", 96], ["Status", 72], ["Action", 94]], [
    ["staff1", "Nguyen Van H", "Staff", "Hoan Kiem", "Active", "[Edit]"],
    ["staff2", "Tran Van I", "Staff", "Hoan Kiem", "Inactive", "[Edit]"],
    ["shipper1", "Le Van K", "Shipper", "Hoan Kiem", "Active", "[Edit]"],
    ["shipper2", "Pham Van L", "Shipper", "Hoan Kiem", "Active", "[Edit]"],
  ]);
  wf.text(X, 526, CW, "New Account empties the form, whose button then reads Create (branch, role, username, password, full name, phone). Edit loads an account into the form to change its full name, phone, role, password or active state. A Manager creates and edits only Staff and Shipper accounts of the own branch; Admin manages every branch and role.", { ...NOTE, h: 66 });
  return wf;
}

function auditLog() {
  const wf = adminFrame("WF-AuditLogPage", "Audit Log", "Audit Log", 360, "manager1 · Hoan Kiem");
  fixedBranch(wf, X, 112, 190);
  wf.input(X + 202, 112, 186, "", "Action, e.g. delivery_failed");
  wf.input(X + 400, 112, 158, "", "Free-text search");
  wf.table(X, 152, [["Time", 92], ["Actor", 76], ["Action", 146], ["Entity", 84], ["Description", 160]], [
    ["03/12 09:30", "manager1", "delivery_assigned", "Delivery 41", "KA-0012 to shipper1"],
    ["03/12 09:20", "staff1", "order_status_changed", "Order 12", "Preparing → Ready"],
    ["03/12 09:14", "staff1", "order_created", "Order 15", "In-store order"],
    ["02/12 17:05", "shipper2", "delivery_failed", "Delivery 37", "Customer absent"],
    ["01/12 09:12", "staff2", "bottle_exchanged", "Exchange 7", "15 bottles, 3 rewards"],
  ], { size: 11 });
  wf.text(X, 320, CW, "Newest entries first; read-only. A Manager sees the entries of the own branch.", NOTE);
  return wf;
}

function branches() {
  const wf = adminFrame("WF-BranchPage", "Branches", "Branches", 578);
  wf.button(X + 418, 78, 140, "New Branch", { h: 26 });
  let y = wf.panel(X, 112, CW, 282, "Edit branch hoan-kiem");
  wf.input(X + 16, y, 120, "Code", "hoan-kiem", { filled: true });
  wf.input(X + 148, y, 210, "Name", "KACoffee Hoan Kiem", { filled: true });
  wf.input(X + 370, y, 172, "Phone", "024 3825 0000", { filled: true });
  wf.input(X + 16, y + 54, 342, "Address", "12 Hang Bai", { filled: true });
  wf.input(X + 370, y + 54, 172, "City", "Hanoi", { filled: true });
  wf.input(X + 16, y + 108, 172, "Opening hours", "07:00 – 22:30", { filled: true });
  wf.input(X + 200, y + 108, 342, "Map link", "https://maps.example/…");
  wf.input(X + 16, y + 162, 260, "Image URL", "https://…/hoan-kiem.jpg");
  wf.input(X + 288, y + 162, 254, "Amenities", "Wi-Fi | Parking | Air conditioning", { filled: true });
  wf.checkbox(X + 16, y + 218, "Active", true, 80);
  wf.button(X + 312, y + 214, 100, "Cancel", { h: 26 });
  wf.button(X + 424, y + 214, 118, "Save Changes", { primary: true, h: 26 });
  wf.table(X, 408, [["Code", 90], ["Name", 140], ["City", 80], ["Phone", 110], ["Status", 66], ["Action", 72]], [
    ["hoan-kiem", "KACoffee Hoan Kiem", "Hanoi", "024 3825 0000", "Active", "[Edit]"],
    ["cau-giay", "KACoffee Cau Giay", "Hanoi", "024 3768 0000", "Active", "[Edit]"],
    ["dong-da", "KACoffee Dong Da", "Hanoi", "024 3513 0000", "Inactive", "[Edit]"],
  ]);
  wf.text(X, 522, CW, "New Branch empties the form, whose button then reads Create. Edit loads a branch into the form, where its details and active state are changed.", { ...NOTE, h: 34 });
  return wf;
}

function settings() {
  const wf = adminFrame("WF-SystemSettingsPage", "System Settings", "System Settings", 560);
  let y = wf.panel(X, 112, CW, 400, "Website and ordering settings");
  wf.input(X + 16, y, 260, "Site title", "KACoffee", { filled: true });
  wf.input(X + 288, y, 254, "Delivery fee (VND)", "20000", { filled: true });
  wf.input(X + 16, y + 54, 526, "Home page headline", "Fresh coffee, trusted service and one shared membership…", { filled: true });
  wf.input(X + 16, y + 108, 526, "Home page subheadline", "Order online for pickup or delivery in Hanoi and collect points at every branch.", { filled: true, h: 44 });
  wf.input(X + 16, y + 180, 260, "Support phone", "1900 1234", { filled: true });
  wf.input(X + 288, y + 180, 254, "Support email", "support@kacoffee.vn", { filled: true });
  wf.input(X + 16, y + 234, 526, "Public notice", "Delivery is available within Hanoi; the delivery fee is shown at checkout.", { filled: true, h: 44 });
  wf.button(X + 392, y + 300, 150, "Save Settings", { primary: true });
  wf.text(X + 16, y + 306, 360, "The delivery fee applies to new delivery orders.", NOTE);
  return wf;
}

function targets() {
  const wf = adminFrame("WF-TargetPage", "Performance Targets", "Targets", 690);
  let y = wf.panel(X, 112, CW, 230, "Target by role (monthly)");
  wf.select(X + 16, y, 160, "Role", "Staff");
  wf.input(X + 188, y, 170, "Order target", "200", { filled: true });
  wf.input(X + 370, y, 172, "Revenue target (VND)", "15000000", { filled: true });
  wf.input(X + 16, y + 54, 160, "Delivery target", "0", { filled: true });
  wf.input(X + 188, y + 54, 170, "Bonus rate on excess (%)", "2", { filled: true });
  wf.input(X + 370, y + 54, 172, "Bonus per extra order (VND)", "2000", { filled: true });
  wf.input(X + 16, y + 108, 160, "Bonus per extra delivery", "0", { filled: true });
  wf.input(X + 188, y + 108, 170, "Flat bonus (VND)", "300000", { filled: true });
  wf.checkbox(X + 370, y + 130, "Active", true, 70);
  wf.button(X + 452, y + 126, 90, "Save", { primary: true, h: 26 });
  wf.table(X, 354, [["Role", 110], ["Orders", 90], ["Revenue", 120], ["Deliveries", 90], ["Active", 70], ["Action", 78]], [
    ["Staff", "200", "15,000,000", "–", "Yes", "[Edit]"], ["Shipper", "–", "–", "150", "Yes", "[Edit]"]]);
  y = wf.panel(X, 444, CW, 140, "Target by branch (monthly)");
  wf.select(X + 16, y, 160, "Branch", "Hoan Kiem");
  wf.input(X + 188, y, 170, "Order target", "1500", { filled: true });
  wf.input(X + 370, y, 172, "Revenue target (VND)", "120000000", { filled: true });
  wf.input(X + 16, y + 54, 160, "Bonus rate (%)", "1", { filled: true });
  wf.input(X + 188, y + 54, 170, "Flat bonus (VND)", "2000000", { filled: true });
  wf.button(X + 452, y + 72, 90, "Save", { primary: true, h: 26 });
  wf.table(X, 596, [["Branch", 150], ["Orders", 100], ["Revenue", 150], ["Active", 80], ["Action", 78]], [
    ["Hoan Kiem", "1,500", "120,000,000", "Yes", "[Edit]"]]);
  return wf;
}

function categories() {
  const wf = adminFrame("WF-CategoryPage", "Categories", "Categories", 500);
  let y = wf.panel(X, 112, CW, 150, "Create category");
  wf.input(X + 16, y, 200, "Name", "Seasonal Drinks", { filled: true });
  wf.input(X + 228, y, 160, "Slug", "seasonal-drinks", { filled: true });
  wf.input(X + 400, y, 142, "Display order", "5", { filled: true });
  wf.input(X + 16, y + 54, 372, "Description", "Limited drinks of the season");
  wf.checkbox(X + 400, y + 76, "Active", true, 60);
  wf.button(X + 462, y + 72, 80, "Save", { primary: true, h: 26 });
  wf.table(X, 276, [["Name", 140], ["Slug", 130], ["Order", 60], ["Active", 70], ["Action", 158]], [
    ["Coffee", "coffee", "1", "Yes", "[Edit] [Delete]"], ["Tea", "tea", "2", "Yes", "[Edit] [Delete]"],
    ["Fruit Tea", "fruit-tea", "3", "Yes", "[Edit] [Delete]"], ["Bottled Drinks", "bottled-drinks", "4", "Yes", "[Edit] [Delete]"]]);
  wf.text(X, 414, CW, "Delete asks for confirmation.", NOTE);
  return wf;
}

function products() {
  const wf = adminFrame("WF-ProductPage", "Products", "Products", 628);
  let y = wf.panel(X, 112, CW, 288, "Create product");
  wf.select(X + 16, y, 170, "Category", "Tea");
  wf.input(X + 198, y, 186, "Name", "Matcha Latte", { filled: true });
  wf.input(X + 396, y, 146, "Slug", "matcha-latte", { filled: true });
  wf.select(X + 16, y + 54, 170, "Product type", "Takeaway drink");
  wf.input(X + 198, y + 54, 110, "Medium price", "49000", { filled: true });
  wf.input(X + 316, y + 54, 110, "Small (optional)", "42000", { filled: true });
  wf.input(X + 434, y + 54, 108, "Large (optional)", "59000", { filled: true });
  wf.input(X + 16, y + 108, 260, "Image URL", "https://…/matcha.jpg");
  wf.input(X + 288, y + 108, 120, "Badge", "New", { filled: true });
  wf.input(X + 420, y + 108, 122, "Flavour note", "Earthy, milky");
  wf.input(X + 16, y + 162, 526, "Description", "Japanese matcha with fresh milk");
  wf.checkbox(X + 16, y + 222, "Featured", false, 90);
  wf.checkbox(X + 116, y + 222, "Active", true, 70);
  wf.checkbox(X + 196, y + 222, "Sold online", true, 100);
  wf.checkbox(X + 306, y + 222, "Sold in store", true, 110);
  wf.button(X + 452, y + 218, 90, "Save", { primary: true, h: 26 });
  wf.input(X, 412, 300, "", "Search name, slug, badge or category");
  wf.table(X, 450, [["Name", 126], ["Category", 98], ["Type", 68], ["Price", 60], ["Online", 50], ["Store", 44], ["Action", 112]], [
    ["Coconut Coffee", "Coffee", "Takeaway", "45,000", "Yes", "Yes", "[Edit] [Delete]"],
    ["Cold Brew Bottle", "Bottled Drinks", "Bottled", "49,000", "Yes", "Yes", "[Edit] [Delete]"],
    ["Egg Coffee", "Coffee", "Signature", "55,000", "No", "Yes", "[Edit] [Delete]"],
  ]);
  wf.text(X, 562, CW, "Delete asks for confirmation; a product used in past orders is kept in those orders by name and price.", { ...NOTE, h: 34 });
  return wf;
}

function discounts() {
  const wf = adminFrame("WF-DiscountCodePage", "Discount Codes", "Discount Codes", 692);
  let y = wf.panel(X, 112, CW, 238, "Create discount code");
  wf.input(X + 16, y, 160, "Code *", "KA10", { filled: true });
  wf.input(X + 188, y, 354, "Description", "10% off orders from VND 100,000");
  wf.text(X + 16, y + 58, 100, "Discount type", { h: 18 });
  wf.radio(X + 120, y + 58, ["Percentage", "Fixed amount (VND)"], 0, 16);
  wf.input(X + 16, y + 84, 160, "Value *", "10", { filled: true });
  wf.input(X + 188, y + 84, 180, "Minimum order value (VND)", "100000", { filled: true });
  wf.text(X + 16, y + 142, 108, "Eligible ranks", { h: 18 });
  ["New", "Silver", "Gold", "Diamond"].forEach((r, i) => wf.checkbox(X + 130 + i * 90, y + 142, r, i > 0, 80));
  wf.text(X + 16, y + 170, 400, "No rank selected means every member can use the code.", NOTE);
  wf.button(X + 432, y + 166, 110, "Create Code", { primary: true, h: 26 });
  wf.box(X, 362, CW, 30, "Discount code KA10 created.", { fill: "#f7f7f7", align: "left" });
  wf.table(X, 404, [["Code", 80], ["Type", 80], ["Value", 70], ["Min order", 80], ["Ranks", 110], ["Active", 60], ["Action", 78]], [
    ["KA10", "Percent", "10%", "100,000", "Silver, Gold, Dia.", "Yes", "[Edit]"],
    ["SILVER20", "Fixed", "20,000", "150,000", "Silver and above", "Yes", "[Edit]"],
    ["GOLD15", "Percent", "15%", "–", "Gold, Diamond", "Yes", "[Edit]"],
    ["WELCOME", "Fixed", "15,000", "–", "All ranks", "No", "[Edit]"],
  ]);
  // Edit opens the code with its validity dates and active state (UC022)
  y = wf.panel(X, 546, CW, 128, "Edit discount code WELCOME");
  wf.input(X + 16, y, 116, "Value *", "15000", { filled: true });
  wf.input(X + 144, y, 150, "Minimum order (VND)", "");
  wf.input(X + 306, y, 112, "Start date", "01/12/2026", { filled: true });
  wf.input(X + 430, y, 112, "End date", "31/12/2026", { filled: true });
  wf.checkbox(X + 16, y + 62, "Active", false, 80);
  wf.text(X + 100, y + 56, 200, "Description, type and ranks are edited as in the create form.", { ...NOTE, h: 34 });
  wf.button(X + 312, y + 58, 100, "Cancel", { h: 26 });
  wf.button(X + 424, y + 58, 118, "Save Changes", { primary: true, h: 26 });
  return wf;
}

function bottleHistory() {
  const wf = adminFrame("WF-BottleExchangeHistoryPage", "Bottle Exchange History", "Bottle Exchanges", 450);
  wf.table(X, 116, [["Time", 100], ["Branch", 90], ["Staff", 76], ["Member", 100], ["Bottles", 60], ["Reward", 132]], [
    ["03/12 10:05", "Hoan Kiem", "staff1", "0987 654 321", "10", "2 × Cold Brew Bottle"],
    ["02/12 15:30", "Cau Giay", "staff4", "–", "5", "1 × Peach Tea Bottle"],
    ["01/12 09:12", "Hoan Kiem", "staff2", "0912 345 678", "15", "3 × Milk Coffee Bottle"],
  ]);
  wf.text(X, 232, CW, "Newest exchanges first; read-only, across all branches.", NOTE);
  return wf;
}

export default () => [deliveryBoard(), dashboard(), employees(), auditLog(), branches(), settings(), targets(),
  categories(), products(), discounts(), bottleHistory()];
