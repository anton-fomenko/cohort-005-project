// Fails when a commit adds a file to one of the .oxlintrc.json overrides that
// switch a ratcheted rule off. Those lists hold files that already broke the
// rule when it arrived, and they only shrink. The commit that brings in a rule
// may create its list.
// Usage: tsx scripts/check-lint-exemptions.ts (lint-staged passes the config
// path as an argument; it is ignored, the check always reads .oxlintrc.json)

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const CONFIG = ".oxlintrc.json";
const RATCHETED_RULES = [
  "max-lines",
  "max-lines-per-function",
  "max-params",
  "max-depth",
  "standards/parse-at-the-edge",
  "standards/inject-the-clock",
];

// .oxlintrc.json is JSON with comments. Drops each comment outside a string.
export const stripComments = (text: string): string =>
  text.replace(
    /("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (_match, str: string | undefined) => (str === undefined ? "" : str)
  );

// Every "<rule> <file>" pair an override exempts from a ratcheted rule.
type Override = { files?: string[]; rules?: Record<string, unknown> };

export const exemptions = (configText: string): Set<string> => {
  const { overrides = [] }: { overrides?: Override[] } = JSON.parse(
    stripComments(configText)
  );
  return new Set(
    overrides.flatMap(({ files = [], rules = {} }) =>
      RATCHETED_RULES.filter((rule) => rules[rule] === "off").flatMap((rule) =>
        files.map((file) => `${rule} ${file}`)
      )
    )
  );
};

const ruleOf = (pair: string) => pair.split(" ")[0];

// Pairs new since `beforeText`, for rules that already had a list there.
export const addedExemptions = (
  beforeText: string,
  afterText: string
): string[] => {
  const before = exemptions(beforeText);
  const listed = new Set([...before].map(ruleOf));
  return [...exemptions(afterText)].filter(
    (pair) => listed.has(ruleOf(pair)) && !before.has(pair)
  );
};

const committedConfig = (): string | null => {
  try {
    return execFileSync("git", ["show", `HEAD:${CONFIG}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    return null; // No commit yet, or no config in it: nothing to compare.
  }
};

const main = () => {
  const before = committedConfig();
  if (before === null) return;
  const added = addedExemptions(before, readFileSync(CONFIG, "utf8"));
  if (added.length === 0) return;
  console.error(`${CONFIG} exempts new files from a rule:\n`);
  for (const pair of added) console.error(`  ${pair}`);
  console.error(`
These lists only shrink. Make the code fit the rule: split the long function
or the long file, group parameters into an object, parse input with a schema,
take the time as an argument. If an exemption is right, ask a person to add it.`);
  process.exit(1);
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
