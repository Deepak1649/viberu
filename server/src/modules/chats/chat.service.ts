import { prisma } from "../../prisma/client.js";
import { orderedUserPair } from "../../utils/pairUsers.js";

export async function getConversationForPeers(meId: string, peerUserId: string) {
  const [userAId, userBId] = orderedUserPair(meId, peerUserId);
  const match = await prisma.match.findUnique({
    where: { userAId_userBId: { userAId, userBId } },
    include: { conversation: true },
  });
  if (!match?.conversation) return null;
  const participant = await prisma.conversationParticipant.findUnique({
    where: {
      conversationId_userId: { conversationId: match.conversation.id, userId: meId },
    },
  });
  if (!participant) return null;
  return match.conversation;
}

export async function listThreads(meId: string) {
  const parts = await prisma.conversationParticipant.findMany({
    where: { userId: meId },
    include: {
      conversation: {
        include: {
          match: true,
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
          participants: {
            include: {
              user: {
                include: {
                  profile: { include: { photos: true } },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { conversation: { updatedAt: "desc" } },
  });

  return Promise.all(
    parts.map(async (p) => {
      const conv = p.conversation;
      const peerPart = conv.participants.find((x) => x.userId !== meId);
      const peer = peerPart?.user;
      const profile = peer?.profile;
      const photos = profile?.photos ? [...profile.photos].sort((a, b) => a.sortOrder - b.sortOrder) : [];
      const head = photos[0]?.url ?? "https://placehold.co/200/eaddcf/4a3728?text=VibeRu";

      const last = conv.messages[0];
      const unread = await prisma.message.count({
        where: {
          conversationId: conv.id,
          senderId: { not: meId },
          readAt: null,
        },
      });

      return {
        id: conv.id,
        peerUserId: peer?.id ?? "",
        peerName: profile?.displayName ?? "Match",
        peerPhoto: head,
        peerOnline: false,
        lastMessage: last?.body ?? "",
        timeLabel: last ? formatRelative(last.createdAt) : "",
        unread,
      };
    }),
  );
}

function formatRelative(d: Date): string {
  const sec = Math.round((Date.now() - d.getTime()) / 1000);
  if (sec < 120) return "now";
  if (sec < 3600) return `${Math.floor(sec / 60)}m`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h`;
  return "Yesterday";
}

export async function listMessages(meId: string, peerUserId: string) {
  const conv = await getConversationForPeers(meId, peerUserId);
  if (!conv) {
    const err = new Error("Conversation not found");
    (err as Error & { status: number }).status = 404;
    throw err;
  }

  const messages = await prisma.message.findMany({
    where: { conversationId: conv.id },
    orderBy: { createdAt: "asc" },
  });

  await prisma.message.updateMany({
    where: {
      conversationId: conv.id,
      senderId: { not: meId },
      readAt: null,
    },
    data: { readAt: new Date() },
  });

  await prisma.conversationParticipant.update({
    where: {
      conversationId_userId: { conversationId: conv.id, userId: meId },
    },
    data: { lastReadAt: new Date() },
  });

  return messages.map((m) => ({
    id: m.id,
    from: m.senderId === meId ? ("me" as const) : ("them" as const),
    text: m.body,
    time: formatMessageClock(m.createdAt),
    createdAt: m.createdAt.toISOString(),
  }));
}

function formatMessageClock(d: Date): string {
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
}

export async function sendMessage(meId: string, peerUserId: string, body: string) {
  const conv = await getConversationForPeers(meId, peerUserId);
  if (!conv) {
    const err = new Error("Conversation not found");
    (err as Error & { status: number }).status = 404;
    throw err;
  }

  const msg = await prisma.message.create({
    data: {
      conversationId: conv.id,
      senderId: meId,
      body: body.trim(),
    },
  });

  await prisma.conversation.update({
    where: { id: conv.id },
    data: { updatedAt: new Date() },
  });

  await prisma.notification.create({
    data: {
      userId: peerUserId,
      type: "NEW_MESSAGE",
      payload: { conversationId: conv.id, preview: body.slice(0, 120) },
    },
  });

  return {
    id: msg.id,
    conversationId: conv.id,
    from: "me" as const,
    text: msg.body,
    time: formatMessageClock(msg.createdAt),
    createdAt: msg.createdAt.toISOString(),
  };
}

export async function suggestionsForPeer(meId: string, peerUserId: string): Promise<string[]> {
  const [userAId, userBId] = orderedUserPair(meId, peerUserId);
  const match = await prisma.match.findUnique({
    where: { userAId_userBId: { userAId, userBId } },
  });
  const traits = (match?.sharedTraits as string[]) ?? [];
  const base = [
    "Ask about their slowest, happiest Sunday",
    "Share a song that ruined you in the best way",
    "What's the smallest thing that made them smile this week?",
  ];
  if (traits.length) {
    return [`You both seem into ${traits[0]} — ask how they got into it.`, ...base].slice(0, 5);
  }
  return base;
}
