
"use client";

import { useCallback, useEffect, useState } from "react";

type AviationData = {
  temperature: number | null;
  wind: number | null;
  visibility: number | null;
  pressure: number | null;
};


function parseAviationXml(xml: string): AviationData | null {
  const document = new DOMParser().parseFromString(
    xml,
    "application/xml"
  );

  if (document.querySelector("parsererror")) {
    throw new Error("Invalid XML response");
  }

  const metar = document.querySelector("METAR");

  if (!metar) return null;

  function readNumber(tag: string): number | null {
    const text = metar?.querySelector(tag)?.textContent?.trim();

    if (!text) return null;

    const value = Number(text);
    return Number.isFinite(value) ? value : null;
  }

  // Visibility can contain values such as "6+"
  const visibilityText = metar
    .querySelector("visibility_statute_mi")
    ?.textContent?.trim();

  const visibility =
    visibilityText && /^\d+(\.\d+)?\+?$/.test(visibilityText)
      ? Number.parseFloat(visibilityText)
      : null;

  // Convert altimeter pressure from inHg to hPa
  const pressureMb = readNumber("sea_level_pressure_mb");
  const pressureInHg = readNumber("altim_in_hg");

  const pressure =
    pressureMb ??
    (pressureInHg !== null
      ? Math.round(pressureInHg * 33.8639)
      : null);

  return {
    temperature: readNumber("temp_c"),
    wind: readNumber("wind_speed_kt"),
    visibility,
    pressure,
  };
}


export default function AviationPanel() {
  const [data, setData] = useState<AviationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/aviation", {
        cache: "no-store",
        signal: signal ?? AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 429
            ? "Rate limit reached. Try again later."
            : `Aviation API error: HTTP ${response.status}`
        );
      }

      const xml = await response.text();
      const parsed = parseAviationXml(xml);

      if (
        parsed &&
        Object.values(parsed).every((value) => value === null)
      ) {
        setData(null);
      } else {
        setData(parsed);
      }
    } catch (err) {
      if (signal?.aborted) return;

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load aviation data"
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();


    // Initial data is loaded asynchronously; state reflects the request result.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData(controller.signal);

    return () => controller.abort();
  }, [loadData]);

  const metrics = data
    ? [
        { label: "Temperature", value: data.temperature, unit: "°C" },
        { label: "Wind", value: data.wind, unit: "kt" },
        { label: "Visibility",  value: data.visibility,  unit: data.visibility === 6 ? "mi or more" : "mi",},
        { label: "Air pressure", value: data.pressure, unit: "hPa" },
      ]
    : [];

  return (
    <section className="mt-12" aria-labelledby="aviation-title">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="aviation-title" className="text-2xl font-bold">
            Aviation Weather · Zürich
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Station LSZH · Aviation Weather · XML
          </p>
        </div>

        <button
          type="button"
           onClick={() => {  
            setLoading(true);
              setError(null);
                void loadData();}}
          disabled={loading}
          className="rounded-lg bg-sky-700 px-5 py-3 font-semibold text-white hover:bg-sky-600 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 disabled:opacity-60"
        >
          {loading ? "Loading..." : "Refresh aviation"}
        </button>
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {loading && (
          <p role="status">Loading aviation data...</p>
        )}

        {!loading && error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500 bg-red-950 p-5 text-red-200"
          >
            {error}
          </p>
        )}

        {!loading && !error && !data && (
          <p className="rounded-lg border border-slate-600 p-5">
            No aviation observations available.
          </p>
        )}

        {!loading && !error && data && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {metrics.map((metric) => (
              <article
                key={metric.label}
                className="rounded-xl border border-slate-600 bg-slate-800 p-6 shadow-lg"
              >
                <h3 className="text-base text-slate-300">
                  {metric.label}
                </h3>
                <p className="mt-3 text-2xl font-bold">
                  {metric.value === null
                    ? "Not available"
                    : `${metric.value} ${metric.unit}`}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
