import { getApprovedOwnerRequestCards } from "@/src/services/ownerBookingsService";
import { useOwnerRequestsList } from "@/src/features/hooks/useOwnerRequestsList";

export function useApprovedOwnerRequests() {
  return useOwnerRequestsList(getApprovedOwnerRequestCards);
}
