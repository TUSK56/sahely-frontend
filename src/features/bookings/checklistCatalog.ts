import type { ChecklistItem, ChecklistKind, ChecklistRole } from "@/src/types/checklist";

// Provisional item_id → label mapping based on Figma design; pending backend confirmation of official item_id list and label/sub_label/completedCount API fields. Update this file once backend responds.
export interface ChecklistCatalogItem {
  itemId: string;
  label: string;
  subLabel?: string;
}

const renterArrival: ChecklistCatalogItem[] = [
  { itemId: "property_as_described", label: "Property as described" },
  { itemId: "pool_clean_usable", label: "Pool clean & usable" },
  { itemId: "wifi_works_5g", label: "WiFi works (5G)", subLabel: "Passcode: SHLY-RE-2024" },
  { itemId: "ac_all_rooms", label: "AC in all rooms" },
  { itemId: "beds_made_linens_fresh", label: "5 beds made & linens fresh" },
  { itemId: "beach_access_tags", label: "Beach access tags (4)" },
];

const renterDeparture: ChecklistCatalogItem[] = [
  { itemId: "keys_returned", label: "Keys returned" },
  { itemId: "personal_items_removed", label: "Personal items removed" },
  { itemId: "doors_locked", label: "Doors locked" },
  { itemId: "lights_ac_off", label: "Lights and AC switched off" },
];

const ownerArrival: ChecklistCatalogItem[] = [
  { itemId: "keys_handed", label: "Keys handed to guest" },
  { itemId: "property_ready", label: "Property ready for arrival" },
  { itemId: "wifi_details_shared", label: "WiFi details shared" },
  { itemId: "amenities_checked", label: "Amenities checked" },
];

const ownerDeparture: ChecklistCatalogItem[] = [
  { itemId: "keys_collected", label: "Keys collected" },
  { itemId: "property_inspected", label: "Property inspected" },
  { itemId: "utilities_checked", label: "Utilities checked" },
  { itemId: "damage_reported", label: "Damage reported if needed" },
];

export function getChecklistCatalog(kind: ChecklistKind, role: ChecklistRole): ChecklistCatalogItem[] {
  if (role === "renter") return kind === "arrival" ? renterArrival : renterDeparture;
  return kind === "arrival" ? ownerArrival : ownerDeparture;
}

function humanizeItemId(itemId: string): string {
  return itemId
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

/** API metadata wins; catalog metadata fills today's backend response. */
export function getChecklistDisplayItems(
  kind: ChecklistKind,
  role: ChecklistRole,
  apiItems?: ChecklistItem[]
): ChecklistItem[] {
  const catalog = getChecklistCatalog(kind, role);
  const byId = new Map(apiItems?.map((item) => [item.itemId, item]));
  const catalogItems = catalog.map((catalogItem) => {
    const apiItem = byId?.get(catalogItem.itemId);
    return {
      itemId: catalogItem.itemId,
      checked: apiItem?.checked ?? false,
      notes: apiItem?.notes ?? "",
      label: apiItem?.label ?? catalogItem.label,
      subLabel: apiItem?.subLabel ?? catalogItem.subLabel,
    };
  });
  const additionalApiItems = (apiItems ?? [])
    .filter((item) => !catalog.some((catalogItem) => catalogItem.itemId === item.itemId))
    .map((item) => ({ ...item, label: item.label ?? humanizeItemId(item.itemId) }));
  return [...catalogItems, ...additionalApiItems];
}
