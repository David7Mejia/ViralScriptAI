/**
 * scripts/seed-api-key.ts
 *
 * Dev helper: upserts a fixed local dev user and mints an API key for the
 * Chrome extension to use against `/api/ext/sync/*`.
 *
 * The raw key is printed ONCE to stdout — copy it into the extension's
 * settings (it is stored only as a SHA-256 hash in `api_keys`).
 *
 * Run (no `tsx` in deps yet — install it transiently):
 *   npx --yes tsx scripts/seed-api-key.ts
 *
 * Requires SUPABASE_URL and SUPABASE_SECRET_KEY in .env / .env.local.
 *
 * NOTE: This script intentionally is NOT wired into package.json scripts
 * because `tsx` is not a project dependency. It does NOT run automatically.
 */

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import { createHash, randomBytes } from "crypto";

// Load .env.local first (Next.js precedence), then .env as fallback.
config({ path: ".env.local" });
config({ path: ".env" });

const DEV_AUTH0_ID = "dev-local";
const DEV_EMAIL = "david7mejia@gmail.com";
const DEV_NAME = "Dev Local";
const KEY_NAME = "dev-extension-key";

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey) {
    console.error(
      "ERROR: SUPABASE_URL and SUPABASE_SECRET_KEY must be set in .env / .env.local"
    );
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseSecretKey);

  // 1. Upsert the dev user (fixed auth0_id so it is stable across runs).
  const { data: user, error: userError } = await supabase
    .from("users")
    .upsert(
      {
        auth0_id: DEV_AUTH0_ID,
        email: DEV_EMAIL,
        name: DEV_NAME,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "auth0_id" }
    )
    .select("id, email")
    .single();

  if (userError || !user) {
    console.error("ERROR: failed to upsert dev user:", userError?.message);
    process.exit(1);
  }

  // 2. Mint an API key — same format/hashing as src/app/api/user/api-keys.
  const rawKey = `cc_${randomBytes(20).toString("hex")}`;
  const keyHash = createHash("sha256").update(rawKey).digest("hex");
  const keyPrefix = rawKey.slice(0, 11); // "cc_" + first 8 hex chars

  const { error: keyError } = await supabase.from("api_keys").insert({
    user_id: user.id,
    key_hash: keyHash,
    key_prefix: keyPrefix,
    name: KEY_NAME,
  });

  if (keyError) {
    console.error("ERROR: failed to insert api_key:", keyError.message);
    process.exit(1);
  }

  // 3. Print the raw key once.
  console.log("");
  console.log("✓ Dev user + API key seeded.");
  console.log(`  user_id : ${user.id}`);
  console.log(`  email   : ${user.email}`);
  console.log("");
  console.log("  API KEY (shown once — copy it now):");
  console.log("");
  console.log(`    ${rawKey}`);
  console.log("");
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
