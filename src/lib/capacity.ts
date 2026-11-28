// Indicative STP capacity: users × litres/person/day × design factor ÷ 1000 = KLD
export function estimateKld(users: number, lpcd: number, factor = 1) {
  if (!(users > 0) || !(lpcd > 0) || !(factor > 0)) return 0;
  return (users * lpcd * factor) / 1000;
}

export const modelName = (kld: number) => `PESPLBIO-${kld}`;

export function nearestModule(kld: number, capacities: number[]) {
  const sorted = [...capacities].sort((a, b) => a - b);
  return sorted.find((c) => c >= kld) ?? null;
}
