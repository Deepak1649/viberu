export type OnboardingVibeInput = {
  communicationStyle: string;
  connectionStyle: string;
  socialEnergy: number;
  stabilityVsSpont: number;
  conflictStyle: string;
  weekendStyle: string;
};

export type VibeComputation = {
  label: string;
  tagline: string;
  summary: string;
  tags: string[];
  bars: { label: string; value: number; hint: string }[];
  matchArchetypes: string[];
};

/** Deterministic personality snapshot from onboarding sliders + choices (swap for ML later). */
export function computeVibeFromOnboarding(input: OnboardingVibeInput): VibeComputation {
  const reflective = input.communicationStyle.includes("Thoughtful");
  const playful = input.communicationStyle.includes("Playful");
  const direct = input.communicationStyle.includes("Direct");
  const soft = input.communicationStyle.includes("Soft");

  const deep = input.connectionStyle.includes("Deep");
  const steady = input.connectionStyle.includes("Steady");
  const adventurous = input.connectionStyle.includes("Adventurous");

  const introvertScore = 100 - input.socialEnergy;
  const spontScore = input.stabilityVsSpont;

  let label = "Grounded Optimist";
  let tagline = "You bring warmth with clear boundaries.";
  let summary =
    "You move through dating with intention — you're optimistic about people without handing over your peace.";
  let tags = ["Steady Presence", "Curious Heart", "Quiet Confidence"];
  let matchArchetypes = ["Quiet Creative", "Soft Idealist", "Calm Romantic"];

  if (reflective && deep && introvertScore > 55) {
    label = "Calm Romantic";
    tagline = "You love deeply, slowly, and on purpose.";
    summary =
      "You're emotionally fluent and quietly magnetic. You cultivate closeness instead of chasing noise.";
    tags = ["Deep Thinker", "Soft Idealist", "Steady Presence", "Curious Heart"];
    matchArchetypes = ["Grounded Optimist", "Quiet Creative", "Soft Idealist"];
  } else if (playful || adventurous) {
    label = "Playful Explorer";
    tagline = "Curiosity is your love language.";
    summary =
      "You light up around new ideas and small adventures — but you still notice when someone feels safe.";
    tags = ["Playful Explorer", "Ambitious Introvert", "Curious Heart"];
    matchArchetypes = ["Grounded Optimist", "Calm Romantic", "Quiet Creative"];
  } else if (direct && !deep) {
    label = "Ambitious Explorer";
    tagline = "Clear heart, clear words.";
    summary =
      "You don't confuse kindness with vagueness — you say what you mean and make space for others to do the same.";
    tags = ["Direct Communicator", "Grounded Optimist", "Curious Heart"];
    matchArchetypes = ["Soft Idealist", "Steady Presence", "Playful Explorer"];
  } else if (soft && steady) {
    label = "Soft Idealist";
    tagline = "You believe love should feel gentle on the nervous system.";
    summary =
      "You're tuned into emotional texture — small gestures matter to you more than grand performances.";
    tags = ["Soft Idealist", "Deep Thinker", "Steady Presence"];
    matchArchetypes = ["Calm Romantic", "Quiet Creative", "Grounded Optimist"];
  } else if (introvertScore > 60 && spontScore < 45) {
    label = "Quiet Creative";
    tagline = "You fall in love with details.";
    summary =
      "You recharge alone but love richly — your connections tend to be fewer and exponentially deeper.";
    tags = ["Quiet Creative", "Deep Thinker", "Calm Romantic"];
    matchArchetypes = ["Soft Idealist", "Grounded Optimist", "Playful Explorer"];
  }

  const communication =
    reflective ? 86 : playful ? 72 : direct ? 68 : soft ? 82 : 74;
  const socialEnergyBar = Math.round(35 + (input.socialEnergy / 100) * 50);
  const romanticIntensity =
    deep ? 82 : adventurous ? 74 : steady ? 76 : 68;
  const spontaneityBar = Math.round(40 + (spontScore / 100) * 45);
  const openness =
    input.conflictStyle.includes("Talk it through") ? 88 : soft ? 84 : 71;

  const bars: VibeComputation["bars"] = [
    { label: "Communication", value: communication, hint: reflective ? "Honest · reflective" : playful ? "Warm · expressive" : "Clear · kind" },
    { label: "Social energy", value: socialEnergyBar, hint: introvertScore > 55 ? "Recharges in stillness" : "Feeds off good company" },
    { label: "Romantic intensity", value: romanticIntensity, hint: deep ? "All-in, never loud" : "Bright and present" },
    { label: "Spontaneity", value: spontaneityBar, hint: spontScore > 55 ? "Says yes to the detour" : "Plans the surprise" },
    { label: "Emotional openness", value: openness, hint: openness > 80 ? "Rare and real" : "Growing edge" },
  ];

  return { label, tagline, summary, tags, bars, matchArchetypes };
}
