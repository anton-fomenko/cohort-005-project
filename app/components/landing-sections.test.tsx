import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import type { ReactNode } from "react";
import { LandingFooter, LandingHero, LandingStats } from "./landing-sections";

function render(node: ReactNode) {
  return renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
}

function classLists(markup: string) {
  return [...markup.matchAll(/class="([^"]*)"/g)].map((m) => m[1].split(" "));
}

function textOf(markup: string) {
  return markup
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function countWith(markup: string, className: string) {
  return classLists(markup).filter((list) => list.includes(className)).length;
}

describe("LandingHero", () => {
  const markup = render(<LandingHero />);

  it("left-aligns the headline, subtitle and call to action", () => {
    expect(classLists(markup)[0]).toContain("text-left");
    expect(countWith(markup, "text-center")).toBe(0);
    const ctaRows = classLists(markup).filter((list) =>
      list.includes("justify-start")
    );
    expect(ctaRows).toHaveLength(1);
    expect(ctaRows[0]).not.toContain("justify-center");
  });

  it("centres only the page-width container, not the content in it", () => {
    expect(classLists(markup)[0]).toContain("mx-auto");
    expect(countWith(markup, "mx-auto")).toBe(1);
  });

  it("links the call to action to the course catalogue", () => {
    expect(markup).toContain('href="/courses"');
    expect(textOf(markup)).toContain("Browse Courses");
  });
});

describe("LandingStats", () => {
  const markup = render(<LandingStats totalCourses={4} totalCategories={5} />);

  it("puts each icon beside its value, left-aligned", () => {
    const rows = classLists(markup).filter(
      (list) => list.includes("flex") && list.includes("text-left")
    );
    expect(rows).toHaveLength(3);
    expect(countWith(markup, "text-center")).toBe(0);
  });

  it("does not centre the icon tiles", () => {
    const tiles = classLists(markup).filter((list) => list.includes("size-12"));
    expect(tiles).toHaveLength(3);
    for (const tile of tiles) expect(tile).not.toContain("mx-auto");
  });

  it("shows the course and category counts", () => {
    expect(textOf(markup)).toBe(
      "4 Available Courses 5 Categories Self-paced Learn on your schedule"
    );
  });
});

describe("LandingFooter", () => {
  const markup = render(<LandingFooter />);

  it("left-aligns the footer text", () => {
    expect(countWith(markup, "text-left")).toBe(1);
    expect(countWith(markup, "text-center")).toBe(0);
    expect(textOf(markup)).toBe("Cadence");
  });
});
