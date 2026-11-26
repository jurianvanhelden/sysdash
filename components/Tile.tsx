
import type { ReactNode } from "react";

import { getStatus } from "@/lib/status";
import type { Limits, Status } from "@/lib/status";

// Eigenschaften einer Kachel
type TileProps = {
  title: string;
  value: number;
  unit: string;
  limits?: Limits;

  // Optionaler formatierter Titel für die Suchhervorhebung
  titleContent?: ReactNode;
};

// Darstellung für alle möglichen Statuswerte
const statusStyles: Record<
  Status,
  {
    label: string;
    color: string;
    border: string;
  }
> = {
  ok: {
    label: "Normal",
    color: "text-emerald-300",
    border: "border-slate-600",
  },
  warn: {
    label: "Warning",
    color: "text-amber-300",
    border: "border-amber-500",
  },
  crit: {
    label: "Critical",
    color: "text-red-300",
    border: "border-red-500",
  },
};

export default function Tile({
  title,
  value,
  unit,
  limits,
  titleContent,
}: TileProps) {

  // Status wird berechnet, nicht gespeichert
  const status = getStatus(value, limits);

  // Passende Darstellung auswählen
  const style = statusStyles[status];

  return (
    <article
      className={`rounded-xl border-2 ${style.border} bg-slate-800 p-6 shadow-lg`}
      aria-label={`${title}: ${value} ${unit}, ${style.label}`}
    >

      {/* Titel mit optionaler Suchhervorhebung */}
      <h2 className="text-base font-medium text-slate-300">
        {titleContent ?? title}
      </h2>

      {/* Aktueller Messwert */}
      <p className="mt-3 text-3xl font-bold tracking-tight text-white">
        {value}{" "}
        <span className="text-base font-normal text-slate-300">
          {unit}
        </span>
      </p>

      {/* Berechneter Status */}
      <p className={`mt-4 text-sm font-semibold ${style.color}`}>
        <span aria-hidden="true">● </span>
        {style.label}
      </p>
    </article>
  );
}
