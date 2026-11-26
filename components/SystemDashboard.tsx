
"use client";

import { useState } from "react";
import Tile from "@/components/Tile";
import { systems } from "@/data/systems";
import {
  sortSystems,
  summarizeSystems,
} from "@/lib/dashboard";

export default function SystemDashboard() {
  const [query, setQuery] = useState("");

  const sortedSystems = sortSystems(systems);
  const summary = summarizeSystems(systems);

  // Filter wird bei jedem Rendern neu berechnet
  const filteredSystems = sortedSystems.filter((system) =>
    system.title.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <>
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

      {filteredSystems.length === 0 ? (
        <p role="status" className="rounded-lg border border-slate-600 p-5 text-slate-300">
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
            />
          ))}
        </section>
      )}
    </>
  );
}
