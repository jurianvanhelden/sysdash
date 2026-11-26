
"use client";

// React: State und Formular-Event
import { useState } from "react";
import type { FormEvent } from "react";

// Vorhandene Komponenten und Systemdaten
import Tile from "@/components/Tile";
import { systems } from "@/data/systems";
import type { System } from "@/data/systems";

// Filter- und Sortierlogik aus separater Datei
import {
  filterSystems,
  sortSystemsBy,
  type SortKey,
} from "@/lib/systemLogic";

// Berechnung des Gesamtstatus
import { summarizeSystems } from "@/lib/dashboard";

export default function SystemDashboard() {

  // ----------------------------------------
  // 1. STATE - Werte, die React verwaltet
  // ----------------------------------------

  // Suchbegriff
  const [query, setQuery] = useState("");

  // Ausgewählte Sortierung
  const [sortKey, setSortKey] = useState<SortKey>("severity");

  // Neu hinzugefügte Systeme
  const [newSystems, setNewSystems] = useState<System[]>([]);

  // Formularfelder (Controlled Inputs)
  const [name, setName] = useState("");
  const [value, setValue] = useState("");

  // Status des Formulars
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);


  // ----------------------------------------
  // 2. DATEN BERECHNEN
  // ----------------------------------------

  // Bestehende und neue Systeme zusammenführen
  const allSystems = [...systems, ...newSystems];

  // Gesamtstatus aus allen Systemen berechnen
  const summary = summarizeSystems(allSystems);

  // Filtern und sortieren
  // Wichtig: Kein eigener State für die gefilterte Liste!
  const filteredSystems = sortSystemsBy(
    filterSystems(allSystems, query),
    sortKey
  );


  // ----------------------------------------
  // 3. NEUES SYSTEM PER API HINZUFÜGEN
  // ----------------------------------------

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    // Verhindert das Neuladen der Seite
    event.preventDefault();

    setFormError(null);

    // Text aus dem Zahlenfeld in eine Zahl umwandeln
    const parsedValue = Number(value);

    // Eingaben prüfen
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
      // Daten an unsere Next.js API senden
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

      // HTTP-Fehler behandeln
      if (!response.ok) {
        throw new Error(
          `Failed to add system (HTTP ${response.status})`
        );
      }

      // API gibt das fertige System inklusive ID zurück
      const system: System = await response.json();

      // Neues System in den State übernehmen
      // Dadurch erscheint sofort eine neue Kachel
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
  // 4. BONUS: SUCHBEGRIFF HERVORHEBEN
  // ----------------------------------------

  // Markiert den passenden Teil eines Titels fett.
  // Beispiel: Suche "mem" -> "MEM"ory
  function highlightMatch(title: string) {
    const search = query.trim().toLowerCase();

    // Ohne Suchbegriff normalen Titel anzeigen
    if (!search) return title;

    const index = title.toLowerCase().indexOf(search);

    // Wenn nichts gefunden wurde, Titel unverändert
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
  // 5. BENUTZEROBERFLÄCHE
  // ----------------------------------------

  return (
    <>

      {/* -----------------------------------
          GESAMTSTATUS
      ----------------------------------- */}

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


      {/* -----------------------------------
          FORMULAR: NEUES SYSTEM
      ----------------------------------- */}

      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-xl border border-slate-600 bg-slate-800 p-6"
      >
        <h2 className="mb-4 text-xl font-bold">
          Add new system
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* Systemname */}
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

          {/* Messwert */}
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

        {/* Formular absenden */}
        <button
          type="submit"
          disabled={submitting}
          className="mt-5 rounded-lg bg-sky-700 px-5 py-3 font-semibold text-white hover:bg-sky-600 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300 disabled:opacity-60"
        >
          {submitting ? "Adding..." : "Add system"}
        </button>
      </form>


      {/* -----------------------------------
          SUCHFELD
      ----------------------------------- */}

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
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search CPU, Memory, Disk..."
          className="w-full rounded-lg border border-slate-500 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-400 focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"
        />
      </div>


      {/* -----------------------------------
          SORTIERAUSWAHL
      ----------------------------------- */}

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
            setSortKey(event.target.value as SortKey)
          }
          className="w-full rounded-lg border border-slate-500 bg-slate-800 px-4 py-3 text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-sky-300"
        >
          <option value="severity">By severity</option>
          <option value="name">By name</option>
        </select>
      </div>


      {/* -----------------------------------
          SYSTEMKACHELN
      ----------------------------------- */}

      {filteredSystems.length === 0 ? (

        // Keine passenden Systeme gefunden
        <p
          role="status"
          className="rounded-lg border border-slate-600 p-5 text-slate-300"
        >
          No systems found.
        </p>

      ) : (

        // Kacheln aus der gefilterten Liste erzeugen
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
