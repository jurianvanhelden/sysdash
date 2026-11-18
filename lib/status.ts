
export type Status = "ok" | "warn" | "crit";

export type Limits = {
  critLow?: number;
  warnLow?: number;
  warnHigh?: number;
  critHigh?: number;
};

export function getStatus(
  value: number,
  l: Limits = {}
): Status {
  if (l.critLow !== undefined && value <= l.critLow)
    return "crit";

  if (l.critHigh !== undefined && value >= l.critHigh)
    return "crit";

  if (l.warnLow !== undefined && value <= l.warnLow)
    return "warn";

  if (l.warnHigh !== undefined && value >= l.warnHigh)
    return "warn";

  return "ok";
}
