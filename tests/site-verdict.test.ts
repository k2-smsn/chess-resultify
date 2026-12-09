import { describe, expect, it } from "vitest";
import { splitVerdict } from "../src/lib/highlight.ts";

describe("splitVerdict", () => {
  it("marks each keyword with its tier and keeps the text around it", () => {
    const pieces = splitVerdict("Sindarov won after Gukesh blundered in time trouble, a must read.", [
      { text: "must read", tier: "gold" },
      { text: "Blundered in time trouble", tier: "green" },
    ]);
    expect(pieces).toEqual([
      { text: "Sindarov won after Gukesh ", tier: null },
      { text: "blundered in time trouble", tier: "green" },
      { text: ", a ", tier: null },
      { text: "must read", tier: "gold" },
      { text: ".", tier: null },
    ]);
  });

  it("leaves the verdict plain when no keyword is found", () => {
    expect(splitVerdict("A quiet draw.", [{ text: "brilliant", tier: "gold" }, { text: "", tier: "grey" }])).toEqual([
      { text: "A quiet draw.", tier: null },
    ]);
  });
});
