export interface QuickFact {
  icon: "villa" | "area" | "beds" | "baths" | "guests" | "floors";
  label: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}
