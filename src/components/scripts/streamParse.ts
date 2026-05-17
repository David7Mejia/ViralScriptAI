/**
 * Tolerant partial-JSON parsing for the script wizard's streamed AI output.
 *
 * `streamObject(...).toTextStreamResponse()` emits a single JSON document that
 * grows token-by-token, so most intermediate chunks are syntactically
 * incomplete. `tryParsePartialJson` repairs the tail (closing open strings,
 * arrays and objects) so the UI can render progressively.
 */

/** Attempt to parse possibly-incomplete JSON; returns null on failure. */
export function tryParsePartialJson<T>(text: string): T | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  // Fast path — already valid.
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    /* fall through to repair */
  }

  const repaired = repair(trimmed);
  if (repaired == null) return null;
  try {
    return JSON.parse(repaired) as T;
  } catch {
    return null;
  }
}

/** Close any open strings / brackets so a prefix of JSON becomes parseable. */
function repair(text: string): string | null {
  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      stack.push("}");
    } else if (ch === "[") {
      stack.push("]");
    } else if (ch === "}" || ch === "]") {
      stack.pop();
    }
  }

  let out = text;
  // Drop a trailing escape char that would break the closing quote.
  if (escaped) out = out.slice(0, -1);
  if (inString) out += '"';

  // Trim a dangling comma or key/colon fragment before closing.
  out = out.replace(/,\s*$/, "");
  out = out.replace(/:\s*$/, ": null");
  out = out.replace(/"\s*$/, (m) => m); // keep — already balanced above

  for (let i = stack.length - 1; i >= 0; i--) {
    out += stack[i];
  }
  return out;
}
