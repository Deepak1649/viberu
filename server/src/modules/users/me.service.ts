import { prisma } from "../../prisma/client.js";
import { barsFromProfile, relationshipGoalLabel, vibeTagsFromProfile } from "../profiles/mappers.js";

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: { include: { photos: true } },
      preferences: true,
    },
  });

  if (!user?.profile) {
    const err = new Error("Profile missing");
    (err as Error & { status: number }).status = 404;
    throw err;
  }

  const p = user.profile;
  const photos = [...p.photos].sort((a, b) => a.sortOrder - b.sortOrder).map((x) => x.url);

  return {
    userId: user.id,
    email: user.email,
    phone: user.phone,
    profile: {
      displayName: p.displayName,
      age: p.age,
      bio: p.bio,
      photos,
      onboardingComplete: p.onboardingComplete,
      vibeLabel: p.vibeLabel,
      vibeTagline: p.vibeTagline,
      vibeSummary: p.vibeSummary,
      vibeTags: vibeTagsFromProfile(p),
      bars: barsFromProfile(p),
      likelyMatchArchetypes: Array.isArray(p.likelyMatchArchetypes)
        ? (p.likelyMatchArchetypes as string[])
        : [],
      goalsLabel: relationshipGoalLabel(p.relationshipGoal),
      verified: p.verified,
    },
    preferences: user.preferences
      ? {
          notifyMatches: user.preferences.notifyMatches,
          notifyMessages: user.preferences.notifyMessages,
          messagePreviews: user.preferences.messagePreviews,
          showOnDiscover: user.preferences.showOnDiscover,
        }
      : null,
  };
}

export async function updatePreferences(
  userId: string,
  data: Partial<{
    notifyMatches: boolean;
    notifyMessages: boolean;
    messagePreviews: boolean;
    showOnDiscover: boolean;
  }>,
) {
  await prisma.userPreference.update({
    where: { userId },
    data,
  });
}
