/**
 * Which statements read which names. Used to hold back data that depends on a Query that has no
 * result yet: while it loads, `TextContent(@Count(living.rows) + " lights on")` would show the
 * Query's default ("0 lights on") as if it were real. The surface draws a placeholder instead.
 *
 * A light text scan (not the lang-core parser): statements are `name = expression` lines, string
 * literals are dropped, and the names left that are not object keys, member names, calls or
 * @builtins are the references. Loop variables of @Each show up too; they never match a statement.
 */

const STATEMENT = /^\s*(\$?[A-Za-z_]\w*)\s*=(?!=)\s*(.*)$/;
const STRING = /"(?:[^"\\]|\\.)*"?/g;
const NAME = /\$?[A-Za-z_]\w*/g;
const KEYWORDS = new Set(["true", "false", "null"]);

export interface ProgramDeps {
  /** statement -> names its expression reads */
  reads: Map<string, Set<string>>;
  /** statements whose expression is a component call (their children are drawn on their own) */
  elements: Set<string>;
}

export function scanProgram(text: string | null, isComponent: (name: string) => boolean): ProgramDeps {
  const reads = new Map<string, Set<string>>();
  const elements = new Set<string>();
  for (const line of (text ?? "").split("\n")) {
    const m = STATEMENT.exec(line);
    if (!m) continue;
    const [, name, expr] = m;
    const call = /^([A-Z]\w*)\s*\(/.exec(expr);
    if (call && isComponent(call[1])) elements.add(name);
    const names = new Set<string>();
    const bare = expr.replace(STRING, '""');
    for (const n of bare.matchAll(NAME)) {
      const start = n.index;
      const end = start + n[0].length;
      const before = bare[start - 1] ?? "";
      const prev = bare.slice(0, start).trimEnd().slice(-1);
      const next = bare.slice(end).trimStart()[0] ?? "";
      if (/[\w.@$]/.test(before)) continue; // member name, @builtin, part of a number
      if (next === "(") continue; // a call
      if (next === ":" && (prev === "{" || prev === ",")) continue; // an object key
      if (!KEYWORDS.has(n[0])) names.add(n[0]);
    }
    reads.set(name, names);
  }
  return { reads, elements };
}

/**
 * The names in `targets` that statement `id` reads, directly or through value statements
 * (`count = @Count(q.rows)`). Element statements are not followed: a Section that lists a
 * TextContent does not itself depend on the TextContent's query.
 */
export function readsAny(deps: ProgramDeps, id: string, targets: Set<string>): string[] {
  const found = new Set<string>();
  const seen = new Set<string>();
  const walk = (stmt: string) => {
    if (seen.has(stmt)) return;
    seen.add(stmt);
    for (const n of deps.reads.get(stmt) ?? []) {
      if (targets.has(n)) found.add(n);
      else if (deps.reads.has(n) && !deps.elements.has(n)) walk(n);
    }
  };
  walk(id);
  return [...found];
}
