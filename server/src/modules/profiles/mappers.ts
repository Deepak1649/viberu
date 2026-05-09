import type { Gender, Profile, RelationshipGoal } from "@prisma/client";

export function mapGenderFromUi(label: string): Gender {
  switch (label) {
    case "Woman":
      return "WOMAN";
    case "Man":
      return "MAN";
    case "Non-binary":
      return "NON_BINARY";
    default:
      return "SELF_DESCRIBE";
  }
}

export function mapGoalFromUi(label: string): RelationshipGoal {
  switch (label) {
    case "Long-term":
      return "LONG_TERM";
    case "Open to serious":
      return "OPEN_TO_SERIOUS";
    case "Something thoughtful & casual":
      return "THOUGHTFUL_CASUAL";
    default:
      return "FIGURING_OUT";
  }
}

export function relationshipGoalLabel(g: RelationshipGoal | null): string {
  if (!g) return "";
  const labels: Record<RelationshipGoal, string> = {
    LONG_TERM: "Long-term",
    OPEN_TO_SERIOUS: "Open to serious",
    THOUGHTFUL_CASUAL: "Something thoughtful & casual",
    FIGURING_OUT: "Still figuring it out",
  };
  return labels[g];
}

export function vibeTagsFromProfile(p: Profile): string[] {
  const raw = p.vibeTags;
  if (Array.isArray(raw)) return raw.filter((x): x is string => typeof x === "string");
  return [];
}

export function barsFromProfile(p: Profile): { label: string; value: number; hint: string }[] {
  const raw = p.personalityBars;
  if (Array.isArray(raw)) {
    return raw.filter((x): x is { label: string; value: number; hint: string } => {
      return (
        typeof x === "object" &&
        x !== null &&
        "label" in x &&
        "value" in x &&
        "hint" in x
      );
    });
  }
  return [];
}
