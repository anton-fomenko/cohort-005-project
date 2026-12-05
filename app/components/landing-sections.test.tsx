import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import type { ReactNode } from "react";
import { LandingFooter, LandingHero, LandingStats } from "./landing-sections";

const CENTRING = ["text-center", "mx-auto"];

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

function centredClasses(markup: string) {
  return classLists(markup).flatMap((list) =>
    list.filter((name) => CENTRING.includes(name))
  );
}

describe("LandingHero", () => {
  const markup = render(<LandingHero />);

  it("centres only the page-width container, not the content in it", () => {
    expect(classLists(markup)[0]).toContain("mx-auto");
    expect(centredClasses(markup)).toEqual(["mx-auto"]);
  });

  it("does not centre the call to action row", () => {
    // The button centres its own label; only a flex row around it would centre the button.
    const centredRows = classLists(markup).filter(
      (list) => list.includes("justify-center") && !list.includes("inline-flex")
    );
    expect(centredRows).toEqual([]);
  });

  it("links the call to action to the course catalogue", () => {
    expect(markup).toContain('href="/courses"');
    expect(textOf(markup)).toContain("Browse Courses");
  });
});

describe("LandingStats", () => {
  const markup = render(<LandingStats totalCourses={4} totalCategories={5} />);

  it("centres only the page-width grid, not the stats in it", () => {
    expect(centredClasses(markup)).toEqual(["mx-auto"]);
  });

  it("shows the course and category counts", () => {
    expect(textOf(markup)).toBe(
      "4 Available Courses 5 Categories Self-paced Learn on your schedule"
    );
  });
});

describe("LandingFooter", () => {
  const markup = render(<LandingFooter />);

  it("centres only the page-width container, not the footer text", () => {
    expect(centredClasses(markup)).toEqual(["mx-auto"]);
    expect(textOf(markup)).toBe("Cadence");
  });
});
