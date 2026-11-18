
import { NextResponse } from "next/server";

export async function GET() {
  const url =
    "https://aviationweather.gov/api/data/metar?ids=LSZH&format=xml";

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/xml",
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            response.status === 429
              ? "Aviation API rate limit reached"
              : `Aviation API error: HTTP ${response.status}`,
        },
        { status: response.status }
      );
    }

    const xml = await response.text();

    if (!xml.trim()) {
      return NextResponse.json(
        { error: "Empty aviation response" },
        { status: 502 }
      );
    }

    return new NextResponse(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      error.name === "TimeoutError";

    return NextResponse.json(
      {
        error: timedOut
          ? "Aviation request timed out"
          : "Aviation service unavailable",
      },
      { status: timedOut ? 504 : 502 }
    );
  }
}
