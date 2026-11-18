
import { describe, it, expect } from "vitest";
import { getStatus } from "./data/status";

describe("Statusberechnung", () => {
  it("42 Prozent ergibt OK", () => {
    expect(getStatus(42)).toBe("ok");
  });

  it("75 Prozent ergibt Warning", () => {
    expect(getStatus(75)).toBe("warning");
  });

  it("95 Prozent ergibt Critical", () => {
    expect(getStatus(95)).toBe("critical");
  });
});
