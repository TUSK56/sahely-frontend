// Confirmed live against GET /search/properties (the exact endpoint Home
// uses), GET /properties/featured, and GET /properties/:id: every property
// record carries a flat, required `ownerId` (never owner_id, owner.id,
// hostId, or any other shape) — so this compares that field directly
// rather than guessing at variants the API has never actually returned.
// Comparing ids only (never names) is what makes this correct even if two
// owners share a display name.
export function excludeCurrentOwnerProperties<T extends { ownerId?: string }>(
  properties: T[],
  currentUserId: string | undefined | null
): T[] {
  if (!currentUserId) return properties;
  return properties.filter((property) => property.ownerId !== currentUserId);
}
