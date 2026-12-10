export type FrankfurterResponse = {
  amount: number;
  base: string;
  start_date: string;
  end_date: string;
  rates: Record<string, { EUR: number }>;
};

export type ExchangeData = {
  date: string;
  rate: number;
  lowestRate: number;
};

export type ExchangeStatus = "ok" | "warn" | "crit";

export function getExchangeStatus(rate: number): ExchangeStatus {
  if (rate >= 1.05) return "ok";
  if (rate >= 1.0) return "warn";
  return "crit";
}

export function calculateExchangeData(
  data: FrankfurterResponse
): ExchangeData {
  const dates = Object.keys(data.rates).sort();

  if (dates.length === 0) {
    throw new Error("Keine Wechselkurse vorhanden.");
  }

  const latestDate = dates[dates.length - 1];
  const latestRate = data.rates[latestDate].EUR;

  const rates = dates.map((date) => data.rates[date].EUR);

  return {
    date: latestDate,
    rate: latestRate,
    lowestRate: Math.min(...rates),
  };
}