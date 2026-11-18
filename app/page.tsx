
import Tile from "@/components/Tile";
import { systems } from "@/data/systems";
import { sortSystems, summarizeSystems } from "@/lib/dashboard";
import WeatherPanel from "@/components/WeatherPanel";
import AviationPanel from "@/components/AviationPanel";

const summary = summarizeSystems(systems);

const sortedSystems = sortSystems(systems);


export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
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

        <div
          className="mt-6 flex flex-wrap gap-3"
          aria-label="System status summary"
        >
          <span className="rounded-lg border border-red-500 bg-red-950 px-4 py-2 font-medium text-red-200">
            {summary.crit} Critical
          </span>

          <span className="rounded-lg border border-amber-500 bg-amber-950 px-4 py-2 font-medium text-amber-200">
            {summary.warn} Warnings
          </span>

          <span className="rounded-lg border border-emerald-700 bg-emerald-950 px-4 py-2 font-medium text-emerald-200">
            {summary.ok} Normal
          </span>
        </div>
      </header>

      <section
        aria-label="System metrics"
        className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {sortedSystems.map((s) => (
          <Tile
            key={s.id}
            title={s.title}
            value={s.value}
            unit={s.unit}
            limits={s.limits}
          />
        ))}
      </section>
      
<WeatherPanel />
<AviationPanel />


      <footer className="mt-12 border-t border-slate-700 pt-5 text-sm text-slate-400">
        SysDash · Web Engineering
      </footer>
    </main>
  );
}


