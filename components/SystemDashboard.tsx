
"use client";

// React
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";

// Next.js URL-Funktionen
import { useRouter, useSearchParams } from "next/navigation";

// Dashboard
import Tile from "@/components/Tile";
import { systems } from "@/data/systems";
import type { System } from "@/data/systems";
import { summarizeSystems } from "@/lib/dashboard";
import {
  filterSystems,
  sortSystemsBy,
  type SortKey,
} from "@/lib/systemLogic";

export default function SystemDashboard() {

  // ----------------------------------------
  // 1. URL LESEN
  // ----------------------------------------

  const router = useRouter();
  const searchParams = useSearchParams();

  // Suche direkt aus der URL lesen
  // Beispiel: ?q=cpu
  const query = searchParams.get("q") ?? "";

  // Sortierung aus der URL lesen und prüfen
  const urlSort = searchParams.get("sort");

  const sortKey: SortKey =
    urlSort === "name" ||
    urlSort === "value" ||
    urlSort === "severity"
      ? urlSort
      : "severity";


  // ----------------------------------------
  // 2. FORMULAR STATE
  // ----------------------------------------

  // Neu hinzugefügte Systeme
  const [newSystems, setNewSystems] = useState<System[]>([]);

  // Controlled Inputs
  const [name, setName] = useState("");
  const [value, setValue] = useState("");

  // Formularstatus
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);


  // ----------------------------------------
  // 3. URL AKTUALISIEREN
  // ----------------------------------------

  function updateUrl(key: "q" | "sort", newValue: string) {

    // Bestehende URL-Parameter kopieren
    const params = new URLSearchParams(
      searchParams.toString()
    );

    // Leere Suche aus der URL entfernen
    if (!newValue || (key === "sort" && newValue === "severity")) {
      params.delete(key);
    } else {
      params.set(key, newValue);
    }

    // URL ohne vollständigen Reload ändern
    const queryString = params.toString();

    router.replace(
      queryString ? `/?${queryString}` : "/",
      { scroll: false }
    );
  }


  // ----------------------------------------
  // 4. SYSTEME FILTERN UND SORTIEREN
  // ----------------------------------------

  const allSystems = [...systems, ...newSystems];

  // Gesamtstatus aller Systeme
  const summary = summarizeSystems(allSystems);

  // Reine Funktionen aus systemLogic.ts
  // Kein zusätzlicher State für gefilterte Daten
  const filteredSystems = sortSystemsBy(
    filterSystems(allSystems, query),
    sortKey
  );


  // ----------------------------------------
  // 5. SYSTEM PER POST HINZUFÜGEN
  // ----------------------------------------

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setFormError(null);

    const parsedValue = Number(value);

    // Eingaben überprüfen
    if (
      !name.trim() ||
      !value.trim() ||
      !Number.isFinite(parsedValue)
    ) {
      setFormError("Please enter a valid name and value.");
      return;
    }

    setSubmitting(true);

    try {
      // Client -> Server
      const response = await fetch("/api/systems", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          value: parsedValue,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to add system (HTTP ${response.status})`
        );
      }

      // Server vergibt die ID
      const system: System = await response.json();

      // Neue Kachel sofort anzeigen
      setNewSystems((previous) => [...previous, system]);

      // Formular zurücksetzen
      setName("");
      setValue("");

    } catch (error) {
      console.error("Failed to add system:", error);

      setFormError(
        error instanceof Error
          ? error.message
          : "Unknown error"
      );

    } finally {
      setSubmitting(false);
    }
  }


  // ----------------------------------------
  // 6. SUCHTREFFER HERVORHEBEN
  // ----------------------------------------

  function highlightMatch(title: string): ReactNode {
    const search = query.trim().toLowerCase();

    if (!search) return title;

    const index = title.toLowerCase().indexOf(search);

    if (index === -1) return title;

    const before = title.slice(0, index);
    const match = title.slice(index, index + search.length);
    const after = title.slice(index + search.length);

    return (
      <>
        {before}
        <mark className="rounded bg-sky-700 px-0.5 font-bold text-white">
          {match}
        </mark>
        {after}
      </>
    );
  }


  // ----------------------------------------
  // 7. BENUTZEROBERFLÄCHE
  // ----------------------------------------

  return (
    <>

      {/* Gesamtstatus */}
      <div
        className="mb-6 flex flex-wrap gap-3"
        aria-label="System status summary"
      >
        <span className="rounded-lg border border-red-500 bg-red-950 px-4 py-2 text-red-200">
          {summary.crit} Critical
        </span>

        <span className="rounded-lg border border-amber-500 bg-amber-950 px-4 py-2 text-amber-200">
          {summary.warn} Warnings
        </span>

        <span className="rounded-lg border border-emerald-700 bg-emerald-950 px-4 py-2 text-emerald-200">
          {summary.ok} Normal
        </span>
      </div>


      {/* Formular für neue Systeme */}
      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-xl border border-slate-600 bg-slate-800 p-6"
      >
        <h2 className="mb-4 text-xl font-bold">
          Add new system
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* Name */}
          <div>
            <label
              htmlFor="new-system-name"
              className="mb-2 block text-sm font-medium"
            >
              System name
            </label>

            <input
              id="new-system-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={100}
              required
              placeholder="e.g. Server 01"
              className="w-full rounded-lg border border-slate-500 bg-slate-900 px-4 py-3 text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"
            />
          </div>

          {/* Wert */}
          <div>
            <label
              htmlFor="new-system-value"
              className="mb-2 block text-sm font-medium"
            >
              Value (%)
            </label>

            <input
              id="new-system-value"
              type="number"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              step="any"
              required
              placeholder="e.g. 65"
              className="w-full rounded-lg border border-slate-500 bg-slate-900 px-4 py-3 text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"
            />
          </div>
        </div>

        {/* Fehlermeldung */}
        {formError && (
          <p role="alert" className="mt-4 text-red-300">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 rounded-lg bg-sky-700 px-5 py-3 font-semibold text-white hover:bg-sky-600 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 disabled:opacity-60"
        >
          {submitting ? "Adding..." : "Add system"}
        </button>
      </form>


      {/* Suche: Wert wird aus URL gelesen */}
      <div className="mb-6">
        <label
          htmlFor="system-search"
          className="mb-2 block text-sm font-medium text-slate-200"
        >
          Search systems
        </label>

        <input
          id="system-search"
          type="search"
          value={query}
          onChange={(event) =>
            updateUrl("q", event.target.value)
          }
          placeholder="Search CPU, Memory, Disk..."
          className="w-full rounded-lg border border-slate-500 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-400 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"
        />
      </div>


      {/* Sortierung: Wert wird aus URL gelesen */}
      <div className="mb-6">
        <label
          htmlFor="sort-systems"
          className="mb-2 block text-sm font-medium text-slate-200"
        >
          Sort systems
        </label>

        <select
          id="sort-systems"
          value={sortKey}
          onChange={(event) =>
            updateUrl("sort", event.target.value)
          }
          className="w-full rounded-lg border border-slate-500 bg-slate-800 px-4 py-3 text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"
        >
          <option value="severity">By severity</option>
          <option value="name">By name</option>
          <option value="value">By value (highest first)</option>
        </select>
      </div>


      {/* Systemkacheln */}
      {filteredSystems.length === 0 ? (
        <p
          role="status"
          className="rounded-lg border border-slate-600 p-5 text-slate-300"
        >
          No systems found.
        </p>
      ) : (
        <section
          aria-label="System metrics"
          className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredSystems.map((system) => (
            <Tile
              key={system.id}
              title={system.title}
              value={system.value}
              unit={system.unit}
              limits={system.limits}
              titleContent={highlightMatch(system.title)}
            />
          ))}
        </section>
      )}
    </>
  );
}
