import { NextResponse } from "next/server";
import {
  calculateExchangeData,
  type FrankfurterResponse,
} from "@/lib/exchange";

export async function GET() {
  const url =
    "https://api.frankfurter.dev/v1/2026-12-03..?from=CHF&to=EUR";

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`Frankfurter API: HTTP ${response.status}`);
    }

    const data: unknown = await response.json();

    // Prüfen, ob die Antwort ein rates-Objekt enthält.
    if (
      typeof data !== "object" ||
      data === null ||
      !("rates" in data) ||
      typeof data.rates !== "object" ||
      data.rates === null ||
      Array.isArray(data.rates)
    ) {
      throw new Error("Das Feld rates fehlt oder ist ungültig.");
    }

    const rates = Object.values(data.rates);

    // Jeder Eintrag muss einen gültigen EUR-Kurs enthalten.
    if (
      rates.length === 0 ||
      rates.some(
        (entry) =>
          typeof entry !== "object" ||
          entry === null ||
          !("EUR" in entry) ||
          typeof entry.EUR !== "number" ||
          !Number.isFinite(entry.EUR)
      )
    ) {
      throw new Error("Keine gültigen EUR-Kurse vorhanden.");
    }

    const result = calculateExchangeData(data as FrankfurterResponse);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Exchange API error:", error);

    return NextResponse.json(
      { error: "Wechselkursdaten konnten nicht geladen werden." },
      { status: 502 }
    );
  }
}