/** Profile card / detail shape returned by the API */
export type Profile = {
  id: string;
  name: string;
  age: number;
  neighborhood: string;
  distanceKm: number;
  bio: string;
  photos: string[];
  vibeTags: string[];
  interests: string[];
  goals: string;
  compatibility: number;
  sharedTraits: string[];
  whyMatch: string;
  prompts: { q: string; a: string }[];
  music: string[];
  lifestyle: string[];
  online: boolean;
  verified: boolean;
};
