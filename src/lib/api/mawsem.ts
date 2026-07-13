import { apiFetch } from "./client";
import type {
  GetMawsemCurrentSeasonResponse,
  GetMawsemLevelsResponse,
  GetMawsemPerksResponse,
  GetMawsemProfileResponse,
} from "@/src/types/mawsem";

export function getMawsemLevels(): Promise<GetMawsemLevelsResponse> {
  return apiFetch<GetMawsemLevelsResponse>("/mawsem/levels");
}

export function getMawsemProfile(): Promise<GetMawsemProfileResponse> {
  return apiFetch<GetMawsemProfileResponse>("/mawsem/me");
}

export function getMawsemCurrentSeason(): Promise<GetMawsemCurrentSeasonResponse> {
  return apiFetch<GetMawsemCurrentSeasonResponse>("/mawsem/season/current");
}

export function getMawsemPerks(): Promise<GetMawsemPerksResponse> {
  return apiFetch<GetMawsemPerksResponse>("/mawsem/perks");
}
