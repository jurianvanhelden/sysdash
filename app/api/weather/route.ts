
import { NextResponse } from "next/server";

export async function GET() {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Weather API key is missing" },
      { status: 500 }
    );
  }

  const url = new URL(
    "https://api.openweathermap.org/data/2.5/weather"
  );

  url.searchParams.set("q", "Luzern");
  url.searchParams.set("units", "metric");
  url.searchParams.set("appid", apiKey);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            response.status === 429
              ? "API rate limit reached"
              : "Weather service unavailable",
        },
        { status: response.status }
      );
      
    }
console.error("OpenWeatherMap HTTP status:", response.status);
    const data: unknown = await response.json();

    if (
      typeof data !== "object" ||
      data === null ||
      !("main" in data) ||
      typeof data.main !== "object" ||
      data.main === null
    ) {
      return NextResponse.json(
        { error: "Invalid weather data" },
        { status: 502 }
      );
    }

    const main = data.main as Record<string, unknown>;
    const wind =
      "wind" in data &&
      typeof data.wind === "object" &&
      data.wind !== null
        ? (data.wind as Record<string, unknown>)
        : {};

    const numberOrNull = (value: unknown): number | null =>
      typeof value === "number" && Number.isFinite(value)
        ? value
        : null;

    return NextResponse.json({
      city: "Luzern",
      temperature: numberOrNull(main.temp),
      humidity: numberOrNull(main.humidity),
      windSpeed: numberOrNull(wind.speed),
    });
  } catch (error) {
    const timeout =
      error instanceof Error && error.name === "TimeoutError";

    return NextResponse.json(
      {
        error: timeout
          ? "Weather request timed out"
          : "Weather request failed",
      },
      { status: timeout ? 504 : 502 }
    );
  }
}
