import { PrismaClient, Gender, RelationshipGoal } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const INTERESTS = [
  "Coffee", "Hiking", "Pottery", "Photography", "Live music", "Books",
  "Cooking", "Travel", "Yoga", "Cycling", "Cinema", "Poetry",
  "Dancing", "Surfing", "Climbing", "Tennis", "Wine", "Plants",
  "Vinyl", "Board games", "Stand-up", "Festivals", "Art", "Long walks",
  "Jazz", "Design", "Film photography",
];

type SeedPerson = {
  email: string;
  displayName: string;
  age: number;
  gender: Gender;
  bio: string;
  neighbor: string;
  lat: number;
  lng: number;
  goals: RelationshipGoal;
  interests: string[];
  weekend: string;
  conflict: string;
  stability: number;
  connection: string;
  socialEnergy: number;
  communication: string;
  photoSeeds: string[];
  vibeLabel: string;
  vibeTagline: string;
  vibeSummary: string;
  vibeTags: string[];
  bars: { label: string; value: number; hint: string }[];
  archetypes: string[];
  verified: boolean;
};

const photo = (seed: string) =>
  `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=800&h=1000&q=80`;

const PEOPLE: SeedPerson[] = [
  {
    email: "aria@vibe.co",
    displayName: "Aria",
    age: 26,
    gender: "WOMAN",
    bio: "Ceramicist, late-night reader, slow Sunday devotee.",
    neighbor: "Bandra West",
    lat: 19.0596,
    lng: 72.8295,
    goals: "LONG_TERM",
    interests: ["Pottery", "Jazz", "Hiking", "Film photography", "Coffee", "Books"],
    weekend: "Quiet morning, slow afternoon, one good plan",
    conflict: "Talk it through, calmly, soon",
    stability: 38,
    connection: "Deep and slow",
    socialEnergy: 35,
    communication: "Thoughtful and reflective",
    photoSeeds: ["1488426862026-3ee34a7d66df", "1517841905240-472988babdf9"],
    vibeLabel: "Calm Romantic",
    vibeTagline: "You love deeply, slowly, and on purpose.",
    vibeSummary:
      "You're emotionally fluent and quietly magnetic. You don't chase — you cultivate. You're drawn to people who can sit in silence with you and still feel close.",
    vibeTags: ["Deep Thinker", "Soft Idealist", "Steady Presence", "Curious Heart"],
    bars: [
      { label: "Communication", value: 86, hint: "Honest · reflective" },
      { label: "Social energy", value: 42, hint: "Recharges in stillness" },
      { label: "Romantic intensity", value: 78, hint: "All-in, never loud" },
      { label: "Spontaneity", value: 55, hint: "Plans the surprise" },
      { label: "Emotional openness", value: 91, hint: "Rare and real" },
    ],
    archetypes: ["Grounded Optimist", "Quiet Creative", "Soft Idealist"],
    verified: true,
  },
  {
    email: "kai@vibe.co",
    displayName: "Kai",
    age: 28,
    gender: "MAN",
    bio: "Product designer who'd rather walk than scroll.",
    neighbor: "Indiranagar",
    lat: 12.9719,
    lng: 77.6412,
    goals: "LONG_TERM",
    interests: ["Design", "Cycling", "Coffee", "Board games", "Photography", "Travel"],
    weekend: "Long drive somewhere new",
    conflict: "Need space, then come back",
    stability: 72,
    connection: "Playful and curious",
    socialEnergy: 58,
    communication: "Playful and warm",
    photoSeeds: ["1500648767791-00dcc994a43e", "1506794778202-cad84cf45f1d"],
    vibeLabel: "Playful Explorer",
    vibeTagline: "Curiosity is your love language.",
    vibeSummary:
      "You light up around new ideas and small adventures — but you still notice when someone feels safe.",
    vibeTags: ["Playful Explorer", "Ambitious Introvert", "Curious Heart"],
    bars: [
      { label: "Communication", value: 72, hint: "Warm · expressive" },
      { label: "Social energy", value: 58, hint: "Feeds off good company" },
      { label: "Romantic intensity", value: 74, hint: "Bright and present" },
      { label: "Spontaneity", value: 72, hint: "Says yes to the detour" },
      { label: "Emotional openness", value: 71, hint: "Growing edge" },
    ],
    archetypes: ["Grounded Optimist", "Calm Romantic", "Quiet Creative"],
    verified: true,
  },
  {
    email: "noor@vibe.co",
    displayName: "Noor",
    age: 25,
    gender: "WOMAN",
    bio: "Writes poems she'll never publish. Loves rain.",
    neighbor: "Hauz Khas",
    lat: 28.5494,
    lng: 77.2001,
    goals: "OPEN_TO_SERIOUS",
    interests: ["Poetry", "Books", "Cooking", "Cinema", "Art", "Long walks"],
    weekend: "Cooking, books, my person",
    conflict: "Talk it through, calmly, soon",
    stability: 45,
    connection: "Deep and slow",
    socialEnergy: 40,
    communication: "Soft and gentle",
    photoSeeds: ["1494790108377-be9c29b29330", "1438761681033-6461ffad8d80"],
    vibeLabel: "Soft Idealist",
    vibeTagline: "You believe love should feel gentle on the nervous system.",
    vibeSummary:
      "You're tuned into emotional texture — small gestures matter to you more than grand performances.",
    vibeTags: ["Soft Idealist", "Deep Thinker", "Steady Presence"],
    bars: [
      { label: "Communication", value: 82, hint: "Honest · reflective" },
      { label: "Social energy", value: 44, hint: "Recharges in stillness" },
      { label: "Romantic intensity", value: 82, hint: "All-in, never loud" },
      { label: "Spontaneity", value: 48, hint: "Plans the surprise" },
      { label: "Emotional openness", value: 84, hint: "Rare and real" },
    ],
    archetypes: ["Calm Romantic", "Quiet Creative", "Grounded Optimist"],
    verified: false,
  },
  {
    email: "demo@vibe.co",
    displayName: "Demo",
    age: 29,
    gender: "NON_BINARY",
    bio: "Built for testing the full stack — say hi.",
    neighbor: "Greater Kailash",
    lat: 28.5489,
    lng: 77.2428,
    goals: "OPEN_TO_SERIOUS",
    interests: ["Coffee", "Yoga", "Cinema", "Travel", "Art", "Wine"],
    weekend: "Quiet morning, slow afternoon, one good plan",
    conflict: "Talk it through, calmly, soon",
    stability: 50,
    connection: "Steady and warm",
    socialEnergy: 48,
    communication: "Thoughtful and reflective",
    photoSeeds: ["1531746020798-e6953c6e8e04"],
    vibeLabel: "Grounded Optimist",
    vibeTagline: "You bring warmth with clear boundaries.",
    vibeSummary:
      "You move through dating with intention — you're optimistic about people without handing over your peace.",
    vibeTags: ["Steady Presence", "Curious Heart", "Quiet Confidence"],
    bars: [
      { label: "Communication", value: 74, hint: "Honest · reflective" },
      { label: "Social energy", value: 48, hint: "Feeds off good company" },
      { label: "Romantic intensity", value: 76, hint: "Bright and present" },
      { label: "Spontaneity", value: 52, hint: "Plans the surprise" },
      { label: "Emotional openness", value: 80, hint: "Rare and real" },
    ],
    archetypes: ["Quiet Creative", "Soft Idealist", "Calm Romantic"],
    verified: true,
  },
];

async function main() {
  const hash = await bcrypt.hash("password123", 12);

  await prisma.message.deleteMany();
  await prisma.conversationParticipant.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.match.deleteMany();
  await prisma.like.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.questionAnswer.deleteMany();
  await prisma.profileInterest.deleteMany();
  await prisma.photo.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.userPreference.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.interest.deleteMany();

  await prisma.interest.createMany({
    data: INTERESTS.map((name) => ({ name })),
    skipDuplicates: true,
  });

  const interestMap = Object.fromEntries(
    (await prisma.interest.findMany()).map((i) => [i.name, i.id]),
  );

  const userIds: string[] = [];

  for (const p of PEOPLE) {
    const user = await prisma.user.create({
      data: {
        email: p.email,
        passwordHash: hash,
        preferences: {
          create: { interestedInGenders: ["Everyone"] },
        },
        profile: {
          create: {
            displayName: p.displayName,
            age: p.age,
            gender: p.gender,
            bio: p.bio,
            locationLabel: p.neighbor,
            latitude: p.lat,
            longitude: p.lng,
            relationshipGoal: p.goals,
            weekendStyle: p.weekend,
            conflictStyle: p.conflict,
            stabilityVsSpont: p.stability,
            connectionStyle: p.connection,
            socialEnergy: p.socialEnergy,
            communicationStyle: p.communication,
            onboardingComplete: true,
            vibeLabel: p.vibeLabel,
            vibeTagline: p.vibeTagline,
            vibeSummary: p.vibeSummary,
            vibeTags: p.vibeTags,
            personalityBars: p.bars,
            likelyMatchArchetypes: p.archetypes,
            verified: p.verified,
            interests: {
              createMany: {
                data: p.interests.map((name) => ({
                  interestId: interestMap[name]!,
                })),
              },
            },
            photos: {
              create: p.photoSeeds.map((s, i) => ({
                url: photo(s),
                sortOrder: i,
              })),
            },
          },
        },
      },
    });
    userIds.push(user.id);
  }

  const [uAria, uKai] = userIds;

  await prisma.like.createMany({
    data: [
      { fromUserId: uAria, toUserId: uKai },
      { fromUserId: uKai, toUserId: uAria },
    ],
  });

  const [a, b] = uAria < uKai ? [uAria, uKai] : [uKai, uAria];
  const match = await prisma.match.create({
    data: {
      userAId: a,
      userBId: b,
      compatibilityScore: 94,
      whyMatch:
        "You both value depth over noise and prefer one long conversation to ten short ones.",
      sharedTraits: ["Emotional honesty", "Slow mornings", "Indie cinema"],
      conversation: { create: {} },
    },
    include: { conversation: true },
  });

  await prisma.conversationParticipant.createMany({
    data: [
      { conversationId: match.conversation!.id, userId: a },
      { conversationId: match.conversation!.id, userId: b },
    ],
  });

  await prisma.message.createMany({
    data: [
      {
        conversationId: match.conversation!.id,
        senderId: uAria,
        body: "Okay but the slow Sunday agenda is dangerously aligned ☕",
      },
      {
        conversationId: match.conversation!.id,
        senderId: uKai,
        body: "Ceramics first, chaos never — noted.",
      },
    ],
  });

  console.log("Seed complete. Login any seed user with password: password123");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
