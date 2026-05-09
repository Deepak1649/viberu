import { prisma } from "../../prisma/client.js";
import type { z } from "zod";
import { onboardingCompleteSchema } from "../../validations/onboarding.js";
import { computeVibeFromOnboarding } from "./computeVibe.js";
import { mapGenderFromUi, mapGoalFromUi } from "../profiles/mappers.js";

type Payload = z.infer<typeof onboardingCompleteSchema>;

export async function completeOnboarding(userId: string, body: Payload) {
  const vibe = computeVibeFromOnboarding({
    communicationStyle: body.communication,
    connectionStyle: body.connection,
    socialEnergy: body.socialEnergy,
    stabilityVsSpont: body.stability,
    conflictStyle: body.conflict,
    weekendStyle: body.weekend,
  });

  await prisma.$transaction(async (tx) => {
    const profile = await tx.profile.findUniqueOrThrow({ where: { userId } });

    await tx.photo.deleteMany({ where: { profileId: profile.id } });
    let order = 0;
    for (const url of body.photoUrls) {
      await tx.photo.create({
        data: { profileId: profile.id, url, sortOrder: order++ },
      });
    }

    await tx.profileInterest.deleteMany({ where: { profileId: profile.id } });
    for (const name of body.interests) {
      const interest = await tx.interest.upsert({
        where: { name },
        create: { name },
        update: {},
      });
      await tx.profileInterest.create({
        data: { profileId: profile.id, interestId: interest.id },
      });
    }

    await tx.profile.update({
      where: { id: profile.id },
      data: {
        displayName: body.displayName.trim(),
        age: body.age,
        gender: mapGenderFromUi(body.gender),
        bio: body.bio ?? "",
        locationLabel: body.locationLabel.trim(),
        latitude: body.latitude ?? null,
        longitude: body.longitude ?? null,
        relationshipGoal: mapGoalFromUi(body.goals),
        weekendStyle: body.weekend,
        conflictStyle: body.conflict,
        stabilityVsSpont: body.stability,
        connectionStyle: body.connection,
        socialEnergy: body.socialEnergy,
        communicationStyle: body.communication,
        onboardingComplete: true,
        vibeLabel: vibe.label,
        vibeTagline: vibe.tagline,
        vibeSummary: vibe.summary,
        vibeTags: vibe.tags,
        personalityBars: vibe.bars,
        likelyMatchArchetypes: vibe.matchArchetypes,
      },
    });

    await tx.userPreference.update({
      where: { userId },
      data: { interestedInGenders: body.interestedIn },
    });
  });

  return prisma.profile.findUniqueOrThrow({
    where: { userId },
    include: { photos: true, interests: { include: { interest: true } } },
  });
}
