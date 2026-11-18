
import type { System } from "../data/systems";
import { getStatus } from "./status";
import type { Status } from "./status";

const severity: Record<Status, number> = {
  crit: 0,
  warn: 1,
  ok: 2,
};

export function sortSystems(systems: System[]): System[] {
  return [...systems].sort((a, b) => {
    const statusA = getStatus(a.value, a.limits);
    const statusB = getStatus(b.value, b.limits);

    return severity[statusA] - severity[statusB];
  });
}

export function summarizeSystems(systems: System[]) {
  return systems.reduce(
    (result, system) => {
      const status = getStatus(system.value, system.limits);
      result[status]++;
      return result;
    },
    { ok: 0, warn: 0, crit: 0 }
  );
}
