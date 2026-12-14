/**
 * Deterministic local score helper.
 * Competitive scores must NOT trust this client-side value as authoritative.
 */
export function calculateRunScore(distance: number, collectibles: number, cleanLandings: number) {
  return Math.max(0, Math.floor(distance * 2 + collectibles * 100 + cleanLandings * 50));
}
