export type ChecklistRole = "renter" | "owner";
export type ChecklistKind = "arrival" | "departure";

/** Frontend representation. Backend `item_id` is normalized at the API boundary. */
export interface ChecklistItem {
  itemId: string;
  /** Supplied by the API when the backend ships display metadata. */
  label?: string;
  /** Supplied by the API when the backend ships display metadata. */
  subLabel?: string | null;
  checked: boolean;
  notes: string;
}

export interface ChecklistSubmitPayload {
  items: ChecklistItem[];
}

export interface Checklist {
  id: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  propertyId: string;
  bookingId: string;
  type: "arrival_renter" | "departure_renter" | "arrival_owner" | "departure_owner";
  status: "submitted";
  items: ChecklistItem[];
  submittedByUserId: string;
  submittedAt: string;
  completedCount?: number;
  totalCount?: number;
}
