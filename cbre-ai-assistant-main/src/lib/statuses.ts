type StatusKey = 'off-market' | 'for-sale' | 'trending' | 'flagged';

export function redistributeStatuses<T extends { id: string }>(
  items: T[],
  weights: Record<StatusKey, number>
): T[] {
  const total = items.length;
  const order: StatusKey[] = ['off-market', 'for-sale', 'trending', 'flagged'];
  // Normalize weights to sum to 1
  const weightSum = order.reduce((s, k) => s + (weights[k] ?? 0), 0) || 1;
  const normalized = Object.fromEntries(
    order.map(k => [k, (weights[k] ?? 0) / weightSum])
  ) as Record<StatusKey, number>;

  // Base counts by floor, then distribute remainder
  const baseCounts = {} as Record<StatusKey, number>;
  let assigned = 0;
  order.forEach(k => {
    const count = Math.floor(normalized[k] * total);
    baseCounts[k] = count;
    assigned += count;
  });
  let remainder = total - assigned;
  let idx = 0;
  while (remainder > 0) {
    baseCounts[order[idx % order.length]] += 1;
    remainder -= 1;
    idx += 1;
  }

  // Build target status list
  const targetStatuses: StatusKey[] = [];
  order.forEach(k => {
    for (let i = 0; i < baseCounts[k]; i++) targetStatuses.push(k);
  });

  // Deterministic assignment by sorted id to keep UI stable
  const sorted = [...items].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  const output = new Array<T>(items.length);
  for (let i = 0; i < sorted.length; i++) {
    const status = targetStatuses[i] ?? 'for-sale';
    output[i] = { ...sorted[i], status };
  }

  // Restore original order mapping by id
  const idToItem = new Map(output.map(it => [it.id, it]));
  return items.map(it => {
    const updated = idToItem.get(it.id);
    return updated ? updated : it;
  });
}