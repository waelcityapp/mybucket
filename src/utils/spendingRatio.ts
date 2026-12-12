export function spendingRatio(expense: number, base: number) {
  if (!Number.isFinite(expense) || !Number.isFinite(base) || base <= 0) return null;
  const value = expense / base * 100;
  if (!Number.isFinite(value)) return null;
  const tone = value > 100 ? 'red' : value >= 80 ? 'orange' : value >= 60 ? 'yellow' : 'green';
  return { value, width: Math.min(100, Math.max(0, value)), tone } as const;
}
