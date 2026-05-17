/**
 * Number / display formatting helpers.
 *
 * `formatCount` consolidates the `formatCount` implementations duplicated
 * inline across the dashboard pages. Call sites are NOT migrated yet —
 * feature agents will swap them over incrementally.
 */

/**
 * Format a count for compact display: e.g. 1234 -> "1.2K", 3_400_000 -> "3.4M".
 * Values under 1,000 are returned as-is. Nullish / zero values yield "0".
 */
export function formatCount(n: number | null | undefined): string {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}
