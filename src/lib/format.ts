const peso = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

export function formatPeso(centavos: number): string {
  return peso.format(centavos / 100);
}

export function formatSignedPeso(centavos: number): string {
  return `${centavos >= 0 ? "+" : "−"}${formatPeso(Math.abs(centavos))}`;
}

export function formatSignedPct(pct: number): string {
  return `${pct >= 0 ? "+" : "−"}${Math.abs(pct).toFixed(2)}%`;
}
