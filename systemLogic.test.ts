import { describe, expect, it } from "vitest";
import { sortSystemsBy } from "./lib/systemLogic";
import type { System } from "./data/systems";

describe("Dashboard severity sorting", () => {
  it("sorts critical before warning before ok", () => {
    const systems: System[] = [
      {
        id: "ok",
        title: "OK system",
        value: 40,
        unit: "%",
        limits: { warnHigh: 75, critHigh: 90 },
      },
      {
        id: "warn",
        title: "Warning system",
        value: 80,
        unit: "%",
        limits: { warnHigh: 75, critHigh: 90 },
      },
      {
        id: "crit",
        title: "Critical system",
        value: 95,
        unit: "%",
        limits: { warnHigh: 75, critHigh: 90 },
      },
    ];

    const result = sortSystemsBy(systems, "severity");

    expect(result.map((system) => system.id)).toEqual([
      "crit",
      "warn",
      "ok",
    ]);

    // The original list must remain unchanged.
    expect(systems.map((system) => system.id)).toEqual([
      "ok",
      "warn",
      "crit",
    ]);
  });
});