
import Tile from "@/components/Tile";
import { systems } from "@/data/systems";
import { getStatus } from "@/lib/status";


// 1. Gesamtstatus berechnen
const summary = systems.reduce(
  (result, system) => {
    const status = getStatus(system.value, system.limits);

    result[status]++;

    return result;
  },
  { ok: 0, warn: 0, crit: 0 }
);

// 2. Schweregrad festlegen
const severity = {
  crit: 0,
  warn: 1,
  ok: 2,
};


const sortedSystems = [...systems].sort((a, b) => {
  const statusA = getStatus(a.value, a.limits);
  const statusB = getStatus(b.value, b.limits);

  return severity[statusA] - severity[statusB];
});



export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          SysDash
        </h1>
        <p className="text-slate-400">
          System status at a glance
        </p>

        <p className="mt-3 text-sm text-white">
         {summary.crit} Critical · {summary.warn} Warnings ·{" "}
        {summary.ok} OK
        </p>


      </header>


    
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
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
    </main>
  );
}
