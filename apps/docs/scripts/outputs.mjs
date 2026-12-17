// Reads each function's real return type from the package sources with the TypeScript checker
// and writes it to reference/outputs.json ({ package: { $name: kind } }; no entry = returns nothing).
// Needs the JavaScript TypeScript API (typescript 5 or 6; 7 has none): TS=<path to that typescript package> node scripts/outputs.mjs B:/Development/Defeat
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const defeat = process.argv[2];
if (!defeat) throw new Error("usage: node scripts/outputs.mjs <path to Defeat folder>");

const REPOS = {
  defeatscript: "DefeatScript",
  "defeat-db": "DefeatDB",
  "defeat-canvas": "DefeatCanvas",
  "defeat-music": "DefeatMusic",
  "defeat-linked": "DefeatLinked",
  "defeat-minecraft": "DefeatMinecraft",
};

function kindOf(checker, type) {
  if (type.isUnion()) {
    const kinds = new Set(type.types.map((t) => kindOf(checker, t)).filter(Boolean));
    if (kinds.size === 0) return undefined;
    if (kinds.size === 1) return [...kinds][0];
    return "any";
  }
  const f = type.flags;
  const ts = kindOf.ts;
  if (f & (ts.TypeFlags.Undefined | ts.TypeFlags.Void | ts.TypeFlags.Null | ts.TypeFlags.Never)) return undefined;
  if (f & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) return "any";
  if (f & ts.TypeFlags.StringLike) return "string";
  if (f & ts.TypeFlags.NumberLike) return "number";
  if (f & ts.TypeFlags.BigIntLike) return "number";
  if (f & ts.TypeFlags.BooleanLike) return "bool";
  const promised = checker.getPromisedTypeOfPromise(type);
  if (promised) return kindOf(checker, promised);
  if (checker.isArrayType(type) || checker.isTupleType(type)) return "array";
  const name = type.aliasSymbol?.name ?? type.symbol?.name;
  if (name === "Signal" || name === "Value" || name === "Result") return name === "Signal" ? undefined : "any";
  if (f & ts.TypeFlags.Object) return "json";
  return "any";
}

function returnType(ts, checker, fn) {
  if (!ts.isArrowFunction(fn) && !ts.isFunctionExpression(fn) && !ts.isMethodDeclaration(fn)) return undefined;
  if (fn.body && !ts.isBlock(fn.body)) return kindOf(checker, checker.getTypeAtLocation(fn.body));
  const kinds = new Set();
  const visit = (node) => {
    if (node !== fn.body && ts.isFunctionLike(node)) return;
    if (ts.isReturnStatement(node) && node.expression) {
      const k = kindOf(checker, checker.getTypeAtLocation(node.expression));
      if (k) kinds.add(k);
    }
    ts.forEachChild(node, visit);
  };
  visit(fn.body);
  return kinds.size === 0 ? undefined : kinds.size === 1 ? [...kinds][0] : "any";
}

const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function outputs(dir) {
  const ts = createRequire(import.meta.url)(process.env.TS ?? "typescript");
  kindOf.ts = ts;
  const cfg = ts.getParsedCommandLineOfConfigFile(join(dir, "tsconfig.json"), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic() {} });
  const program = ts.createProgram(cfg.fileNames, cfg.options);
  const checker = program.getTypeChecker();
  const named = {};
  const patterns = [];
  const runOf = (obj) => {
    const run = obj.properties.find((p) => p.name?.getText() === "run");
    return run && (ts.isPropertyAssignment(run) ? run.initializer : run);
  };
  const innerRun = (decl) => {
    let found;
    const visit = (n) => {
      if (found) return;
      if (ts.isObjectLiteralExpression(n) && n.properties.some((p) => p.name?.getText() === "name")) found = runOf(n);
      else ts.forEachChild(n, visit);
    };
    if (decl) visit(decl);
    return found;
  };
  const factoryKind = (call) => {
    let sym = checker.getSymbolAtLocation(call.expression);
    if (sym && sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
    const run = innerRun(sym?.valueDeclaration);
    const inner = run && returnType(ts, checker, run);
    if (run && !inner) return undefined;
    const fn = call.arguments.find((a) => ts.isArrowFunction(a) || ts.isFunctionExpression(a));
    if (fn) return returnType(ts, checker, fn);
    for (const a of call.arguments.slice(1)) {
      const sig = checker.getTypeAtLocation(a).getCallSignatures()[0];
      if (sig) return kindOf(checker, sig.getReturnType());
    }
    return inner;
  };
  // Name templates as strings with \0 where a value is unknown; a parameter bound to a literal argument is filled in.
  const templateText = (t, bind = new Map()) => {
    if (ts.isStringLiteral(t) || ts.isNoSubstitutionTemplateLiteral(t)) return t.text;
    if (!ts.isTemplateExpression(t)) return undefined;
    let out = t.head.text;
    for (const span of t.templateSpans) {
      const sym = ts.isIdentifier(span.expression) && checker.getSymbolAtLocation(span.expression);
      out += (sym ? bind.get(sym.valueDeclaration) : undefined) ?? "\0";
      out += span.literal.text;
    }
    return out;
  };
  const templatesIn = (root, bind) => {
    const found = [];
    const visit = (n) => {
      const t = ts.isTemplateExpression(n) ? templateText(n, bind) : undefined;
      if (t?.startsWith("$")) found.push(t);
      else ts.forEachChild(n, visit);
    };
    visit(root);
    return found;
  };
  const templatesOf = (node) => {
    if (ts.isAsExpression(node)) return templatesOf(node.expression);
    const direct = templateText(node);
    if (direct !== undefined) return [direct];
    if (!ts.isIdentifier(node)) return [];
    const decl = checker.getSymbolAtLocation(node)?.valueDeclaration;
    if (decl && ts.isVariableDeclaration(decl) && decl.initializer) return templatesOf(decl.initializer);
    const call = decl && ts.isBindingElement(decl) && decl.parent.parent.initializer;
    if (!call || !ts.isCallExpression(call)) return [];
    let sym = checker.getSymbolAtLocation(call.expression);
    const fn =
      sym?.valueDeclaration && ts.isVariableDeclaration(sym.valueDeclaration) ? sym.valueDeclaration.initializer : sym?.valueDeclaration;
    if (!fn || !ts.isFunctionLike(fn)) return [];
    const bind = new Map(
      fn.parameters.map((p, i) => [p, call.arguments[i] && ts.isStringLiteral(call.arguments[i]) ? call.arguments[i].text : undefined]),
    );
    return [...templatesIn(fn.body, bind), ...call.arguments.flatMap((a) => templatesIn(a))];
  };
  for (const file of program.getSourceFiles()) {
    if (file.isDeclarationFile || !file.fileName.includes("/src/")) continue;
    const visit = (node) => {
      const parent = node.parent;
      const isName =
        parent && ts.isPropertyAssignment(parent) && parent.name.getText() === "name" && ts.isObjectLiteralExpression(parent.parent);
      if (ts.isStringLiteral(node) && /^\$[A-Za-z_]\w*$/.test(node.text) && !(node.text in named)) {
        if (isName) {
          const run = runOf(parent.parent);
          if (run) named[node.text] = returnType(ts, checker, run) ?? null;
        } else if (ts.isCallExpression(parent) && parent.arguments[0] === node) {
          named[node.text] = factoryKind(parent) ?? null;
        }
      } else if (isName && node === parent.initializer && !ts.isStringLiteral(node) && runOf(parent.parent)) {
        const kind = returnType(ts, checker, runOf(parent.parent)) ?? null;
        for (const t of templatesOf(node)) {
          const parts = t.split("\0");
          patterns.push({ re: new RegExp(`^${parts.map(esc).join("(.+)")}$`), weight: parts.join("").length, kind });
        }
      }
      if (
        ts.isStringLiteral(node) &&
        /^\$[A-Za-z_]\w*$/.test(node.text) &&
        !(node.text in named) &&
        ts.isCallExpression(parent) &&
        parent.arguments.indexOf(node) > 0
      ) {
        const first = parent.arguments[0];
        if (ts.isCallExpression(first) && first.arguments[0]) {
          const a = first.arguments[0];
          if (ts.isObjectLiteralExpression(a) && runOf(a)) named[node.text] = returnType(ts, checker, runOf(a)) ?? null;
          else if (ts.isStringLiteral(a)) named[node.text] = factoryKind(first) ?? null;
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
  patterns.sort((a, b) => b.weight - a.weight);
  return (name) => (name in named ? named[name] : patterns.find((p) => p.re.test(name))?.kind);
}

const result = {};
for (const [pkg, repo] of Object.entries(REPOS)) {
  const data = JSON.parse(readFileSync(join(root, "reference/data", `${pkg}.json`), "utf8"));
  const lookup = outputs(join(defeat, repo));
  result[pkg] = {};
  const missing = [];
  for (const f of data.functions) {
    const kind = lookup(f.name);
    if (kind === undefined) missing.push(f.name);
    else if (kind) result[pkg][f.name] = kind;
  }
  console.log(
    `${pkg}: ${data.functions.length - missing.length}/${data.functions.length} resolved${missing.length ? `, unresolved: ${missing.join(" ")}` : ""}`,
  );
}
writeFileSync(join(root, "reference/outputs.json"), `${JSON.stringify(result, null, 2)}\n`);
