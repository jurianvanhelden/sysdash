
import { Suspense } from "react";

import SystemDashboard from "@/components/SystemDashboard";
import WeatherPanel from "@/components/WeatherPanel";
import AviationPanel from "@/components/AviationPanel";
import ExchangePanel from "@/components/ExchangePanel";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">

      {/* Kopfzeile */}
      <header className="mb-10 border-b border-slate-700 pb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-sky-300">
          System Monitoring
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-white">
          SysDash
        </h1>

        <p className="mt-3 text-slate-300">
          System status at a glance
        </p>
      </header>

      {/* Dashboard mit URL-Suche und Sortierung */}
      <Suspense
        fallback={
          <p role="status" className="text-slate-300">
            Loading systems...
          </p>
        }
      >
        <SystemDashboard />
      </Suspense>

      {/* Bestehende Wetter-APIs */}
      <WeatherPanel />
      <AviationPanel />
      <ExchangePanel />

      {/* Fusszeile */}
      <footer className="mt-12 border-t border-slate-700 pt-5 text-sm text-slate-400">
        SysDash · Web Engineering
      </footer>
    </main>
  );
}
