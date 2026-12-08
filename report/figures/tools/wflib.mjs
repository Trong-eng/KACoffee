// Wireframe helper: grey, Balsamiq-like screen prototypes drawn in draw.io
// with explicit geometry, so that overlapping widgets are reported by check().
// Containers (window, bars, panels) are registered as kind "container" and
// are excluded from the overlap check; every widget is a checked "node".
import { Diagram } from "./lib.mjs";

const FONT = "fontFamily=Helvetica;html=1;whiteSpace=wrap;";
export const FS = 12;          // body font size
export const LINE = "#333333";  // widget stroke
export const SOFT = "#999999";  // panel stroke
export const FILL = "#e6e6e6";  // grey fill (bars, table headers)
export const WIN_W = 760;       // default window width

export class Wireframe extends Diagram {
  // title: text in the window title bar; h: window height
  constructor(name, { title, w = WIN_W, h }) {
    super(name);
    this.W = w; this.H = h;
    this.k = 0;
    this.box(0, 0, w, h, "", { stroke: LINE, sw: 1.5, kind: "container" });
    this.box(0, 0, w, 26, "", { fill: FILL, stroke: LINE, sw: 1.5, kind: "container" });
    this.text(10, 3, w - 120, title, { bold: true, h: 20 });
    this.text(w - 90, 3, 80, "–  ▫  ×", { align: "right", h: 20, size: 14 });
  }
  uid(p = "w") { return `${p}${this.k++}`; }

  // generic rectangle with an optional label
  box(x, y, w, h, label = "", o = {}) {
    const style = [
      FONT, o.rounded ? "rounded=1;arcSize=" + (o.arc ?? 12) : "rounded=0",
      `fillColor=${o.fill || "#ffffff"}`, `strokeColor=${o.stroke || LINE}`,
      `strokeWidth=${o.sw || 1}`, o.dashed ? "dashed=1" : "",
      `fontSize=${o.size || FS}`, `fontColor=${o.color || "#000000"}`,
      `align=${o.align || "center"}`, `verticalAlign=${o.valign || "middle"}`,
      o.bold ? "fontStyle=1" : "", `spacingLeft=${o.pad ?? 6}`, `spacingRight=${o.pad ?? 6}`,
    ].filter(Boolean).join(";") + ";";
    return this.vertex(this.uid(), label, x, y, w, h, style, o.kind || "node", o.check ?? true);
  }

  // borderless text
  text(x, y, w, label, o = {}) {
    const lines = String(label).split("\n").length;
    const h = o.h || Math.max(18, lines * ((o.size || FS) + 4));
    const style = [
      FONT, "text", "strokeColor=none", "fillColor=none",
      `fontSize=${o.size || FS}`, `fontColor=${o.color || "#000000"}`,
      `align=${o.align || "left"}`, `verticalAlign=${o.valign || "middle"}`,
      o.bold ? "fontStyle=1" : o.italic ? "fontStyle=2" : o.underline ? "fontStyle=4" : "",
      "spacingLeft=0", "spacingRight=0", "spacingTop=0", "spacingBottom=0",
    ].filter(Boolean).join(";") + ";";
    this.vertex(this.uid(), label, x, y, w, h, style, o.kind || "node", o.check ?? true);
    return y + h;
  }

  // heading inside the content area
  heading(x, y, w, label, size = 15) { return this.text(x, y, w, label, { bold: true, size, h: size + 8 }); }

  // labelled input box; returns the y below it
  input(x, y, w, label, value = "", o = {}) {
    if (label) this.text(x, y, w, label, { h: 16 });
    const by = label ? y + 18 : y, h = o.h || 26;
    this.box(x, by, w, h, value, { align: "left", valign: o.h ? "top" : "middle", color: o.filled ? "#000000" : "#808080" });
    return by + h;
  }

  // dropdown: input with a "▾" marker
  select(x, y, w, label, value = "", o = {}) {
    if (label) this.text(x, y, w, label, { h: 16 });
    const by = label ? y + 18 : y;
    this.box(x, by, w, 26, value, { align: "left", color: o.filled === false ? "#808080" : "#000000" });
    this.text(x + w - 18, by + 4, 12, "▾", { h: 18, check: false, size: 13 });
    return by + 26;
  }

  button(x, y, w, label, o = {}) {
    this.box(x, y, w, o.h || 28, label, {
      rounded: true, fill: o.primary ? "#595959" : "#ffffff", color: o.primary ? "#ffffff" : "#000000",
      bold: !!o.primary, stroke: LINE,
    });
    return y + (o.h || 28);
  }

  checkbox(x, y, label, checked = false, w) {
    return this.text(x, y, w || 14 + label.length * 7, `${checked ? "☑" : "☐"} ${label}`, { h: 18 });
  }

  // radio group on one line: options = ["A", "B"], sel = index
  radio(x, y, options, sel = 0, gap = 24) {
    let cx = x;
    for (let i = 0; i < options.length; i++) {
      const w = 22 + options[i].length * 7;
      this.text(cx, y, w, `${i === sel ? "◉" : "○"} ${options[i]}`, { h: 18 });
      cx += w + gap;
    }
    return y + 18;
  }

  // image placeholder
  image(x, y, w, h, label = "image") {
    this.box(x, y, w, h, label, { fill: "#f2f2f2", stroke: SOFT, color: "#808080", size: 11 });
    return y + h;
  }

  // titled group box (container); returns content start y
  panel(x, y, w, h, title = "") {
    this.box(x, y, w, h, "", { stroke: SOFT, kind: "container" });
    if (title) this.text(x + 10, y + 6, w - 20, title, { bold: true, size: 13, h: 20 });
    return y + (title ? 32 : 10);
  }

  // table: cols = [[header, width], ...]; rows = [[cell, ...], ...]
  table(x, y, cols, rows, o = {}) {
    const rh = o.rowH || 26;
    const w = cols.reduce((s, c) => s + c[1], 0);
    const h = rh * (rows.length + 1);
    // the whole table is one checked node; its cells are drawn unchecked
    this.vertex(this.uid(), "", x, y, w, h, "rounded=0;fillColor=none;strokeColor=" + LINE + ";", "node", true);
    let cx = x;
    for (const [hd, cw] of cols) {
      this.box(cx, y, cw, rh, hd, { fill: FILL, bold: true, check: false, align: "left" });
      cx += cw;
    }
    rows.forEach((r, i) => {
      let rx = x;
      r.forEach((cell, j) => {
        const cw = cols[j][1];
        const isBtn = typeof cell === "string" && /^\[.*\]$/.test(cell);
        this.box(rx, y + rh * (i + 1), cw, rh, isBtn ? "" : cell, { check: false, align: "left", size: o.size || FS });
        if (isBtn) {
          // one or more inline buttons, e.g. "[Edit] [Delete]"
          const labels = cell.match(/\[([^\]]+)\]/g).map((s) => s.slice(1, -1));
          let bx = rx + 6;
          for (const l of labels) {
            const bw = 14 + l.length * 7;
            this.box(bx, y + rh * (i + 1) + 3, bw, rh - 6, l, { rounded: true, check: false, size: 11, pad: 2 });
            bx += bw + 6;
          }
        }
        rx += cw;
      });
    });
    return y + h;
  }

  // top navigation bar of a portal; links: array of strings, right: array of strings
  // (the active link is underlined); returns y below the bar
  navbar(y, brand, links, right = [], active = -1) {
    this.box(0, y, this.W, 40, "", { fill: "#f7f7f7", stroke: LINE, kind: "container" });
    this.text(14, y + 10, 110, brand, { bold: true, size: 15, h: 20 });
    let x = 130;
    links.forEach((l, i) => {
      const w = 12 + l.length * 7.2;
      this.text(x, y + 11, w, l, { h: 18, underline: i === active, bold: i === active });
      x += w + 10;
    });
    let rx = this.W - 12;
    for (const r of [...right].reverse()) {
      const w = 16 + r.length * 7.2;
      rx -= w;
      this.box(rx, y + 7, w, 26, r, { rounded: true, size: 12, pad: 2 });
      rx -= 8;
    }
    return y + 40;
  }

  // left sidebar of the staff / admin portals
  sidebar(y, w, items, active = -1, title = "") {
    this.box(0, y, w, this.H - y, "", { fill: "#f7f7f7", stroke: LINE, kind: "container" });
    let cy = y + 12;
    if (title) { this.text(12, cy, w - 20, title, { bold: true, size: 12, h: 18, color: "#555555" }); cy += 26; }
    items.forEach((it, i) => {
      if (i === active) this.box(6, cy - 3, w - 12, 24, "", { fill: FILL, stroke: FILL, kind: "container" });
      this.text(14, cy, w - 24, it, { h: 18, bold: i === active });
      cy += 28;
    });
    return y;
  }
}

// shared headers ---------------------------------------------------------------
// visitors and customers see the same links; the brand returns to the homepage
export const PUBLIC_LINKS = ["Menu", "Promotions", "About", "Contact"];
export function guestBar(wf, active = -1) { return wf.navbar(26, "KACoffee", PUBLIC_LINKS, ["Cart (4)", "Log In", "Register"], active); }
// cart: header cart label; "Cart (0)" once the order is placed and the cart emptied (UC002)
export function customerBar(wf, active = -1, cart = "Cart (4)") { return wf.navbar(26, "KACoffee", PUBLIC_LINKS, [cart, "Alerts (3)", "Account", "Log Out"], active); }
export const STAFF_MENU = ["Order Status", "New Order (POS)", "Bottle Exchange"];
export const MANAGER_MENU = ["Dashboard", "Deliveries", "Employees", "Audit Log"];
export const ADMIN_MENU = ["Dashboard", "Deliveries", "Employees", "Audit Log", "Branches", "Targets",
  "Categories", "Products", "Discount Codes", "Bottle Exchanges", "System Settings"];
export function employeeBar(wf, portal, who) {
  return wf.navbar(26, "KACoffee", [portal], [who, "Log Out"], 0);
}
