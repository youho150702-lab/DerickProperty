#!/usr/bin/env node
/**
 * Groups the "Connectivity & amenities" list by category (Train & transport, Education, Healthcare ...).
 * 1) types.ts: adds an optional  category?: string  to the Connectivity type
 * 2) shared.tsx: replaces ConnectivityList so it shows a small heading per category
 * Items without a category still work (they are shown as one list with no heading).
 *
 * Run from the project root:   node group-connectivity.js
 * Edited files are saved as <name>.bak first. A step is skipped, and explained, if the file looks different.
 */
const fs = require("fs");

if (!fs.existsSync("package.json") || !fs.existsSync("src")) {
  console.error("Run this from the project root (the folder with package.json and src).");
  process.exit(1);
}

const NEW_FN = `export function ConnectivityList({ items }: { items: Connectivity[] }) {
  // Group by \`category\`, keeping the order in which each category first appears
  const groups: { title: string; items: Connectivity[] }[] = [];
  for (const c of items) {
    const title = c.category ?? "";
    let group = groups.find((g) => g.title === title);
    if (!group) {
      group = { title, items: [] };
      groups.push(group);
    }
    group.items.push(c);
  }

  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <div key={g.title || "all"}>
          {g.title && <h3 className="mb-3 font-display text-lg font-semibold text-slate-900">{g.title}</h3>}
          <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {g.items.map((c, i) => (
              <li key={\`\${c.place}-\${i}\`} className={\`flex items-center gap-4 p-4 \${c.highlight ? "bg-amber-50" : ""}\`}>
                <span className="w-16 shrink-0 font-display text-xl font-semibold text-slate-900">{c.distance}</span>
                <span className="w-20 shrink-0 text-sm text-slate-500">{c.mode}</span>
                <span className="text-sm text-slate-800">{c.place}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
`;

// 1. types.ts
const typesPath = "src/data/types.ts";
if (!fs.existsSync(typesPath)) {
  console.log("SKIPPED " + typesPath + " (not found)");
} else {
  let t = fs.readFileSync(typesPath, "utf8");
  const m = t.match(/export interface Connectivity \{[^}]*\}/);
  if (!m) {
    console.log("SKIPPED " + typesPath + ". Manual: in interface Connectivity add the line   category?: string;");
  } else if (m[0].includes("category?")) {
    console.log("skipped (already)  " + typesPath);
  } else {
    fs.copyFileSync(typesPath, typesPath + ".bak");
    const patched = m[0].replace(/\n\}$/, "\n  category?: string; // e.g. \"Train & transport\", used to group the list\n}");
    t = t.replace(m[0], patched);
    fs.writeFileSync(typesPath, t, "utf8");
    console.log("patched            " + typesPath);
  }
}

// 2. shared.tsx
const sharedPath = "src/components/detail/shared.tsx";
if (!fs.existsSync(sharedPath)) {
  console.log("SKIPPED " + sharedPath + " (not found)");
} else {
  let s = fs.readFileSync(sharedPath, "utf8");
  const start = s.indexOf("export function ConnectivityList(");
  const end = start === -1 ? -1 : s.indexOf("\n}\n", start);
  if (start === -1 || end === -1) {
    console.log("SKIPPED " + sharedPath + " (ConnectivityList not found)");
  } else if (s.slice(start, end).includes("groups")) {
    console.log("skipped (already)  " + sharedPath);
  } else {
    fs.copyFileSync(sharedPath, sharedPath + ".bak");
    s = s.slice(0, start) + NEW_FN.replace(/\n$/, "") + s.slice(end + 2);
    fs.writeFileSync(sharedPath, s, "utf8");
    console.log("patched            " + sharedPath);
  }
}

console.log("\nNext: add  category: \"...\"  to the items in your connectivity list (see instructions), then npm run build.");
