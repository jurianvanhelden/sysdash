# Check-in — Jurian van Helden — Variante B

## 1. Status

Der Status wird in `lib/exchange.ts`, Zeilen 17–21, in der Funktion
`getExchangeStatus()` berechnet:

```ts
export function getExchangeStatus(rate: number): ExchangeStatus {
  if (rate >= 1.05) return "ok";
  if (rate >= 1.0) return "warn";
  return "crit";
}
```

Ab 1.05 ist der Status `ok`. Ab 1.00 bis unter 1.05 ist er
`warn`; unter 1.00 ist er `crit`. Die Funktion ist rein: Sie
berechnet den Status nur aus dem übergebenen Kurs.

## 2. Fehlerfall

Wenn die API nicht antwortet oder einen Fehler liefert, zeigt
`components/ExchangePanel.tsx`, Zeilen 23–25 und 61–68, eine Fehlermeldung:

```tsx
if (!response.ok) {
  throw new Error("Wechselkurs konnte nicht geladen werden.");
}
```

Die Meldung wird im `catch` gespeichert und im Panel angezeigt:

```tsx
{error && (
  <p
    role="alert"
    className="rounded-lg border border-red-500 bg-red-950 p-4 text-red-200"
  >
    {error}
  </p>
)}
```

## 3. Fehlende Daten

In `app/api/exchange/route.ts`, Zeilen 24–32 und 39–51, wird geprüft, ob das Feld `rates`
fehlt oder ungültig ist. Ausserdem wird geprüft, ob es leer ist
oder ob ein Eintrag keinen gültigen EUR-Kurs enthält:

```ts
if (
  rates.length === 0 ||
  rates.some(
    (entry) =>
      typeof entry !== "object" ||
      entry === null ||
      !("EUR" in entry) ||
      typeof entry.EUR !== "number" ||
      !Number.isFinite(entry.EUR)
  )
) {
  throw new Error("Keine gültigen EUR-Kurse vorhanden.");
}
```

In diesen Fällen gibt die Server-Route einen Fehler zurück und
die Kachel zeigt eine Fehlermeldung statt ungültiger Werte.