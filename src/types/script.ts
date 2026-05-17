/**
 * Shared Script + SavedFilter types — mirror the `scripts` and
 * `saved_filters` tables added in supabase/migrations/002_swarm_m1.sql.
 *
 * The `*_json` columns are loosely typed here; feature agents own the
 * concrete shapes and may tighten these as the script-builder lands.
 */

export type ScriptStatus = "draft" | "researching" | "ready" | "archived";

/** Full row of the `scripts` table. */
export interface Script {
  id: string;
  user_id: string;
  title: string | null;
  /** Free-form status; `ScriptStatus` lists the expected values. */
  status: string | null;
  topic_json: Record<string, unknown> | null;
  research_json: Record<string, unknown> | null;
  hooks_json: Record<string, unknown> | null;
  body: string | null;
  reference_post_ids: string[] | null;
  created_at: string;
  updated_at: string;
}

/** Full row of the `saved_filters` table — a named discovery filter preset. */
export interface SavedFilter {
  id: string;
  user_id: string;
  name: string;
  filter_json: Record<string, unknown> | null;
  created_at: string;
}
