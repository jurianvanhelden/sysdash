
import { getStatus } from "../lib/status";
import type { Limits, Status } from "../lib/status";

type TileProps = {
  title: string;
  value: number;
  unit: string;
  limits?: Limits;
};

const statusStyles: Record<
  Status,
  { label: string; color: string; border: string }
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
}: TileProps) {
  const status = getStatus(value, limits);
  const style = statusStyles[status];

  return (
    <article
      className={`rounded-xl border-2 ${style.border} bg-slate-800 p-6 shadow-lg`}
      aria-label={`${title}: ${value} ${unit}, ${style.label}`}
    >
      <h2 className="text-base font-medium text-slate-300">
        {title}
      </h2>

      <p className="mt-3 text-3xl font-bold tracking-tight text-white">
        {value}{" "}
        <span className="text-base font-normal text-slate-300">
          {unit}
        </span>
      </p>

      <p className={`mt-4 text-sm font-semibold ${style.color}`}>
        <span aria-hidden="true">● </span>
        {style.label}
      </p>
    </article>
  );
}
