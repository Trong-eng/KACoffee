import { pkgDiagram } from "./uclib.mjs";

// Package diagram: functional decomposition of KACoffee into use case packages
const P = [
  ["P1", "Account", ["UC001 Register as Customer", "UC006 Log In", "UC007 Log Out", "UC011 Update Profile"]],
  ["P2", "Online Ordering", ["UC012 Browse Menu", "UC013 Add Product to Cart", "UC014 Update Cart Item", "UC015 Remove Product from Cart",
    "UC002 Place Online Order", "UC016 Apply Discount Code", "UC017 View Order History", "UC018 Cancel Own Order"]],
  ["P3", "Membership", ["UC019 View Membership and Points", "UC020 View Notifications"]],
  ["P4", "Store Operations", ["UC003 Create Staff-Assisted Order", "UC021 Look Up Member", "UC008 Update Store Order Status",
    "UC010 Process Bottle Exchange"]],
  ["P5", "Delivery", ["UC009 Assign Delivery", "UC005 Update Delivery Status"]],
  ["P6", "Catalogue and Promotions", ["UC004 Create Discount Code", "UC022 Update Discount Code", "UC023 Create Product",
    "UC024 Update Product", "UC025 Delete Product", "UC026 Create Category", "UC027 Update Category", "UC028 Delete Category"]],
  ["P7", "Branch and Staff Administration", ["UC029 Create Branch", "UC030 Update Branch", "UC031 Create Employee Account",
    "UC032 Update Employee Account", "UC033 Create Performance Target", "UC034 Update Performance Target", "UC035 Update System Settings"]],
  ["P8", "Reporting and Monitoring", ["UC036 View Business Dashboard", "UC037 View Audit Log", "UC038 View Bottle Exchange History"]],
];
const W = 290, H = 160, GX = 30, GY = 44, X0 = 20, Y0 = 20;
// UC016 Apply Discount Code (P2) extends UC003 (P4): the extending package depends on the base.
const dx = X0 + W + GX + 0.7 * W;
export default () => pkgDiagram({
  name: "UC-Packages",
  packages: P.map(([id, title, items], i) => ({
    id, title: `${id} ${title}`, items, w: W, h: H,
    x: X0 + (i % 2) * (W + GX), y: Y0 + Math.floor(i / 2) * (H + GY),
  })),
  deps: [["P2", "P4", [[dx, Y0 + H], [dx, Y0 + H + GY + 24]], "UC016 «extend» UC003", 0, -78, -12]],
});
