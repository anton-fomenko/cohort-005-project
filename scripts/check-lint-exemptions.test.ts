import { describe, expect, it } from "vitest";
import {
  addedExemptions,
  exemptions,
  stripComments,
} from "./check-lint-exemptions";

const config = (overrides: unknown[]) =>
  `{
  // A comment, and a string that looks like one: "http://x"
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "overrides": ${JSON.stringify(overrides)}
}`;

const sizeOverride = (files: string[]) => ({
  files,
  rules: { "max-lines-per-function": "off" },
});

describe("stripComments", () => {
  it("drops comments and keeps // inside a string", () => {
    expect(
      JSON.parse(stripComments('{ /* a */ "url": "http://x" // b\n}'))
    ).toEqual({ url: "http://x" });
  });
});

describe("exemptions", () => {
  it("lists each file a ratcheted rule is switched off for", () => {
    expect(
      exemptions(
        config([
          {
            files: ["a.ts"],
            rules: { "max-lines": "off", "max-depth": "off" },
          },
        ])
      )
    ).toEqual(new Set(["max-lines a.ts", "max-depth a.ts"]));
  });

  it("ignores overrides that switch off any other rule", () => {
    expect(
      exemptions(config([{ files: ["a.ts"], rules: { "no-console": "off" } }]))
    ).toEqual(new Set());
  });

  it("ignores a size rule an override sets to anything but off", () => {
    expect(
      exemptions(
        config([{ files: ["a.ts"], rules: { "max-lines": ["error", 900] } }])
      )
    ).toEqual(new Set());
  });
});

describe("addedExemptions", () => {
  it("reports a file added to an exemption list", () => {
    expect(
      addedExemptions(
        config([sizeOverride(["a.ts"])]),
        config([sizeOverride(["a.ts", "b.ts"])])
      )
    ).toEqual(["max-lines-per-function b.ts"]);
  });

  it("allows removing a file from an exemption list", () => {
    expect(
      addedExemptions(
        config([sizeOverride(["a.ts", "b.ts"])]),
        config([sizeOverride(["a.ts"])])
      )
    ).toEqual([]);
  });

  it("reports a file moved to the exemption list of another rule", () => {
    expect(
      addedExemptions(
        config([
          sizeOverride(["a.ts"]),
          { files: ["b.ts"], rules: { "max-params": "off" } },
        ]),
        config([{ files: ["a.ts", "b.ts"], rules: { "max-params": "off" } }])
      )
    ).toEqual(["max-params a.ts"]);
  });

  it("lets the commit that brings in a rule create its list", () => {
    expect(
      addedExemptions(
        config([sizeOverride(["a.ts"])]),
        config([
          sizeOverride(["a.ts"]),
          {
            files: ["b.ts"],
            rules: { "standards/parse-at-the-edge": "off" },
          },
        ])
      )
    ).toEqual([]);
  });
});
