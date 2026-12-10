"use client";

import { useEffect, useState } from "react";
import {
  getExchangeStatus,
  type ExchangeData,
} from "@/lib/exchange";

export default function ExchangePanel() {
  const [data, setData] = useState<ExchangeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadExchange() {
      try {
        const response = await fetch("/api/exchange", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Wechselkurs konnte nicht geladen werden.");
        }

        const result: ExchangeData = await response.json();
        setData(result);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unbekannter Fehler beim Laden."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadExchange();

    return () => controller.abort();
  }, []);

  return (
    <section className="mt-12" aria-labelledby="exchange-title">
      <h2 id="exchange-title" className="mb-5 text-2xl font-bold">
        Wechselkurs CHF → EUR
      </h2>

      {loading && (
        <p role="status" className="text-slate-300">
          Wechselkurs wird geladen...
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500 bg-red-950 p-4 text-red-200"
        >
          {error}
        </p>
      )}

      {data && (
        <article className="rounded-xl border border-slate-600 bg-slate-800 p-6 shadow-lg">
          <p className="text-sm text-slate-300">Aktueller Kurs</p>

          <p className="mt-2 text-2xl font-bold text-white">
            1 CHF = {data.rate.toFixed(4)} EUR
          </p>

          <p className="mt-3 text-slate-300">
            Datum: {data.date}
          </p>

          <p className="mt-2 text-slate-300">
            Tiefstwert seit 03.12.2026: {data.lowestRate.toFixed(4)} EUR
          </p>

          <p className="mt-3 font-semibold">
            Status: {getExchangeStatus(data.rate)}
          </p>
        </article>
      )}
    </section>
  );
}