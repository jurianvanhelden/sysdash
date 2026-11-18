
"use client";

import { useCallback, useEffect, useState } from "react";

type WeatherData = {
  city: string;
  temperature: number | null;
  humidity: number | null;
  windSpeed: number | null;
};

export default function WeatherPanel() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWeather = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/weather", {
        cache: "no-store",
        signal: signal ?? AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 429
            ? "Rate limit reached. Please try again later."
            : `Weather request failed (HTTP ${response.status}).`
        );
      }

      const data: WeatherData = await response.json();

      if (
        data.temperature === null &&
        data.humidity === null &&
        data.windSpeed === null
      ) {
        setWeather(null);
      } else {
        setWeather(data);
      }
    } catch (err) {
      if (signal?.aborted) return;

      setError(
        err instanceof Error ? err.message : "Unknown weather error."
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadWeather(controller.signal);
    return () => controller.abort();
  }, [loadWeather]);

  const formatValue = (
    value: number | null,
    unit: string
  ): string =>
    typeof value === "number"
      ? `${value} ${unit}`
      : "Not available";

  return (
    <section className="mt-12" aria-labelledby="weather-title">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="weather-title" className="text-2xl font-bold">
            Live Weather · Luzern
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Source: OpenWeatherMap · JSON
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadWeather()}
          disabled={loading}
          className="rounded-lg bg-sky-700 px-5 py-3 font-semibold text-white hover:bg-sky-600 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Loading..." : "Refresh weather"}
        </button>
      </div>

      <div aria-live="polite" aria-busy={loading}>
        {loading && (
          <p role="status" className="text-slate-300">
            Loading weather data...
          </p>
        )}

        {!loading && error && (
          <p role="alert" className="rounded-lg border border-red-500 bg-red-950 p-5 text-red-200">
            {error}
          </p>
        )}

        {!loading && !error && !weather && (
          <p className="rounded-lg border border-slate-600 p-5">
            No weather data available.
          </p>
        )}

        {!loading && !error && weather && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[
              {
                label: "Temperature",
                value: formatValue(weather.temperature, "°C"),
              },
              {
                label: "Humidity",
                value: formatValue(weather.humidity, "%"),
              },
              {
                label: "Wind speed",
                value: formatValue(weather.windSpeed, "m/s"),
              },
            ].map((metric) => (
              <article
                key={metric.label}
                className="rounded-xl border border-slate-600 bg-slate-800 p-6 shadow-lg"
              >
                <h3 className="text-base text-slate-300">
                  {metric.label}
                </h3>
                <p className="mt-3 text-2xl font-bold text-white">
                  {metric.value}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
