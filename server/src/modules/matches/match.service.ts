import { prisma } from "../../prisma/client.js";
import { orderedUserPair } from "../../utils/pairUsers.js";
import { computeCompatibility, scoreInputFromProfile } from "../compatibility/score.js";

export async function likeProfile(fromUserId: string, toUserId: string) {
  if (fromUserId === toUserId) {
    const err = new Error("Invalid target");
    (err as Error & { status: number }).status = 400;
    throw err;
  }

  const target = await prisma.profile.findUnique({
    where: { userId: toUserId },
    select: { onboardingComplete: true },
  });
  if (!target?.onboardingComplete) {
    const err = new Error("Profile not available");
    (err as Error & { status: number }).status = 404;
    throw err;
  }

  try {
    await prisma.like.create({
      data: { fromUserId, toUserId },
    });
  } catch {
    /* duplicate like — idempotent */
  }

  const reciprocal = await prisma.like.findUnique({
    where: {
      fromUserId_toUserId: { fromUserId: toUserId, toUserId: fromUserId },
    },
  });

  let matched = false;
  let conversationId: string | null = null;

  if (reciprocal) {
    const [userAId, userBId] = orderedUserPair(fromUserId, toUserId);
    const existing = await prisma.match.findUnique({
      where: { userAId_userBId: { userAId, userBId } },
      include: { conversation: true },
    });

    if (!existing) {
      const [fullA, fullB] = await Promise.all([
        prisma.profile.findUniqueOrThrow({
          where: { userId: userAId },
          include: { interests: { include: { interest: true } } },
        }),
        prisma.profile.findUniqueOrThrow({
          where: { userId: userBId },
          include: { interests: { include: { interest: true } } },
        }),
      ]);

      const scoreA = scoreInputFromProfile(fullA);
      const scoreB = scoreInputFromProfile(fullB);
      const { scorePercent, whyMatch, sharedTraits } = computeCompatibility(scoreA, scoreB);

      const match = await prisma.match.create({
        data: {
          userAId,
          userBId,
          compatibilityScore: scorePercent,
          whyMatch,
          sharedTraits,
          conversation: {
            create: {},
          },
        },
        include: {
          conversation: true,
        },
      });

      const convId = match.conversation!.id;
      await prisma.conversationParticipant.createMany({
        data: [
          { conversationId: convId, userId: userAId },
          { conversationId: convId, userId: userBId },
        ],
      });

      await prisma.notification.create({
        data: {
          userId: userBId,
          type: "NEW_MATCH",
          payload: { withUserId: userAId },
        },
      });
      await prisma.notification.create({
        data: {
          userId: userAId,
          type: "NEW_MATCH",
          payload: { withUserId: userBId },
        },
      });

      matched = true;
      conversationId = convId;
    } else {
      matched = true;
      conversationId = existing.conversation?.id ?? null;
    }
  }

  return { matched, conversationId };
}

export async function listMatches(userId: string) {
  const matches = await prisma.match.findMany({
    where: {
      OR: [{ userAId: userId }, { userBId: userId }],
    },
    orderBy: { createdAt: "desc" },
    include: {
      userA: {
        include: {
          profile: {
            include: { photos: true, interests: { include: { interest: true } } },
          },
        },
      },
      userB: {
        include: {
          profile: {
            include: { photos: true, interests: { include: { interest: true } } },
          },
        },
      },
    },
  });

  return matches.map((m) => {
    const peer = m.userAId === userId ? m.userB : m.userA;
    const profile = peer.profile;
    if (!profile) throw new Error("Missing peer profile");
    const photos = [...profile.photos].sort((a, b) => a.sortOrder - b.sortOrder).map((p) => p.url);
    const photo = photos[0] ?? "https://placehold.co/800x1000/eaddcf/4a3728?text=VibeRu";
    return {
      userId: peer.id,
      name: profile.displayName,
      compatibility: m.compatibilityScore,
      photo,
      whyMatch: m.whyMatch,
      sharedTraits: m.sharedTraits as string[],
    };
  });
}
