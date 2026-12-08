// Screen flow diagrams (navigation between the interface prototypes), one per user group
import { Diagram } from "./lib.mjs";

const W = 210, H = 50;
const SCREEN = "rounded=0;html=1;whiteSpace=wrap;fillColor=#ffffff;strokeColor=#333333;strokeWidth=1.5;fontSize=14;fontFamily=Helvetica;";
const NOTE = "text;html=1;whiteSpace=wrap;strokeColor=none;fillColor=none;align=left;verticalAlign=top;fontSize=14;fontFamily=Helvetica;fontColor=#444444;";
const GROUP = "rounded=0;html=1;whiteSpace=wrap;fillColor=none;strokeColor=#999999;dashed=1;align=left;verticalAlign=top;spacingLeft=8;spacingTop=4;fontSize=13;fontStyle=2;fontFamily=Helvetica;fontColor=#444444;";
const ES = "fontSize=14";

class Flow extends Diagram {
  screen(id, name, cls, x, y) { this.vertex(id, `${name}\n(${cls})`, x, y, W, H, SCREEN); }
  go(a, b, pts, label = "", o = {}) { this.edge(a, b, pts, { label, style: ES, endArrow: "open", endFill: 0, endSize: 10, ...o }); }
  note(text, x, y, w, h) { this.vertex(this.id(), text, x, y, w, h, NOTE); }
}

// columns and rows
const C = [0, 310, 620, 930], R = [0, 150, 300];
const cx = (c) => C[c] + W / 2;

function customer() {
  const d = new Flow("SF-Customer");
  const R4 = [0, 150, 300, 450];
  d.screen("home", "Home", "V_HomePage", C[0], R4[0]);
  d.screen("menu", "Menu", "V_MenuPage", C[1], R4[0]);
  d.screen("opt", "Product Options", "V_ProductOptionsForm", C[2], R4[0]);
  d.screen("reg", "Register", "V_RegistrationForm", C[0], R4[1]);
  d.screen("login", "Log In", "V_LoginForm", C[1], R4[1]);
  d.screen("cart", "Cart", "V_CartPage", C[2], R4[1]);
  d.screen("prof", "My Profile", "V_ProfilePage", C[0], R4[2]);
  d.screen("chk", "Checkout", "V_CheckoutPage", C[2], R4[2]);
  d.screen("mem", "Membership & Points", "V_MembershipPage", C[0], R4[3]);
  d.screen("hist", "My Orders", "V_OrderHistoryPage", C[1], R4[3]);
  d.screen("det", "Order Details", "V_OrderDetailPage", C[2], R4[3]);
  const m = H / 2;
  d.go("home", "menu", [[C[0] + W, m], [C[1], m]], "View Menu");
  d.go("menu", "opt", [[C[1] + W, m], [C[2], m]], "Choose");
  // homepage best-seller cards also offer Choose options
  d.go("home", "opt", [[cx(0) + 40, 0], [cx(0) + 40, -40], [cx(2), -40], [cx(2), 0]], "Choose options", { lx: 0.5 });
  d.go("opt", "cart", [[cx(2), H], [cx(2), R4[1]]], "Add to Cart");
  d.go("home", "reg", [[cx(0), H], [cx(0), R4[1]]], "Register");
  d.go("home", "login", [[cx(0) + 70, H], [cx(0) + 70, 100], [cx(1), 100], [cx(1), R4[1]]], "Log In", { lx: 0.6 });
  d.go("cart", "login", [[C[2], R4[1] + m], [C[1] + W, R4[1] + m]], "Not signed in");
  d.go("cart", "chk", [[cx(2), R4[1] + H], [cx(2), R4[2]]], "Checkout");
  // UC006: a customer always lands in the member area (My Profile)
  d.go("login", "prof", [[cx(1), R4[1] + H], [cx(1), R4[2] + m], [C[0] + W, R4[2] + m]], "Log In", { lx: 0.3 });
  // UC001 step 8: after registration the account summary opens
  d.go("reg", "mem", [[C[0], R4[1] + m], [-50, R4[1] + m], [-50, R4[3] + m], [C[0], R4[3] + m]], "Registered", { lx: 0.5 });
  d.go("chk", "det", [[cx(2), R4[2] + H], [cx(2), R4[3]]], "Place Order");
  d.go("prof", "mem", [[cx(0) - 40, R4[2] + H], [cx(0) - 40, R4[3]]], "Membership");
  d.go("prof", "hist", [[cx(0) + 60, R4[2] + H], [cx(0) + 60, 375], [cx(1), 375], [cx(1), R4[3]]], "My Orders");
  d.go("hist", "det", [[C[1] + W, R4[3] + m], [C[2], R4[3] + m]], "View");
  d.note("The header (V_AppHeader) of every signed-in screen offers Cart, Alerts (opens V_MembershipPage with V_NotificationPanel), Account (opens V_ProfilePage) and Log Out, which ends the session and returns to V_HomePage; a customer who signed in from the cart returns to it through Cart. Order Details offers Cancel Order while the order is Preparing.",
    -50, 525, C[2] + W + 50, 80);
  return d;
}

function staff() {
  const d = new Flow("SF-Staff");
  d.screen("login", "Staff Log In", "V_LoginForm", C[0], R[0]);
  d.screen("st", "Order Status", "V_OrderStatusScreen", C[1], R[0]);
  d.screen("pos", "New Order (POS)", "V_POSOrderScreen", C[2], R[0]);
  d.screen("bx", "Bottle Exchange", "V_BottleExchangeScreen", C[2], R[1]);
  d.go("login", "st", [[C[0] + W, 15], [C[1], 15]], "Log In");
  d.go("st", "login", [[C[1], 37], [C[0] + W, 37]], "Log Out");
  d.go("st", "pos", [[C[1] + W, 15], [C[2], 15]], "New Order");
  d.go("st", "bx", [[cx(1), H], [cx(1), R[1] + H / 2], [C[2], R[1] + H / 2]], "Bottle Exchange");
  d.note("Confirm on New Order (POS) shows the created order on the same screen. The staff menu (sidebar) switches between the three screens at any time. Manager and Admin reach the same screens with their own accounts.", 0, 230, 730, 40);
  return d;
}

function shipper() {
  const d = new Flow("SF-Shipper");
  d.screen("login", "Shipper Log In", "V_LoginForm", C[0], R[0]);
  d.screen("dl", "My Deliveries", "V_ShipperDeliveryScreen", C[1], R[0]);
  d.go("login", "dl", [[C[0] + W, 15], [C[1], 15]], "Log In");
  d.go("dl", "login", [[C[1], 37], [C[0] + W, 37]], "Log Out");
  d.note("All delivery actions (Confirm Pickup, Start Delivery, Confirm Delivered, Report Failed) are performed on V_ShipperDeliveryScreen, which refreshes the delivery card after each action.", 0, 80, 450, 60);
  return d;
}

function admin() {
  const d = new Flow("SF-Admin");
  const mgr = [["Deliveries", "V_DeliveryBoard"], ["Employee Accounts", "V_EmployeePage"], ["Audit Log", "V_AuditLogPage"]];
  const adm = [["Branches", "V_BranchPage"], ["Performance Targets", "V_TargetPage"], ["Categories", "V_CategoryPage"],
    ["Products", "V_ProductPage"], ["Discount Codes", "V_DiscountCodePage"], ["Bottle Exchanges", "V_BottleExchangeHistoryPage"],
    ["System Settings", "V_SystemSettingsPage"]];
  const TX = 720, STEP = 64, Y0 = 34;
  const all = [...mgr, ...adm];
  // dashed groups: Manager and Admin / Admin only
  const gy1 = Y0 - 30, gh1 = mgr.length * STEP + 22;
  const gy2 = gy1 + gh1 + 14, gh2 = adm.length * STEP + 22;
  d.vertex("g1", "Manager and Admin", TX - 16, gy1, W + 32, gh1, GROUP, "container");
  d.vertex("g2", "Admin only", TX - 16, gy2, W + 32, gh2, GROUP, "container");
  const ys = all.map((_, i) => (i < mgr.length ? Y0 + i * STEP : gy2 + 30 + (i - mgr.length) * STEP));
  all.forEach(([n, c], i) => d.screen(`s${i}`, n, c, TX, ys[i]));
  const midY = (ys[0] + ys[ys.length - 1] + H) / 2;
  const dy = Math.round(midY - H / 2);
  d.screen("login", "Admin Log In", "V_LoginForm", 0, dy);
  d.screen("dash", "Business Dashboard", "V_DashboardPage", C[1], dy);
  d.go("login", "dash", [[W, dy + 15], [C[1], dy + 15]], "Log In");
  d.go("dash", "login", [[C[1], dy + 37], [W, dy + 37]], "Log Out");
  const trunk = C[1] + W + 110;
  all.forEach((_, i) => {
    const ty = ys[i] + H / 2;
    d.go("dash", `s${i}`, [[C[1] + W, dy + H / 2], [trunk, dy + H / 2], [trunk, ty], [TX, ty]], "");
  });
  d.note("Sidebar menu", C[1] + W + 6, dy, 104, 20);
  d.note("Every administration screen shows the same sidebar and header, so any listed screen can be opened from any other; Log Out returns to the sign-in page.", 0, dy + 90, 400, 60);
  return d;
}

export default () => [customer(), staff(), shipper(), admin()];
