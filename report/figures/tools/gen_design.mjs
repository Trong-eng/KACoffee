// Generates the LaTeX tables of report sections 4.1-4.3 from schema.json,
// design_tables.mjs and design_classes.mjs:
//   tables/design/classes_{model,view,control}.tex   (4.2 class specifications)
//   tables/design/db_list.tex, db_detail.tex         (4.3 data storage)
//   tables/design/analysis_map.tex, uc_trace.tex     (4.1 traceability)
// Usage: node report/figures/tools/gen_design.mjs
import fs from "node:fs";
import path from "node:path";
import { FIG_DIR } from "./lib.mjs";
import { TABLES, TABLE_ORDER } from "./design_tables.mjs";
import { MODEL, VIEW, CONTROL, ANALYSIS_MAP, VIEW_GROUPS, CONTROL_GROUPS } from "./design_classes.mjs";

const REPORT = path.resolve(FIG_DIR, "..");
const OUT = path.join(REPORT, "tables", "design");
fs.mkdirSync(OUT, { recursive: true });
const schema = JSON.parse(fs.readFileSync(path.join(FIG_DIR, "tools", "schema.json"), "utf8"));
const byTable = Object.fromEntries(schema.map((t) => [t.table, t]));

// ---- escaping: identifiers/types get break points, descriptions are LaTeX already
const esc = (s) => String(s)
  .replace(/\\/g, "\\textbackslash{}").replace(/([_&%#$])/g, "\\$1")
  .replace(/</g, "\\textless{}").replace(/>/g, "\\textgreater{}").replace(/\|/g, "\\textbar{}");
const brk = (s) => {
  // break after ( , < | _ and inside long camelCase words; never between "(" and ")"
  let t = String(s).replace(/[A-Za-z]{12,}/g, (w) => w.replace(/(?<=.{5})([A-Z])/g, "\u0001$1"));
  t = esc(t).replace(/\u0001/g, "\\allowbreak{}");
  return t.replace(/(\((?!\))|,|\\textless\{\}|\\textbar\{\}|\\_)/g, "$1\\allowbreak{}");
};
// descriptions: allow a line break after each escaped underscore
const soft = (t) => String(t).replace(/\\_/g, "\\_\\allowbreak{}").replace(/(\w)\.(?=[a-z])/g, "$1.\\allowbreak{}");
// End of a table row after which longtable must not break the page. "\\*" alone is
// not enough: longtable's \hline adds its own break point between its two rules,
// so the rule of a tied row is drawn with that break point disabled.
const TIE = " \\\\* \\KCkeephline";
const TIE_DEF = "\\makeatletter\\providecommand\\KCkeephline{\\noalign{\\global\\@lowpenalty=-\\@M}\\hline"
  + "\\noalign{\\global\\@lowpenalty=51\\relax}}\\makeatother";
const write = (name, text) => {
  const lines = text.split("\n");
  lines.splice(1, 0, TIE_DEF); // after the "generated" comment
  fs.writeFileSync(path.join(OUT, name), lines.join("\n"));
  console.log(`tables/design/${name}`);
};

// ---- table helpers (template layout; longtable without caption does not count)
// Heights are estimated in units of the body \baselineskip (12pt, stretch 1.15):
// a \small row of k lines takes about (k + 0.15) * 0.94 of them.
const plain = (t) => String(t).replace(/\\allowbreak\{\}/g, "").replace(/\\text\w+\{\}/g, "x")
  .replace(/\\[a-zA-Z]+/g, "").replace(/[{}$\\]/g, "");
const cellLines = (t, w) => Math.max(1, Math.ceil(plain(t).length * 0.151 / (w - 0.15)));
const rowH = (cells, widths) => (Math.max(...cells.map((c, i) => cellLines(c, widths[i]))) + 0.15) * 0.83;
const ns = (h) => `\\Needspace{${(Math.ceil(h * 10) / 10).toFixed(1)}\\baselineskip}`;
// A table whose rows take at most SHORT lines never breaks; a longer one keeps
// at least two rows and MINPART lines of rows on each side of a page break, so
// that no page holds a single row or two short rows of it.
// A heading block of at most WHOLE lines is kept on one page as a whole.
const SHORT = 8, MINPART = 3.5, WHOLE = 13, LAST = 30;
const layout = (widths, head, rows) => {
  const h = rows.map((r) => rowH(r, widths)), total = h.reduce((s, x) => s + x, 0);
  const pre = h.map((_, i) => h.slice(0, i + 1).reduce((s, x) => s + x, 0));
  const n = h.length;
  const ok = h.map((_, i) => total > SHORT && i >= 1 && n - i - 1 >= 2 && pre[i] >= MINPART && total - pre[i] >= MINPART);
  const tie = h.map((_, i) => i < n - 1 && !ok[i]);
  const k = ok.indexOf(true), first = k < 0 ? total : pre[k];
  // space needed before the table may start, and its full height
  return { tie, start: 0.7 + rowH(head, widths) + first + 0.3, full: 0.7 + rowH(head, widths) + total };
};
const longtable = (cols, widths, head, rows) => {
  const { tie } = layout(widths, head, rows);
  return [
    "{\\footnotesize\\setlength{\\tabcolsep}{4pt}",
    `\\begin{longtable}{${cols}}`,
    "  \\hline", `  ${head.join(" & ")}${TIE}`, "  \\endfirsthead", "  \\hline", `  ${head.join(" & ")} \\\\ \\hline`, "  \\endhead",
    ...rows.map((r, i) => `  ${r.join(" & ")}${tie[i] ? TIE : " \\\\ \\hline"}`),
    "\\end{longtable}}", "\\addtocounter{table}{-1}", "",
  ].join("\n");
};
const B = (s) => `\\textbf{${s}}`;
const TW = 16, SEP = 0.141; // text width and \tabcolsep (4pt) in cm
const ATTR_W = [3.9, 3.5, 2.1, TW - 9.5 - 8 * SEP];
const METH_W = [3.5, 3.1, 2.5, 2.1, TW - 11.2 - 10 * SEP];
const ATTR_COLS = "|L{3.9cm}|L{3.5cm}|L{2.1cm}|L{\\dimexpr\\textwidth-9.5cm-8\\tabcolsep-5\\arrayrulewidth\\relax}|";
const METH_COLS = "|L{3.5cm}|L{3.1cm}|L{2.5cm}|L{2.1cm}|L{\\dimexpr\\textwidth-11.2cm-10\\tabcolsep-6\\arrayrulewidth\\relax}|";
const ATTR_HEAD = [B("Attribute"), B("Datatype"), B("Accessibility"), B("Description")];
const METH_HEAD = [B("Method"), B("Input"), B("Output"), B("Accessibility"), B("Description")];
const attrRows = (attrs) => attrs.map(([n, t, d]) => [brk(n), brk(t), "private", soft(d)]);
const methRows = (methods) => methods.map(([sig, i, o, a, d]) => [brk(sig), brk(i), brk(o), a, soft(d)]);
const paraLines = (t) => Math.ceil(plain(t).length * 0.2 / TW);

// design datatype of a column; a nullable column is written "T | null"
const designType = (c) => {
  const t = c.type.startsWith("VARCHAR") || c.type === "TEXT" ? "string"
    : { INT: "int", BOOLEAN: "boolean", DATETIME: "datetime" }[c.type] || c.type.toLowerCase();
  return c.nullable ? `${t} | null` : t;
};

function classBlock(name, desc, attrs, methods, ucs, last = false) {
  // \Needspace keeps the heading and description with the start of the first
  // table, or the whole block when it is short (at most about 30% of a page);
  // the last class before a \clearpage is kept whole up to LAST lines
  const aRows = attrRows(attrs), mRows = methRows(methods);
  const headH = 1.5 + paraLines(`Description: ${desc}`) + 0.5 + (ucs ? 1.2 : 0);
  const a = layout(ATTR_W, ATTR_HEAD, aRows), m = layout(METH_W, METH_HEAD, mRows);
  const mStart = 1.2 + m.start;
  const aStart = attrs.length ? 1.2 + a.start : 1.2 + mStart;
  const whole = headH + (attrs.length ? 1.2 + a.full : 1.2) + 1.2 + m.full;
  const parts = [ns(whole <= (last ? LAST : WHOLE) ? whole : headH + aStart), `\\paragraph{Class ${esc(name)}}`, "", `\\textbf{Description:} ${soft(desc)}`, ""];
  if (ucs) parts.push(`\\textbf{Use cases:} ${ucs}.`, "");
  if (attrs.length) parts.push("\\textbf{Attributes:}", "", longtable(ATTR_COLS, ATTR_W, ATTR_HEAD, aRows));
  else parts.push("\\textbf{Attributes:} none; the class keeps no state between requests.", "");
  parts.push(`${ns(mStart)}\\textbf{Methods:}`, "", longtable(METH_COLS, METH_W, METH_HEAD, mRows));
  return parts.join("\n");
}

// ---- 4.2.1 Model package
const modelOrder = TABLE_ORDER.map((t) => TABLES[t].cls);
for (const c of Object.keys(MODEL)) if (!modelOrder.includes(c)) throw new Error(`model class without table: ${c}`);
let model = "% Generated by figures/tools/gen_design.mjs -- do not edit by hand.\n\n";
for (const tname of TABLE_ORDER) {
  const t = TABLES[tname], cls = t.cls, m = MODEL[cls];
  if (!m) throw new Error(`no MODEL entry for ${cls}`);
  const cols = byTable[tname].columns;
  for (const c of cols) if (!(c.name in t.cols)) throw new Error(`no description for ${tname}.${c.name}`);
  for (const k of Object.keys(t.cols)) if (!cols.find((c) => c.name === k)) throw new Error(`described column not in schema: ${tname}.${k}`);
  const attrs = cols.map((c) => [c.name, designType(c), t.cols[c.name]]).concat(m.assoc || []);
  model += classBlock(cls, m.desc, attrs, m.methods, undefined, tname === TABLE_ORDER.at(-1)) + "\n";
}
write("classes_model.tex", model);

// ---- 4.2.2 View and 4.2.3 Control packages (grouped as in the class diagrams)
function groupFile(classes, groups) {
  let s = "% Generated by figures/tools/gen_design.mjs -- do not edit by hand.\n\n";
  const ordered = Object.keys(groups).flatMap((g) => Object.entries(classes).filter(([, c]) => c.group === g));
  ordered.forEach(([name, c], i) => {
    s += classBlock(name, c.desc, c.attrs, c.methods, c.ucs.join(", "), i === ordered.length - 1) + "\n";
  });
  return s;
}
write("classes_view.tex", groupFile(VIEW, VIEW_GROUPS));
write("classes_control.tex", groupFile(CONTROL, CONTROL_GROUPS));

// no page break after the first two or before the last two rows of a captioned table
const keepEnds = (rows) => rows.map((r, i) => (i < 2 || (i >= rows.length - 3 && i < rows.length - 1))
  ? r.replace(/ \\\\ \\hline$/, TIE) : r);

// ---- 4.1 traceability: analysis class -> design classes; use case -> classes
write("analysis_map.tex", [
  "% Generated by figures/tools/gen_design.mjs -- do not edit by hand.",
  "\\begin{longtable}{|L{5.4cm}|L{\\dimexpr\\textwidth-5.4cm-4\\tabcolsep-3\\arrayrulewidth\\relax}|}",
  "  \\caption{Mapping of the analysis classes of Section~\\ref{sec:sequence} to design classes}\\label{tab:analysis-map}\\\\",
  "  \\hline", "  \\textbf{Analysis class} & \\textbf{Design class(es)} \\\\ \\hline", "  \\endfirsthead",
  "  \\hline", "  \\textbf{Analysis class} & \\textbf{Design class(es)} \\\\ \\hline", "  \\endhead",
  ...keepEnds(ANALYSIS_MAP.map(([a, d]) => `  ${a} & ${esc(d)} \\\\ \\hline`)),
  "\\end{longtable}", "",
].join("\n"));

const ucNames = {};
const cat = fs.readFileSync(path.join(REPORT, "chapters", "03_analysis.tex"), "utf8");
for (const m of cat.matchAll(/^\s*(UC\d{3}) & ([^&]+) & /gm)) ucNames[m[1]] = m[2].trim();
const rows = [];
for (const uc of Object.keys(ucNames).sort()) {
  const v = Object.entries(VIEW).filter(([, c]) => c.ucs.includes(uc)).map(([n]) => n);
  const c = Object.entries(CONTROL).filter(([, c]) => c.ucs.includes(uc)).map(([n]) => n);
  if (!v.length || !c.length) throw new Error(`use case without view or controller: ${uc}`);
  rows.push(`  ${uc} ${ucNames[uc]} & ${v.map(brk).join(", ")} & ${c.map(brk).join(", ")} \\\\ \\hline`);
}
write("uc_trace.tex", [
  "% Generated by figures/tools/gen_design.mjs -- do not edit by hand.",
  "\\Needspace{10\\baselineskip}",
  "{\\small",
  "\\begin{longtable}{|L{4.6cm}|L{4.6cm}|L{\\dimexpr\\textwidth-9.2cm-6\\tabcolsep-4\\arrayrulewidth\\relax}|}",
  "  \\caption{Use cases and the View and Controller classes that realise them}\\label{tab:uc-trace}\\\\",
  "  \\hline", "  \\textbf{Use case} & \\textbf{View classes} & \\textbf{Controller classes} \\\\ \\hline", "  \\endfirsthead",
  "  \\hline", "  \\textbf{Use case} & \\textbf{View classes} & \\textbf{Controller classes} \\\\ \\hline", "  \\endhead",
  ...keepEnds(rows), "\\end{longtable}}", "",
].join("\n"));

// ---- 4.3 data storage
write("db_list.tex", [
  "% Generated by figures/tools/gen_design.mjs -- do not edit by hand.",
  "\\begin{longtable}{|C{1.3cm}|L{4.8cm}|L{\\dimexpr\\textwidth-6.1cm-6\\tabcolsep-4\\arrayrulewidth\\relax}|}",
  "  \\caption{Tables of the KACoffee database}\\label{tab:db-tables}\\\\",
  "  \\hline", "  \\textbf{Index} & \\textbf{Table Name} & \\textbf{Description} \\\\ \\hline", "  \\endfirsthead",
  "  \\hline", "  \\textbf{Index} & \\textbf{Table Name} & \\textbf{Description} \\\\ \\hline", "  \\endhead",
  ...keepEnds(TABLE_ORDER.map((t, i) => `  ${i + 1} & ${brk(t)} & ${TABLES[t].desc} \\\\ \\hline`)),
  "\\end{longtable}", "",
].join("\n"));

const DB_W = [1.0, 2.9, 2.75, 1.7, 2.4, TW - 10.75 - 12 * SEP];
const DB_COLS = "|C{1.0cm}|L{2.9cm}|L{2.75cm}|C{1.7cm}|L{2.4cm}|L{\\dimexpr\\textwidth-10.75cm-12\\tabcolsep-7\\arrayrulewidth\\relax}|";
const DB_HEAD = [B("Index"), B("Fieldname"), B("Datatype"), B("Nullable"), B("Constraint"), B("Description")];
const constraint = (c) => {
  const k = [];
  if (c.pk) k.push("Primary key");
  if (c.fk) k.push(`Foreign key (${brk(c.fk)})`);
  if (c.unique) k.push("Unique");
  if (c.index && !c.pk) k.push("Indexed");
  if (c.default !== null && c.default !== undefined) {
    const v = c.default === true ? "true" : c.default === false ? "false" : typeof c.default === "number" ? String(c.default)
      : c.default === "current time" ? "current time" : String(c.default).length > 14 ? "brand text" : brk(c.default);
    k.push(`Default ${v}`);
  }
  if (c.onupdate) k.push("Set on update");
  return k.join("; ");
};
let detail = "% Generated by figures/tools/gen_design.mjs -- do not edit by hand.\n\n";
for (const tname of TABLE_ORDER) {
  const t = TABLES[tname];
  const rows = byTable[tname].columns.map((c, i) => [String(i + 1), brk(c.name), c.type, c.nullable ? "Yes" : "No", constraint(c), soft(t.cols[c.name])]);
  const intro = `${t.desc} It stores the attributes of class ${esc(t.cls)}.`;
  const headH = 1.5 + paraLines(intro) + 0.5, l = layout(DB_W, DB_HEAD, rows), whole = headH + l.full;
  detail += `${ns(whole <= WHOLE ? whole : headH + l.start)}\n\\paragraph{Table ${esc(tname)}}\n\n${intro}\n\n`;
  detail += longtable(DB_COLS, DB_W, DB_HEAD, rows) + "\n";
}
write("db_detail.tex", detail);

const nCols = schema.reduce((s, t) => s + t.columns.length, 0);
console.log(`model ${Object.keys(MODEL).length}, view ${Object.keys(VIEW).length}, control ${Object.keys(CONTROL).length} classes; ${schema.length} tables, ${nCols} columns`);
