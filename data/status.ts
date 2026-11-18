
export type Status = "ok" | "warning" | "critical";

export function getStatus(value: number): Status {
  if (value >= 90) {
    return "critical";
  }

  if (value >= 70) {
    return "warning";
  }

  return "ok";
}
