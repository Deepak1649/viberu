import { z } from "zod";

export const onboardingCompleteSchema = z.object({
  photoUrls: z.array(z.string().min(1)).max(6).default([]),
  displayName: z.string().min(1).max(80),
  age: z.number().int().min(18).max(90),
  gender: z.enum(["Woman", "Man", "Non-binary", "Prefer to self-describe"]),
  interestedIn: z.array(z.enum(["Women", "Men", "Non-binary", "Everyone"])).min(1),
  locationLabel: z.string().min(1).max(120),
  goals: z.enum(["Long-term", "Open to serious", "Something thoughtful & casual", "Still figuring it out"]),
  interests: z.array(z.string()).min(4).max(24),
  weekend: z.enum([
    "Quiet morning, slow afternoon, one good plan",
    "Out the whole day, dancing by night",
    "Long drive somewhere new",
    "Cooking, books, my person",
  ]),
  conflict: z.enum([
    "Talk it through, calmly, soon",
    "Need space, then come back",
    "Direct and quick — clear the air fast",
    "I avoid it more than I'd like to",
  ]),
  stability: z.number().min(0).max(100),
  connection: z.enum(["Deep and slow", "Playful and curious", "Steady and warm", "Adventurous and alive"]),
  socialEnergy: z.number().min(0).max(100),
  communication: z.enum(["Thoughtful and reflective", "Playful and warm", "Direct and clear", "Soft and gentle"]),
  bio: z.string().max(2000).optional().default(""),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});
