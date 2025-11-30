export interface StravaAthlete {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  bio: string;
  city: string;
  state: string;
  country: string;
  sex: string;
  premium: boolean;
  summit: boolean;
  profile: string;
  profile_medium: string;
  created_at: string;
  updated_at: string;
  badge_type_id: number;
  resource_state: number;
  weight: number;
}

export interface User {
  id: string;
  strava_athlete: StravaAthlete | null;
  gemini_api_key: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface UpdateUserPayload {
  gemini_api_key?: string | null;
}

