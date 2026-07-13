export interface MawsemLevel {
  level: number;
  name: string;
  threshold: number;
}

export interface MawsemLevelsData {
  levels: MawsemLevel[];
}

export interface GetMawsemLevelsResponse {
  success: boolean;
  data: MawsemLevelsData;
}

export interface MawsemProfile {
  level: number;
  stars: number;
  next_threshold: number;
  stars_to_next: number;
}

export interface GetMawsemProfileResponse {
  success: boolean;
  data: MawsemProfile;
}

/**
 * Backend currently only sends `{ message: "No active season" }` when no
 * season is running. The active-season shape isn't defined by the backend
 * yet, so only `message` is a confirmed field — the index signature lets
 * the page render whatever real fields show up later without guessing
 * their names ahead of time.
 */
export interface MawsemSeason {
  message?: string;
  [key: string]: unknown;
}

export interface GetMawsemCurrentSeasonResponse {
  success: boolean;
  data: MawsemSeason;
}

export interface MawsemPerksData {
  level: number;
  perks: string[];
}

export interface GetMawsemPerksResponse {
  success: boolean;
  data: MawsemPerksData;
}
