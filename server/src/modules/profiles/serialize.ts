import type { Profile, Photo, Interest } from "@prisma/client";
import { haversineKm } from "../compatibility/geo.js";
import { relationshipGoalLabel, vibeTagsFromProfile } from "./mappers.js";

export type ProfileWithRelations = Profile & {
  photos: Photo[];
  interests: { interest: Interest }[];
};

export type PublicProfileDto = {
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

function deriveMusic(interests: string[]): string[] {
  const pool = ["Live music", "Vinyl", "Stand-up", "Festivals"].filter((x) =>
    interests.some((i) => i.toLowerCase().includes(x.split(" ")[0].toLowerCase())),
  );
  if (pool.length) return pool.slice(0, 5);
  return [];
}

function deriveLifestyle(p: ProfileWithRelations): string[] {
  const items: string[] = [];
  if (p.weekendStyle) items.push(p.weekendStyle);
  if (p.conflictStyle) items.push(`Conflict: ${p.conflictStyle}`);
  if (p.connectionStyle) items.push(p.connectionStyle);
  return items.slice(0, 8);
}

export function serializeDiscoverProfile(
  p: ProfileWithRelations,
  viewer: { latitude: number | null; longitude: number | null },
  compatibility: number,
  whyMatch: string,
  sharedTraits: string[],
): PublicProfileDto {
  const photos = [...p.photos].sort((a, b) => a.sortOrder - b.sortOrder).map((x) => x.url);
  const interests = p.interests.map((x) => x.interest.name);
  let distanceKm = 4;
  if (
    viewer.latitude != null &&
    viewer.longitude != null &&
    p.latitude != null &&
    p.longitude != null
  ) {
    distanceKm = Math.round(haversineKm(viewer.latitude, viewer.longitude, p.latitude, p.longitude) * 10) / 10;
  }

  const prompts: { q: string; a: string }[] = [];
  if (p.weekendStyle) prompts.push({ q: "My ideal weekend", a: p.weekendStyle });
  if (p.connectionStyle) prompts.push({ q: "Connection I'm craving", a: p.connectionStyle });
  if (p.conflictStyle) prompts.push({ q: "How I handle conflict", a: p.conflictStyle });

  return {
    id: p.userId,
    name: p.displayName,
    age: p.age,
    neighborhood: p.locationLabel || "Nearby",
    distanceKm,
    bio: p.bio || "",
    photos: photos.length
      ? photos
      : ["https://placehold.co/800x1000/eaddcf/4a3728?text=VibeRu"],
    vibeTags: vibeTagsFromProfile(p),
    interests,
    goals: relationshipGoalLabel(p.relationshipGoal),
    compatibility,
    sharedTraits,
    whyMatch,
    prompts,
    music: deriveMusic(interests),
    lifestyle: deriveLifestyle(p),
    online: false,
    verified: p.verified,
  };
}
