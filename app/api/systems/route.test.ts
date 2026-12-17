import { describe, expect, it } from "vitest";
import { POST } from "./route";

describe("Systems API", () => {
  it("rejects a system with an empty name", async () => {
    const request = new Request("http://localhost/api/systems", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", value: 50 }),
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Invalid name or value",
    });
  });
});