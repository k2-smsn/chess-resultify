import { describe, expect, it } from "vitest";
import { withHead } from "../scripts/lib/page-head.ts";
import { eventTitle, gameTitle } from "../shared/titles.ts";

const TEMPLATE = `<head>
    <title>Site</title>
    <meta name="description" content="Site text." />
    <meta property="og:title" content="Site" />
    <meta property="og:description" content="Site text." />
  </head>`;

describe("withHead", () => {
  it("writes the title and description into all four tags", () => {
    const html = withHead(TEMPLATE, { title: "0–1 A vs B · Resultify", description: "B won." });
    expect(html).toContain("<title>0–1 A vs B · Resultify</title>");
    expect(html).toContain('<meta name="description" content="B won." />');
    expect(html).toContain('<meta property="og:title" content="0–1 A vs B · Resultify" />');
    expect(html).toContain('<meta property="og:description" content="B won." />');
    expect(html).not.toContain("Site");
  });

  it("escapes HTML and keeps dollar signs as written", () => {
    const html = withHead(TEMPLATE, { title: "<b>A & B</b>", description: `He said "go" for $& and it's done.` });
    expect(html).toContain("<title>&lt;b&gt;A &amp; B&lt;/b&gt;</title>");
    expect(html).toContain('content="He said &quot;go&quot; for $&amp; and it&#39;s done."');
  });

  it("stops when a tag is missing", () => {
    expect(() => withHead("<title>Site</title>", { title: "T", description: "D" })).toThrow(/description/);
  });
});

describe("page titles", () => {
  it("names a game by result and surnames, and an event by its name", () => {
    const game = { result: "0-1" as const, white: { name: "Gukesh D" }, black: { name: "Sindarov, Javokhir" } };
    expect(gameTitle(game)).toBe("0–1 Gukesh D vs Sindarov · Resultify");
    expect(eventTitle("FIDE World Chess Championship 2026")).toBe("FIDE World Chess Championship 2026 · Resultify");
  });
});
