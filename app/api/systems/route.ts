
import { NextResponse } from "next/server";
import type { System } from "@/data/systems";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("name" in body) ||
      typeof body.name !== "string" ||
      !("value" in body) ||
      typeof body.value !== "number"
    ) {
      return NextResponse.json(
        { error: "Invalid system data" },
        { status: 400 }
      );
    }

    const name = body.name.trim();
    const value = body.value;

    if (
      name.length === 0 ||
      name.length > 100 ||
      !Number.isFinite(value)
    ) {
      return NextResponse.json(
        { error: "Invalid name or value" },
        { status: 400 }
      );
    }

    const system: System = {
      id: crypto.randomUUID(),
      title: name,
      value,
      unit: "%",
    };

    return NextResponse.json(system, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
