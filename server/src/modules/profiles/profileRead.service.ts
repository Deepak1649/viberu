import { prisma } from "../../prisma/client.js";
import { computeCompatibility, scoreInputFromProfile } from "../compatibility/score.js";
import { serializeDiscoverProfile, type ProfileWithRelations } from "./serialize.js";

export async function getProfileForViewer(viewerId: string, targetUserId: string) {
  const [viewer, target] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId: viewerId },
      include: { interests: { include: { interest: true } }, photos: true },
    }),
    prisma.profile.findUnique({
      where: { userId: targetUserId },
      include: { interests: { include: { interest: true } }, photos: true },
    }),
  ]);

  if (!target?.onboardingComplete) {
    const err = new Error("Profile not found");
    (err as Error & { status: number }).status = 404;
    throw err;
  }

  if (!viewer?.onboardingComplete) {
    const err = new Error("Complete onboarding first");
    (err as Error & { status: number }).status = 400;
    throw err;
  }

  const myScore = scoreInputFromProfile(viewer as Parameters<typeof scoreInputFromProfile>[0]);
  const theirScore = scoreInputFromProfile(target as Parameters<typeof scoreInputFromProfile>[0]);
  const { scorePercent, whyMatch, sharedTraits } = computeCompatibility(myScore, theirScore);

  return serializeDiscoverProfile(
    target as ProfileWithRelations,
    { latitude: viewer.latitude, longitude: viewer.longitude },
    scorePercent,
    whyMatch,
    sharedTraits,
  );
}
