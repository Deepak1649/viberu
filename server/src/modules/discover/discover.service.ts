import { prisma } from "../../prisma/client.js";
import {
  computeCompatibility,
  passesGenderPreference,
  scoreInputFromProfile,
} from "../compatibility/score.js";
import { serializeDiscoverProfile, type ProfileWithRelations } from "../profiles/serialize.js";

const include = {
  photos: true,
  interests: { include: { interest: true } },
} as const;

export async function listDiscoverCandidates(userId: string, filter?: string) {
  const me = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: { include: include },
      preferences: true,
      sentLikes: { select: { toUserId: true } },
    },
  });

  if (!me?.profile?.onboardingComplete) {
    const err = new Error("Complete onboarding first");
    (err as Error & { status: number }).status = 400;
    throw err;
  }

  const likedIds = new Set(me.sentLikes.map((l) => l.toUserId));
  const interestedIn = (me.preferences?.interestedInGenders as string[]) ?? [];

  const others = await prisma.profile.findMany({
    where: {
      onboardingComplete: true,
      NOT: { userId },
      user: {
        preferences: {
          is: { showOnDiscover: true },
        },
      },
    },
    include: include,
  });

  const myScore = scoreInputFromProfile(me.profile as Parameters<typeof scoreInputFromProfile>[0]);

  type Row = { profile: ProfileWithRelations; dto: ReturnType<typeof serializeDiscoverProfile> };
  const rows: Row[] = [];

  for (const p of others) {
    if (likedIds.has(p.userId)) continue;
    if (!passesGenderPreference(interestedIn, p.gender)) continue;

    const pref = await prisma.userPreference.findUnique({ where: { userId: p.userId } });
    const theirInterested = (pref?.interestedInGenders as string[]) ?? [];
    if (theirInterested.length && !theirInterested.includes("Everyone")) {
      const reverseOk = passesGenderPreferenceReverse(theirInterested, me.profile.gender);
      if (!reverseOk) continue;
    }

    const theirScore = scoreInputFromProfile(p as Parameters<typeof scoreInputFromProfile>[0]);
    const { scorePercent, whyMatch, sharedTraits } = computeCompatibility(myScore, theirScore);

    if (filter === "Verified" && !p.verified) continue;
    if (filter === "Long-term" && p.relationshipGoal !== "LONG_TERM" && p.relationshipGoal !== "OPEN_TO_SERIOUS") {
      continue;
    }
    if (filter === "Open") {
      const openish = new Set(["OPEN_TO_SERIOUS", "THOUGHTFUL_CASUAL", "FIGURING_OUT"]);
      if (!p.relationshipGoal || !openish.has(p.relationshipGoal)) continue;
    }

    rows.push({
      profile: p as ProfileWithRelations,
      dto: serializeDiscoverProfile(
        p as ProfileWithRelations,
        { latitude: me.profile.latitude, longitude: me.profile.longitude },
        scorePercent,
        whyMatch,
        sharedTraits,
      ),
    });
  }

  rows.sort((a, b) => b.dto.compatibility - a.dto.compatibility);

  if (filter === "Nearby") {
    rows.sort((a, b) => a.dto.distanceKm - b.dto.distanceKm);
  }

  const archetypeFilters = ["Deep Thinkers", "Playful"];
  if (filter && archetypeFilters.some((x) => filter.includes(x))) {
    const needle = filter.toLowerCase();
    return rows
      .filter((r) =>
        r.dto.vibeTags.some((t) => t.toLowerCase().includes(needle.replace("thinkers", "thinker"))),
      )
      .map((r) => r.dto);
  }

  return rows.map((r) => r.dto);
}

function passesGenderPreferenceReverse(theirInterested: string[], myGender: import("@prisma/client").Gender): boolean {
  if (theirInterested.includes("Everyone")) return true;
  const label =
    myGender === "WOMAN"
      ? "Women"
      : myGender === "MAN"
        ? "Men"
        : myGender === "NON_BINARY"
          ? "Non-binary"
          : null;
  if (label) return theirInterested.includes(label);
  return true;
}
