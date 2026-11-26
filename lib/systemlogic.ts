
import type { System } from "@/data/systems";
import type { Status } from "@/lib/status";
import { getStatus } from "@/lib/status";

// Erlaubte Sortiermethoden
export type SortKey = "severity" | "name";

// Reihenfolge der Statuswerte
const severity: Record<Status, number> = {
  crit: 0,
  warn: 1,
  ok: 2,
};

// Filtert Systeme nach ihrem Namen
export function filterSystems(
  systems: System[],
  query: string
): System[] {
  const search = query.trim().toLowerCase();

  return systems.filter((system) =>
    system.title.toLowerCase().includes(search)
  );
}

// Sortiert Systeme, ohne die Ursprungsliste zu verändern
export function sortSystemsBy(
  systems: System[],
  sortKey: SortKey
): System[] {
  return [...systems].sort((a, b) => {

    // Alphabetische Sortierung
    if (sortKey === "name") {
      return a.title.localeCompare(b.title);
    }

    // Sortierung nach Status-Schweregrad
    const statusA = getStatus(a.value, a.limits);
    const statusB = getStatus(b.value, b.limits);

    return severity[statusA] - severity[statusB];
  });
}
