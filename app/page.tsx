
import Tile from "@/components/Tile";
import { systems } from "@/data/systems";
import { sortSystems, summarizeSystems } from "@/lib/dashboard";

const summary = summarizeSystems(systems);


const sortedSystems = sortSystems(systems);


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
