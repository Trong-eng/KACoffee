import { ucDiagram } from "./uclib.mjs";

// Use case diagram of package P2 Online Ordering (one primary actor per use case)
export default () => ucDiagram({
  name: "UC-P2-OnlineOrdering",
  title: "Online Ordering",
  box: { x: 150, y: 20, w: 620, h: 660 },
  ucs: [
    ["UC012", "UC012: Browse Menu", 615, 85],
    ["UC013", "UC013: Add Product to Cart", 615, 165],
    ["UC014", "UC014: Update Cart Item", 615, 245],
    ["UC015", "UC015: Remove Product from Cart", 615, 325],
    ["UC002", "UC002: Place Online Order", 615, 455, { ep: ["Apply Discount Code"] }],
    ["UC017", "UC017: View Order History", 615, 600, { ep: ["Cancel Own Order"] }],
    ["UC016", "UC016: Apply Discount Code", 265, 455],
    ["UC018", "UC018: Cancel Own Order", 265, 600],
  ],
  actors: [
    ["Visitor", "Visitor", 60, 205, true],
    ["Customer", "Customer", 860, 340],
  ],
  assoc: [["Visitor", "UC012"], ["Visitor", "UC013"], ["Visitor", "UC014"], ["Visitor", "UC015"],
    ["Customer", "UC002"], ["Customer", "UC017"]],
  ext: [["UC016", "UC002"], ["UC018", "UC017"]],
});
