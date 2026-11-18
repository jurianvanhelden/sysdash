
import { getStatus } from "../lib/status";
import type { Limits, Status } from "../lib/status";

type TileProps = {
  title: string;
  value: number;
  unit: string;
  limits?: Limits;
};

const statusStyles: Record<Status, {
  label: string;
  color: string;
}> = {
  ok: {
    label: "OK",
    color: "text-green-400",
  },
  warn: {
    label: "Warning",
    color: "text-yellow-400",
  },
  crit: {
    label: "Critical",
    color: "text-red-400",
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
    <div className="rounded-xl bg-slate-800 p-5 shadow-lg">
      <h3 className="text-sm font-medium text-slate-400">
        {title}
      </h3>

      <p className="mt-2 text-3xl font-bold text-white">
        {value}{" "}
        <span className="text-lg font-normal text-slate-400">
          {unit}
        </span>
      </p>

      <p className={`mt-2 font-semibold ${style.color}`}>
        Status: {style.label}
      </p>
    </div>
  );
}
