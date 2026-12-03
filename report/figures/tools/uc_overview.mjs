import { pkgDiagram } from "./uclib.mjs";

// Package diagram: functional decomposition of KACoffee into use case packages
const P = [
  ["P1", "Account", ["UC001 Register as Customer", "UC006 Log In", "UC007 Log Out", "UC011 Update Profile"]],
  ["P2", "Online Ordering", ["UC012 Browse Menu", "UC013 Add Product to Cart", "UC014 Update Cart Item", "UC015 Remove Product from Cart",
    "UC002 Place Online Order", "UC016 Apply Discount Code", "UC017 View Order History", "UC018 Cancel Own Order"]],
  ["P3", "Membership", ["UC019 View Membership and Points", "UC020 View Notifications"]],
  ["P4", "Store Operations", ["UC003 Create Staff-Assisted Order", "UC021 Look Up Member", "UC008 Update Store Order Status",
    "UC010 Process Bottle Exchange", "(UC016 Apply Discount Code)"]],
  ["P5", "Delivery", ["UC009 Assign Delivery", "UC005 Update Delivery Status"]],
  ["P6", "Catalogue and Promotions", ["UC004 Create Discount Code", "UC022 Update Discount Code", "UC023 Create Product",
    "UC024 Update Product", "UC025 Delete Product", "UC026 Create Category", "UC027 Update Category", "UC028 Delete Category"]],
  ["P7", "Branch and Staff Administration", ["UC029 Create Branch", "UC030 Update Branch", "UC031 Create Employee Account",
    "UC032 Update Employee Account", "UC033 Create Performance Target", "UC034 Update Performance Target", "UC035 Update System Settings"]],
  ["P8", "Reporting and Monitoring", ["UC036 View Business Dashboard", "UC037 View Audit Log", "UC038 View Bottle Exchange History"]],
];
const W = 250, H = 180, GX = 20, GY = 25;
export default () => pkgDiagram({
  name: "UC-Packages",
  packages: P.map(([id, title, items], i) => ({
    id, title, items, w: W, h: H,
    x: 20 + (i % 2) * (W + GX), y: 20 + Math.floor(i / 2) * (H + GY),
  })),
});
