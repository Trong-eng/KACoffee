"""Read the SQLAlchemy models of the backend without importing them and
write report/figures/tools/schema.json: one entry per table with its columns,
SQL types, nullability, keys, defaults and the relationships of the class.

Usage (from the repository root): python report/figures/tools/extract_schema.py
"""
import ast
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[3]
MODELS = sorted((ROOT / "backend" / "app" / "modules").glob("*/models.py"))
OUT = pathlib.Path(__file__).with_name("schema.json")


def sql_type(node):
    """Turn String(50) / Integer / Text ... into a MySQL-style type name."""
    if isinstance(node, ast.Call):
        name = node.func.id if isinstance(node.func, ast.Name) else node.func.attr
        if name == "String":
            return f"VARCHAR({node.args[0].value})"
        if name == "ForeignKey":
            return None
        return name.upper()
    if isinstance(node, ast.Name):
        return {"Integer": "INT", "Text": "TEXT", "Boolean": "BOOLEAN", "DateTime": "DATETIME"}.get(node.id, node.id.upper())
    return None


def literal(node):
    try:
        return ast.literal_eval(node)
    except Exception:
        return ast.unparse(node)


tables = []
for path in MODELS:
    module = path.parent.name
    tree = ast.parse(path.read_text(encoding="utf8"))
    for cls in [n for n in tree.body if isinstance(n, ast.ClassDef)]:
        table = {"class": cls.name, "module": module, "table": None, "columns": [], "relationships": []}
        for stmt in cls.body:
            if isinstance(stmt, ast.Assign) and stmt.targets[0].id == "__tablename__":
                table["table"] = stmt.value.value
            if isinstance(stmt, ast.Assign) and isinstance(stmt.value, ast.Call) and getattr(stmt.value.func, "id", "") == "relationship":
                rel = {"name": stmt.targets[0].id, "target": stmt.value.args[0].value}
                for kw in stmt.value.keywords:
                    rel[kw.arg] = literal(kw.value)
                table["relationships"].append(rel)
            if not (isinstance(stmt, ast.AnnAssign) and isinstance(stmt.value, ast.Call)):
                continue
            if getattr(stmt.value.func, "id", "") != "mapped_column":
                continue
            ann = ast.unparse(stmt.annotation)
            col = {"name": stmt.target.id, "python": ann, "type": None, "nullable": "None" in ann,
                   "pk": False, "fk": None, "unique": False, "index": False, "default": None}
            for arg in stmt.value.args:
                t = sql_type(arg)
                if t:
                    col["type"] = t
                if isinstance(arg, ast.Call) and getattr(arg.func, "id", "") == "ForeignKey":
                    col["fk"] = arg.args[0].value
            for kw in stmt.value.keywords:
                v = literal(kw.value)
                if kw.arg == "primary_key":
                    col["pk"] = bool(v)
                elif kw.arg == "nullable":
                    col["nullable"] = bool(v)
                elif kw.arg == "unique":
                    col["unique"] = bool(v)
                elif kw.arg == "index":
                    col["index"] = bool(v)
                elif kw.arg == "default":
                    col["default"] = v if not isinstance(v, str) or not v.startswith("datetime") else "current time"
                elif kw.arg == "onupdate":
                    col["onupdate"] = True
            if col["type"] is None:  # mapped_column(primary_key=True) or FK only: infer from annotation
                col["type"] = "INT" if "int" in ann else "VARCHAR"
            if col["pk"]:
                col["nullable"] = False
            table["columns"].append(col)
        tables.append(table)

OUT.write_text(json.dumps(tables, indent=1), encoding="utf8")
print(f"{len(tables)} tables, {sum(len(t['columns']) for t in tables)} columns -> {OUT}")
