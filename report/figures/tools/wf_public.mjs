// Wireframes of the public and shopping screens (Visitor, Guest, Customer)
import { Wireframe, guestBar } from "./wflib.mjs";

function productCard(wf, x, y, w, name, note, price, btn = "Choose options") {
  wf.box(x, y, w, 204, "", { stroke: "#999999", kind: "container" });
  wf.image(x + 10, y + 10, w - 20, 78, "product image");
  wf.text(x + 10, y + 94, w - 20, name, { bold: true, h: 18 });
  wf.text(x + 10, y + 114, w - 20, note, { h: 18, color: "#666666", size: 11 });
  wf.text(x + 10, y + 134, w - 20, price, { h: 18 });
  wf.button(x + 10, y + 164, w - 20, btn, { h: 28 });
}

function home() {
  const wf = new Wireframe("WF-HomePage", { title: "KACoffee – Home", h: 610 });
  guestBar(wf, -1);
  wf.text(24, 86, 420, "Fresh coffee, trusted service and one shared membership across every KACoffee branch", { bold: true, size: 18, h: 76 });
  wf.text(24, 166, 420, "Order online for pickup or delivery in Hanoi and collect points at every branch.", { h: 36, color: "#555555" });
  wf.button(24, 214, 130, "View Menu", { primary: true });
  wf.button(166, 214, 130, "Register");
  wf.image(470, 86, 266, 156, "hero image");
  wf.box(24, 262, 712, 30, "Notice: delivery is available within Hanoi; the delivery fee is shown at checkout.", { fill: "#f7f7f7", align: "left" });
  wf.heading(24, 306, 400, "Best sellers");
  // lowest price of each product, as on the menu
  const names = [["Vietnamese Milk Coffee", "Robusta, condensed milk", "from VND 29,000"],
    ["Salted Cream Coffee", "Rich, lightly salty", "from VND 35,000"],
    ["Peach Orange Tea", "Fresh, fruity", "from VND 35,000"], ["Cold Brew Bottle", "Bottled, 330 ml", "VND 49,000"]];
  names.forEach(([n, d, p], i) => productCard(wf, 24 + i * 182, 340, 166, n, d, p));
  wf.box(0, 560, 760, 50, "", { fill: "#f7f7f7", kind: "container" });
  wf.text(24, 576, 712, "Hotline 1900 1234  ·  support@kacoffee.vn  ·  Branches in Hanoi  ·  Opening hours 07:00–22:30", { color: "#555555", h: 18 });
  return wf;
}

function menu() {
  const wf = new Wireframe("WF-MenuPage", { title: "KACoffee – Menu", h: 640 });
  guestBar(wf, 0);
  wf.heading(24, 80, 300, "Menu", 18);
  wf.input(24, 114, 330, "", "Search by name, description or flavour");
  wf.select(370, 114, 190, "", "All product types");
  wf.button(576, 114, 160, "Search", { h: 26 });
  wf.panel(24, 156, 160, 460, "Categories");
  ["All", "Coffee", "Tea", "Fruit Tea", "Bottled Drinks"].forEach((c, i) =>
    wf.text(40, 194 + i * 30, 130, c, { h: 18, bold: i === 0, underline: i === 0 }));
  const items = [["Vietnamese Milk Coffee", "Robusta, condensed milk", "VND 29,000 – 45,000"],
    ["Salted Cream Coffee", "Rich, lightly salty", "VND 35,000 – 49,000"], ["Black Coffee", "Strong, no milk", "VND 25,000 – 39,000"],
    ["Coconut Coffee", "Coconut cream, iced", "VND 39,000 – 55,000"], ["Bac Xiu", "Milk-forward, mild", "VND 29,000 – 45,000"],
    ["Cold Brew Bottle", "Bottled, 330 ml", "VND 49,000"]];
  items.forEach(([n, d, p], i) => productCard(wf, 200 + (i % 3) * 184, 156 + Math.floor(i / 3) * 228, 168, n, d, p));
  return wf;
}

function productOptions() {
  const wf = new Wireframe("WF-ProductOptionsForm", { title: "Product Options", w: 560, h: 450 });
  wf.image(24, 44, 150, 110, "product image");
  wf.text(190, 44, 346, "Vietnamese Milk Coffee", { bold: true, size: 15, h: 22 });
  wf.text(190, 70, 346, "Robusta coffee with condensed milk, served iced.", { h: 18, color: "#555555" });
  wf.text(190, 94, 346, "Small VND 29,000 · Medium VND 35,000 · Large VND 45,000", { h: 18 });
  wf.select(24, 176, 160, "Size", "Medium");
  wf.select(200, 176, 160, "Ice level", "Less ice");
  wf.select(376, 176, 160, "Sugar level", "Normal sugar");
  wf.text(24, 240, 100, "Quantity (1–50)", { h: 16 });
  wf.button(24, 258, 30, "–", { h: 26 });
  wf.box(60, 258, 50, 26, "1");
  wf.button(116, 258, 30, "+", { h: 26 });
  wf.input(24, 300, 512, "Note for the barista (optional)", "e.g. less sweet, extra hot");
  wf.text(24, 362, 512, "Line total: VND 35,000", { bold: true, h: 20 });
  wf.button(296, 400, 110, "Cancel");
  wf.button(418, 400, 118, "Add to Cart", { primary: true });
  return wf;
}

function cart() {
  const wf = new Wireframe("WF-CartPage", { title: "KACoffee – Cart", h: 470 });
  guestBar(wf, -1);
  wf.heading(24, 80, 400, "Your Cart", 18);
  wf.table(24, 116, [["Product", 152], ["Options", 228], ["Unit price", 78], ["Qty", 62], ["Line total", 80], ["Action", 112]], [
    ["Vietnamese Milk Coffee", "Medium · Less ice · Normal sugar", "35,000", "– 2 +", "70,000", "[Edit] [Remove]"],
    ["Peach Orange Tea", "Large · Normal ice · Less sugar", "45,000", "– 1 +", "45,000", "[Edit] [Remove]"],
    ["Cold Brew Bottle", "Bottled", "49,000", "– 1 +", "49,000", "[Edit] [Remove]"],
  ]);
  wf.text(24, 240, 380, "Prices are confirmed by the system when the order is placed. The delivery fee and any discount are shown at checkout.", { h: 54, color: "#555555" });
  const py = wf.panel(436, 236, 300, 200, "Order summary");
  wf.text(452, py, 268, "Items: 4", { h: 18 });
  wf.text(452, py + 24, 268, "Subtotal: VND 164,000", { bold: true, h: 18 });
  wf.button(452, py + 64, 268, "Checkout", { primary: true });
  wf.button(452, py + 104, 268, "Continue Shopping");
  return wf;
}

function registration() {
  const wf = new Wireframe("WF-RegistrationForm", { title: "KACoffee – Register", h: 444 });
  guestBar(wf, -1);
  let y = wf.panel(180, 86, 400, 332, "Create a customer account");
  y = wf.input(204, y + 4, 352, "Full name *", "1–100 characters") + 12;
  y = wf.input(204, y, 352, "Phone number *", "Used to sign in, 8–20 characters") + 12;
  y = wf.input(204, y, 352, "Password *", "At least 6 characters") + 12;
  y = wf.input(204, y, 352, "Email (optional)", "name@example.com") + 18;
  wf.button(204, y, 352, "Register", { primary: true });
  wf.text(204, y + 38, 352, "Already a member? Log in", { underline: true, align: "center", h: 18 });
  return wf;
}

function login() {
  // customer sign-in page; the employee portals have their own sign-in pages
  const wf = new Wireframe("WF-LoginForm", { title: "KACoffee – Log In", h: 380 });
  guestBar(wf, -1);
  let y = wf.panel(180, 86, 400, 240, "Customer Log In");
  y = wf.input(204, y + 4, 352, "Phone number", "0912 345 678") + 12;
  y = wf.input(204, y, 352, "Password", "••••••") + 8;
  wf.text(204, y, 352, "Invalid credentials", { italic: true, h: 18, color: "#555555" });
  y += 28;
  wf.button(204, y, 352, "Log In", { primary: true });
  wf.text(204, y + 38, 352, "No account yet? Register", { underline: true, align: "center", h: 18 });
  wf.text(180, 334, 400, "The Staff, Shipper and Admin portals have their own sign-in pages with the same form, asking for a Username instead of the phone number.", { h: 34, size: 11, color: "#555555", align: "center" });
  return wf;
}

export default () => [home(), menu(), productOptions(), cart(), registration(), login()];
