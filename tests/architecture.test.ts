import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";

const importsOf = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?\s*"(\.[^"]+)"/g)].map((match) => path.posix.join(path.posix.dirname(file), match[1]!));
const files = globSync("{server,src,shared}/**/*.{ts,tsx}").map((file) => file.replaceAll("\\", "/"));
const layerOf = (file: string) => /^server\/modules\/([^/]+)\/(domain|application|infrastructure|http)\//.exec(file);
const ALLOWED: Record<string, string[]> = {
  domain: ["domain"],
  application: ["domain", "application"],
  infrastructure: ["domain", "application", "infrastructure"],
  http: ["domain", "application", "http"],
};

test("module chỉ dùng nhau qua index.ts, lớp trong không phụ thuộc lớp ngoài", () => {
  const problems: string[] = [];
  for (const file of files) {
    const from = layerOf(file);
    const owner = /^server\/modules\/([^/]+)\//.exec(file)?.[1];
    for (const target of importsOf(file)) {
      const to = layerOf(target);
      if (to && to[1] !== owner) problems.push(`${file} -> ${target}`);
      if (from && to && from[1] === to[1] && !ALLOWED[from[2]!]!.includes(to[2]!)) problems.push(`${file} -> ${target}`);
      if (from && /^server\/(platform|app)/.test(target)) problems.push(`${file} -> ${target}`);
      if (/^src\//.test(file) && /^server\//.test(target)) problems.push(`${file} -> ${target}`);
      if (/^shared\//.test(file) && !/^shared\//.test(target)) problems.push(`${file} -> ${target}`);
      if (/^server\/kernel\//.test(file) && !/^server\/kernel\//.test(target)) problems.push(`${file} -> ${target}`);
    }
  }
  expect(files.length).toBeGreaterThan(20);
  expect(problems).toEqual([]);
});
