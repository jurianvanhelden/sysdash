
import type { System } from "../data/systems";
import type { Status } from "./status";
import { getStatus } from "./status";

// Erlaubte Sortiermethoden im Dashboard
export type SortKey = "severity" | "name" | "value";

// Reihenfolge der Statuswerte
const severity: Record<Status, number> = {
  crit: 0,
  warn: 1,
  ok: 2,
};

// ----------------------------------------
// GENERISCHE SORTIERFUNKTION
// ----------------------------------------

// T steht für einen beliebigen Datentyp.
// K muss ein gültiger Schlüssel von T sein.
//
// Die Funktion verändert die Originalliste nicht.
export function sortBy<T, K extends keyof T>(
  items: readonly T[],
  key: K,
  direction: "asc" | "desc" = "asc"
): T[] {
  return [...items].sort((a, b) => {
    const valueA = a[key];
    const valueB = b[key];

    let comparison = 0;

    // Zahlen numerisch vergleichen
    if (
      typeof valueA === "number" &&
      typeof valueB === "number"
    ) {
      comparison = valueA - valueB;
    }

    // Texte alphabetisch vergleichen
    else if (
      typeof valueA === "string" &&
      typeof valueB === "string"
    ) {
      comparison = valueA.localeCompare(valueB);
    }

    return direction === "asc" ? comparison : -comparison;
  });
}

// ----------------------------------------
// SYSTEME FILTERN
// ----------------------------------------

export function filterSystems(
  systems: System[],
  query: string
): System[] {
  const search = query.trim().toLowerCase();

  return systems.filter((system) =>
    system.title.toLowerCase().includes(search)
  );
}

// ----------------------------------------
// DASHBOARD-SORTIERUNG
// ----------------------------------------

export function sortSystemsBy(
  systems: System[],
  sortKey: SortKey
): System[] {

  // Alphabetisch nach Systemname
  if (sortKey === "name") {
    return sortBy(systems, "title");
  }

  // Numerisch nach Messwert, höchster zuerst
  if (sortKey === "value") {
    return sortBy(systems, "value", "desc");
  }

  // Für den Schweregrad berechnen wir einen
  // temporären Sortierschlüssel.
  // Der Status wird NICHT in den Systemdaten gespeichert.
  const withSeverity = systems.map((system) => ({
    ...system,
    severityRank: severity[
      getStatus(system.value, system.limits)
    ],
  }));

  return sortBy(withSeverity, "severityRank").map(
    ({ severityRank, ...system }) => system
  );
}
