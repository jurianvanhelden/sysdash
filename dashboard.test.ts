
import { describe, it, expect } from "vitest";
import { sortSystems, summarizeSystems } from "./lib/dashboard";
import type { System } from "./data/systems";

const testSystems: System[] = [
  {
    id: "cpu",
    title: "CPU",
    value: 95,
    unit: "%",
    limits: { warnHigh: 75, critHigh: 90 },
  },
  {
    id: "ram",
    title: "RAM",
    value: 50,
    unit: "%",
    limits: { warnHigh: 80, critHigh: 95 },
  },
  {
    id: "disk",
    title: "Disk",
    value: 85,
    unit: "%",
    limits: { warnHigh: 80, critHigh: 95 },
  },
];

describe("Dashboard", () => {
  it("sortiert kritisch vor Warnung vor OK", () => {
    const sorted = sortSystems([
      testSystems[1],
      testSystems[2],
      testSystems[0],
    ]);

    expect(sorted.map((s) => s.id)).toEqual([
      "cpu",
      "disk",
      "ram",
    ]);
  });

  it("zählt alle Statuswerte korrekt", () => {
    const result = summarizeSystems(testSystems);

    expect(result).toEqual({
      ok: 1,
      warn: 1,
      crit: 1,
    });
  });

  it("verändert die ursprüngliche Liste nicht", () => {
    const original = [...testSystems];

    sortSystems(testSystems);

    expect(testSystems).toEqual(original);
  });
});
