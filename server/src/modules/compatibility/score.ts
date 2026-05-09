import type { Gender, RelationshipGoal } from "@prisma/client";
import { haversineKm as haversineKmUtil } from "./geo.js";

export type ScoreInput = {
  interests: string[];
  relationshipGoal: RelationshipGoal | null;
  communicationStyle: string | null;
  connectionStyle: string | null;
  socialEnergy: number | null;
  stabilityVsSpont: number | null;
  weekendStyle: string | null;
  conflictStyle: string | null;
  latitude: number | null;
  longitude: number | null;
};

const W_INTERESTS = 0.26;
const W_GOALS = 0.14;
const W_COMM = 0.14;
const W_PERSONALITY = 0.18;
const W_LIFESTYLE = 0.12;
const W_LOCATION = 0.16;

function jaccard(a: string[], b: string[]): number {
  if (!a.length && !b.length) return 0.5;
  const setA = new Set(a.map((x) => x.toLowerCase()));
  const setB = new Set(b.map((x) => x.toLowerCase()));
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter++;
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

function eq(a: string | null | undefined, b: string | null | undefined): number {
  if (!a || !b) return 0.35;
  return a.trim().toLowerCase() === b.trim().toLowerCase() ? 1 : 0.2;
}

function goalAlignment(g1: RelationshipGoal | null, g2: RelationshipGoal | null): number {
  if (!g1 || !g2) return 0.45;
  if (g1 === g2) return 1;
  const serious = new Set<RelationshipGoal>(["LONG_TERM", "OPEN_TO_SERIOUS"]);
  if (serious.has(g1) && serious.has(g2)) return 0.85;
  return 0.5;
}

function sliderSimilarity(a: number | null, b: number | null): number {
  if (a === null || b === null) return 0.5;
  const d = Math.abs(a - b) / 100;
  return 1 - d;
}

function locationScore(a: ScoreInput, b: ScoreInput): number {
  if (
    a.latitude == null ||
    a.longitude == null ||
    b.latitude == null ||
    b.longitude == null
  ) {
    return 0.55;
  }
  const km = haversineKmUtil(a.latitude, a.longitude, b.latitude, b.longitude);
  if (km <= 5) return 1;
  if (km <= 25) return 0.85;
  if (km <= 80) return 0.65;
  return 0.4;
}

export type CompatibilityResult = {
  scorePercent: number;
  whyMatch: string;
  sharedTraits: string[];
  breakdown: Record<string, number>;
};

export function computeCompatibility(a: ScoreInput, b: ScoreInput): CompatibilityResult {
  const interestScore = jaccard(a.interests, b.interests);
  const goalScore = goalAlignment(a.relationshipGoal, b.relationshipGoal);
  const commScore =
    (eq(a.communicationStyle, b.communicationStyle) +
      eq(a.connectionStyle, b.connectionStyle)) /
    2;
  const persScore =
    (sliderSimilarity(a.socialEnergy, b.socialEnergy) +
      sliderSimilarity(a.stabilityVsSpont, b.stabilityVsSpont)) /
    2;
  const lifeScore = (eq(a.weekendStyle, b.weekendStyle) + eq(a.conflictStyle, b.conflictStyle)) / 2;
  const locScore = locationScore(a, b);

  const raw =
    interestScore * W_INTERESTS +
    goalScore * W_GOALS +
    commScore * W_COMM +
    persScore * W_PERSONALITY +
    lifeScore * W_LIFESTYLE +
    locScore * W_LOCATION;

  const scorePercent = Math.round(Math.min(99, Math.max(52, raw * 100)));

  const sharedTraits: string[] = [];
  const ai = new Set(a.interests.map((x) => x.toLowerCase()));
  for (const x of b.interests) {
    if (ai.has(x.toLowerCase())) sharedTraits.push(x);
  }
  if (goalScore > 0.8 && a.relationshipGoal && b.relationshipGoal) {
    sharedTraits.push("Aligned relationship goals");
  }
  if (commScore > 0.7) sharedTraits.push("Similar communication energy");
  if (persScore > 0.75) sharedTraits.push("Compatible recharge rhythms");
  if (lifeScore > 0.65 && a.weekendStyle && b.weekendStyle && a.weekendStyle === b.weekendStyle) {
    sharedTraits.push("Weekend rhythm match");
  }

  const lines: string[] = [];
  if (interestScore > 0.15) {
    lines.push(
      `You overlap on interests — shared curiosity matters more than identical hobbies.`,
    );
  }
  if (goalScore > 0.75) {
    lines.push(`You're looking for something compatible on the relationship-intent spectrum.`);
  }
  if (commScore > 0.65) {
    lines.push(`Your communication and connection styles lean similar — fewer mismatched expectations.`);
  }
  if (persScore > 0.7) {
    lines.push(`Social battery and spontaneity land in a workable middle ground for both of you.`);
  }
  if (locScore > 0.8) {
    lines.push(`You're close enough that meeting up isn't a logistics puzzle.`);
  }
  if (!lines.length) {
    lines.push(`There's enough overlap to start a real conversation — compatibility grows with context.`);
  }

  return {
    scorePercent,
    whyMatch: lines.slice(0, 3).join(" "),
    sharedTraits: sharedTraits.slice(0, 6),
    breakdown: {
      interests: interestScore,
      goals: goalScore,
      communication: commScore,
      personality: persScore,
      lifestyle: lifeScore,
      location: locScore,
    },
  };
}

export function scoreInputFromProfile(p: {
  interests: { interest: { name: string } }[];
  relationshipGoal: RelationshipGoal | null;
  communicationStyle: string | null;
  connectionStyle: string | null;
  socialEnergy: number | null;
  stabilityVsSpont: number | null;
  weekendStyle: string | null;
  conflictStyle: string | null;
  latitude: number | null;
  longitude: number | null;
}): ScoreInput {
  return {
    interests: p.interests.map((x) => x.interest.name),
    relationshipGoal: p.relationshipGoal,
    communicationStyle: p.communicationStyle,
    connectionStyle: p.connectionStyle,
    socialEnergy: p.socialEnergy,
    stabilityVsSpont: p.stabilityVsSpont,
    weekendStyle: p.weekendStyle,
    conflictStyle: p.conflictStyle,
    latitude: p.latitude,
    longitude: p.longitude,
  };
}

/** Used for discover ranking — exclude gender filtering here; filter in query. */
export function passesGenderPreference(
  viewerInterestedIn: string[],
  candidateGender: Gender,
): boolean {
  if (!viewerInterestedIn.length) return true;
  const map: Record<string, Gender> = {
    Women: "WOMAN",
    Men: "MAN",
    "Non-binary": "NON_BINARY",
    Everyone: "WOMAN", // dummy — handled below
  };
  if (viewerInterestedIn.includes("Everyone")) return true;
  const wanted = new Set(
    viewerInterestedIn.map((x) => map[x]).filter(Boolean) as Gender[],
  );
  return wanted.has(candidateGender);
}
