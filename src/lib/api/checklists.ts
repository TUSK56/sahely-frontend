import { ApiError, apiFetch } from "@/src/lib/api/client";
import type {
  Checklist,
  ChecklistItem,
  ChecklistKind,
  ChecklistRole,
  ChecklistSubmitPayload,
} from "@/src/types/checklist";

interface RawChecklistItem {
  item_id: string;
  label?: string;
  sub_label?: string | null;
  checked: boolean;
  notes: string;
}

interface RawChecklist {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  propertyId: string;
  bookingId: string;
  type: Checklist["type"];
  status: "submitted";
  items: RawChecklistItem[];
  submittedByUserId: string;
  submittedAt: string;
  completedCount?: number;
  totalCount?: number;
}

interface RawChecklistResponse {
  success: boolean;
  data?: RawChecklist;
  error?: { code?: string; message?: string };
}

function checklistPath(bookingId: string, kind: ChecklistKind, role: ChecklistRole): string {
  return `/bookings/${encodeURIComponent(bookingId)}/checklist/${kind}/${role}`;
}

function toChecklistItem(item: RawChecklistItem): ChecklistItem {
  return {
    itemId: item.item_id,
    label: item.label,
    subLabel: item.sub_label,
    checked: item.checked,
    notes: item.notes,
  };
}

function toChecklist(checklist: RawChecklist): Checklist {
  return { ...checklist, items: checklist.items.map(toChecklistItem) };
}

function toRequestPayload(payload: ChecklistSubmitPayload): { items: RawChecklistItem[] } {
  return {
    items: payload.items.map((item) => ({
      item_id: item.itemId,
      checked: item.checked,
      notes: item.notes,
    })),
  };
}

function isChecklistNotFound(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.data as { error?: { code?: string } } | undefined)?.error?.code === "ERR_NOT_FOUND"
  );
}

async function getChecklist(
  bookingId: string,
  kind: ChecklistKind,
  role: ChecklistRole
): Promise<Checklist | null> {
  try {
    const response = await apiFetch<RawChecklistResponse>(checklistPath(bookingId, kind, role));
    if (!response.success && response.error?.code === "ERR_NOT_FOUND") return null;
    return response.data ? toChecklist(response.data) : null;
  } catch (error) {
    if (isChecklistNotFound(error)) return null;
    throw error;
  }
}

async function submitChecklist(
  bookingId: string,
  kind: ChecklistKind,
  role: ChecklistRole,
  payload: ChecklistSubmitPayload
): Promise<Checklist> {
  const response = await apiFetch<RawChecklistResponse>(checklistPath(bookingId, kind, role), {
    method: "POST",
    body: JSON.stringify(toRequestPayload(payload)),
  });

  if (!response.success || !response.data) {
    throw new Error(response.error?.message ?? "Checklist submission failed.");
  }
  return toChecklist(response.data);
}

export function getArrivalChecklist(bookingId: string, role: ChecklistRole) {
  return getChecklist(bookingId, "arrival", role);
}

export function submitArrivalChecklist(
  bookingId: string,
  role: ChecklistRole,
  payload: ChecklistSubmitPayload
) {
  return submitChecklist(bookingId, "arrival", role, payload);
}

export function submitDepartureChecklist(
  bookingId: string,
  role: ChecklistRole,
  payload: ChecklistSubmitPayload
) {
  return submitChecklist(bookingId, "departure", role, payload);
}
