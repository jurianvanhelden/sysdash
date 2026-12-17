
import { describe, it, expect } from "vitest";
import { getStatus } from "./lib/status";

describe("SysDash Statusberechnung", () => {
  it("CPU: prüft obere Grenzwerte", () => {
    const limits = { warnHigh: 75, critHigh: 90 };

    expect(getStatus(42, limits)).toBe("ok");
    expect(getStatus(75, limits)).toBe("warn");
    expect(getStatus(90, limits)).toBe("crit");
  });

  it("RAM: prüft obere Grenzwerte", () => {
    const limits = { warnHigh: 80, critHigh: 95 };

    expect(getStatus(79, limits)).toBe("ok");
    expect(getStatus(80, limits)).toBe("warn");
    expect(getStatus(95, limits)).toBe("crit");
  });

  it("Temperatur: prüft beide Richtungen", () => {
    const limits = {
      critLow: 5,
      warnLow: 10,
      warnHigh: 65,
      critHigh: 80,
    };

    expect(getStatus(4, limits)).toBe("crit");
    expect(getStatus(8, limits)).toBe("warn");
    expect(getStatus(56, limits)).toBe("ok");
    expect(getStatus(70, limits)).toBe("warn");
    expect(getStatus(85, limits)).toBe("crit");
  });

  it("Uptime: niedrige Werte sind kritisch", () => {
    const limits = { critLow: 99.0, warnLow: 99.5 };

    expect(getStatus(98.9, limits)).toBe("crit");
    expect(getStatus(99.3, limits)).toBe("warn");
    expect(getStatus(99.9, limits)).toBe("ok");
  });

  it("Ohne Grenzwerte ergibt sich OK", () => {
    expect(getStatus(50)).toBe("ok");
  });

    it("CPU: tests just below and exactly at each upper boundary", () => {
    const limits = { warnHigh: 75, critHigh: 90 };

    expect(getStatus(74.9, limits)).toBe("ok");
    expect(getStatus(75, limits)).toBe("warn");
    expect(getStatus(89.9, limits)).toBe("warn");
    expect(getStatus(90, limits)).toBe("crit");
  });

  it("Uptime: tests exactly at and just above each lower boundary", () => {
    const limits = { critLow: 99.0, warnLow: 99.5 };

    expect(getStatus(99.0, limits)).toBe("crit");
    expect(getStatus(99.1, limits)).toBe("warn");
    expect(getStatus(99.5, limits)).toBe("warn");
    expect(getStatus(99.6, limits)).toBe("ok");
  });
});
