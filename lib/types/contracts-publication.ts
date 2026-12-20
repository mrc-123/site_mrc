export type ContractsProject = { id: string; number: string; name: string };
export type ContractsUnit = { id: string; number: string; status: string; price: number | null };

export type UnitPublication = { sourceId: string; show: boolean; showPrice: boolean };
export type UnitPublications = Record<string, UnitPublication>;
export type PublicationSettings = { sourceProjectId: string; units: UnitPublications; revision: string };

export const isResale = (status: string) => status === "for_resale";

export function matchingNumber<T extends { number: string }>(rows: T[], number: string) {
  const normalized = number.trim();
  if (!normalized) return undefined;
  const matches = rows.filter((row) => row.number.trim() === normalized);
  return matches.length === 1 ? matches[0] : undefined;
}

export function publishedPrices(rules: UnitPublications, units: ContractsUnit[]) {
  const source = new Map(units.map((unit) => [unit.id, unit]));
  const prices = new Map<string, number | undefined>();
  for (const [id, rule] of Object.entries(rules)) {
    const unit = source.get(rule.sourceId);
    if (rule.show && unit && isResale(unit.status)) {
      prices.set(id, rule.showPrice && unit.price != null && Number.isFinite(unit.price) && unit.price > 0 ? unit.price : undefined);
    }
  }
  return prices;
}
