/** Canonical ordering so Match rows are unique regardless of like direction. */
export function orderedUserPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}
