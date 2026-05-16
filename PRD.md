# Oraion — Product Requirements Document

**The Frankenstein Lab for Creators.** Save anything, analyze everything, ship like the people who already won.

> *"From viral hook to sale. The only content brain that follows the money."*

---

## 0. How to read this doc

This PRD is the **canon** for Oraion. It supersedes `mvp_brief.md`, `oraion.one/md_files/prd_plan*.md`, and the working notes in `recursive-hopping-pretzel.md`. Anything missing from those files but present here = the call. Anything contradicting = trust this.

It is structured for two readers:

1. **Builder (you, today):** §1 vision → §2 thesis → §17 MVP-cut → §18 what-ships-this-week. That's the operating loop.
2. **Stakeholder (future-you, an investor, a hire):** §1 → §3 personas → §4 competitive frame → §5 positioning → §16 economics → §19 risks.

Skip sections by their headline. Every section has a TL;DR in italics under the title.

---

## 1. Vision (one paragraph)

*A creator opens their phone. They scroll Instagram, see a Reel they want to emulate. One tap on the share sheet → "Oraion." They keep scrolling. Two seconds later they open a Spanish ad on Hotmart. Tap → save. They keep scrolling. They open Facebook Ad Library on their laptop, pin three ads in the Oraion extension, click "save funnel" — Oraion grabs the creative, walks the click, transcribes the VSL, fingerprints the checkout, and stitches it into a single Funnel record. By dinner, the creator opens Oraion on web, drops their entire week's saves into the Studio whiteboard, and asks: "Show me every CTA from these 47 saves, ranked by who sends to ManyChat vs DM vs Skool. Then write me a 60-second script in my voice that combines the #1 hook with the #1 CTA, in Spanish." Oraion does it. The creator films it on their iPhone before bed.*

Oraion is the **unification layer** the creator economy has been missing: Sandcastles' organic outlier brain + PulpoIA's ad-spy chrome + Blort's whiteboard remix workflow + a real funnel-hacking engine — wrapped in a triad (Chrome extension + Web app + Mobile app) and bilingual EN/ES (PT phase 2) from day one.

---

## 2. Thesis — why this exists, why now

*Three categories of tools exist. None of them connect. Oraion is the seam.*

### 2.1 The market is bifurcated and it's a gift

| Lane | Examples | Strength | Glaring gap |
|---|---|---|---|
| **Organic content research** | Sandcastles, Virlo, CILA, Blort | Outlier feeds, hook taxonomies, script generation | Zero ad-library coverage. Zero post-click. Zero funnel. |
| **Paid ad spy** | AdSpy, BigSpy, Minea, PulpoIA | Massive ad libraries, scaling signals, checkout filters | Zero organic. Shallow analysis. No script remix. |
| **Whiteboard / multi-model chat** | Blort, Poppy AI, NotebookLM | Beautiful UX, model switching, file ingest | No discovery, no extension, no mobile, no funnel data. |

Nobody bridges. Nobody unifies. The creator who wants to *funnel-hack a Hotmart info-product on PulpoIA* and then *remix the hook in their voice on Sandcastles* is running two subscriptions, two windows, two clipboards. **The seam is the product.**

### 2.2 Why the moment is right

- **TikTok/Reels saturation** has trained creators that **modeling > originality**. "Funnel hacking" went mainstream in 2025. The audience exists.
- **LATAM info-product economy** ($1B+ on Hotmart alone) is shipping in Spanish, monetizing on PIX/Hotmart, and **served by zero English-built tool**.
- **Multimodal Claude/Gemini** at $0.02–0.06/clip makes per-video deep analysis economically viable for the first time.
- **Browser-extension capture-while-browsing** is the lowest-friction acquisition channel any creator-tool can ship — and only PulpoIA among the three has one (589 installs).
- **Hardware shift to phone-first creation** in LATAM means **mobile share-sheet is the activation event**. Nobody serves it.

### 2.3 The unifying idea — the Saved Object

Every existing tool stores a flat list of `videos[]` or `ads[]`. Oraion stores a graph node:

```
Save = {
  type:           reel | tiktok | youtube | meta_ad | landing_page | vsl | image | url,
  source:         capture_surface,
  creator:        Creator (linked, cross-platform),
  media:          { thumbnails, frames, transcript, cdn_url },
  analysis:       { hook, hook_first_3s, beat_sheet, structure, why_it_works, visual_techniques },
  ctas:           CTA[]   // verbal + on-screen
  funnel:         FunnelEdge?  → LandingPage?  → VSL?  → Checkout? (Hotmart/Kiwify/Stripe/Shopify) → Pixel?,
  templates:      Template[]  // hooks abstracted with {variables}
  collections:    Collection[],
  tags:           string[]
}
```

**This object is the spine of the PRD.** Every screen, every API, every analysis, every script-generation prompt operates on it. No competitor has the data model to produce it because each was built from one corner of the market.

---

## 3. Personas

*Three. They share a save-button and diverge after.*

### 3.1 "Camila" — the LATAM info-product creator (primary, 60% of revenue)

- 23–38, Spanish-first, posts daily Reels/TikToks, sells a $9–$47 ebook on Hotmart.
- Funnel: Reel → DM/ManyChat → free PDF → Hotmart checkout.
- **Job:** "Find a winning offer in my niche, model the funnel end-to-end, and ship a script in my voice today." Currently uses PulpoIA + ChatGPT manually.
- Phone-first. Will not pay $99/mo USD; will pay $19/mo PPP-adjusted.
- Loves: Telegram support, outcome-guarantee copy, course bundles, Skool community.

### 3.2 "Tyler" — the English-speaking solo creator (35% of revenue)

- 18–35, English, posts 3–7 short-forms/week, monetizes via brand deals, affiliate, $30–$150 digital products.
- Currently runs Sandcastles ($49) + ChatGPT subscription. Frustrated by Sandcastles' robotic scripts and credit anxiety.
- **Job:** "Find what's working in my niche, extract the pattern, write the next one in my voice."
- Desktop-and-phone. Pays $29–$49/mo for a tool that converts saves → scripts cleanly.
- Loves: Chrome extension, mobile share-sheet, transparent credits, multi-model chat.

### 3.3 "Marcela" — the agency operator / strat lead (5% of revenue, 60% of LTV)

- 28–45, runs a creative shop with 4–20 creators or paid clients.
- **Job:** "Build a competitive intelligence library across 30 brands and turn it into ad creative briefs every week."
- Pays $99–$249/mo for seats + bulk-import + API + brand boards.
- Loves: collaborative whiteboards, exportable briefs, API/Zapier, agency-tier seats.

**Not personas:** voice-cloning influencer, AI video generator, faceless YouTube channel automator. Out of scope.

---

## 4. Competitive frame (the truth about who's playing)

*Detailed teardowns are at the end of this doc (Appendix A); the executive read is here.*

### 4.1 The three direct competitors

| | Blort | Sandcastles | PulpoIA |
|---|---|---|---|
| **Strengths** | Whiteboard UX, multi-model chat, 150-language output, Profile Extraction | Best organic outlier feed, brand momentum (30K users, 4.9★), YouTube-heavy corpus | Spanish-native, Chrome extension default, checkout-fingerprint filter, course-bundle GTM, outcome-guarantee |
| **Weaknesses** | Web-only, no extension, no mobile, no funnel/ad data, generic scripts | English-only, web-only, no ads, no LP, credit anxiety on Pro tier (~3 vid/day) | Meta-only, no organic, no scripts, no mobile, USD-billed (no PPP), WordPress-paced |
| **Pricing entry** | $39 Basic / $59 Pro | $39/yr / $49/mo Pro | $14.99 intro → $29.99 Hunter / $69.99 Scaler |
| **Moat** | UX | Dataset | Cultural fit + course bundle |
| **Where we hit them** | Add extension + mobile + funnel they don't have | Add ad spy + mobile + LATAM + better scripts | Add organic + mobile + bilingual + PPP + script remix |

### 4.2 The whitespace inventory (verified open as of 2026-04)

1. **Save-and-emulate ⨯ ad-spy ⨯ funnel-analysis** unified — *nobody*.
2. **Multi-modal saved object** (ad + LP + VSL + checkout in one record) — *nobody*.
3. **Spanish + Portuguese UI + PPP pricing** — *PulpoIA half-fills, no PT, no PPP*.
4. **Mobile + Extension + Web triad** — *nobody (PulpoIA has only ext)*.
5. **CTA taxonomy + cross-creator CTA search** — *nobody*.
6. **Funnel-clone search** ("show me brands running the same Hotmart funnel") — *nobody*.
7. **TikTok ad spy / Google Ads Transparency Center** — *nobody*.
8. **Beat-sheet / story-arc tagging as a first-class object** — *nobody*.

That's eight defensible whitespaces. We claim 1, 2, 3, 4 in V1, 5 and 6 in V2, 7 and 8 in V3.

### 4.3 The strategic move

We **do not out-Blort Blort**. Their UX lead is real but UX leads decay. We out-flank with surfaces (extension + mobile), data (ads + funnels), localization (ES/PT/PPP), and adopt their best moves (multi-model chat, whiteboard) as table-stakes by V2.

We **do not out-Sandcastles Sandcastles** on organic dataset depth. We add the dataset over time but we beat them on (a) script quality (templates + voice profiles), (b) ad coverage, (c) extension+mobile, (d) LATAM.

We **borrow PulpoIA's GTM wholesale** — outcome-guarantee, course-bundle, Telegram support, live YouTube workshops, annual VIP framing — because these convert in our primary market.

---

## 5. Positioning

*One line. Six words for the headline, eighteen for the deck.*

**Headline:** "Save the post. Spy the ad. See the funnel."

**One-liner:** "The only place to Frankenstein your whole content — capture, analyze, and remix winning hooks, ads, and funnels in your voice, in any language, on any device."

**Anti-positioning:**
- Not "AI video generator" (Sora/Runway/Veed lane)
- Not "scheduler" (Buffer/Later/Metricool lane)
- Not "voice cloner" (ElevenLabs/HeyGen lane)
- Not "ChatGPT for creators" (ChatGPT does it free)

**Tagline candidates by audience:**
- LATAM: *"Hackea cualquier embudo. En tu voz. En tu idioma."*
- English creator: *"Save what's working. We'll show you why."*
- Agency: *"Your team's competitive-intelligence brain."*

---

## 6. The Triad — three surfaces, one backend

*Each surface has one job. Together they are the moat.*

### 6.1 Chrome extension (free → freemium funnel)

**Job:** capture-while-browsing on the desktop where research actually happens.

**Sites covered:**
- `tiktok.com/@*/video/*` and `instagram.com/{reel,p}/*` → "Save to Oraion" floating button.
- `youtube.com/{watch,shorts}/*` → same.
- `facebook.com/ads/library/*` → save button on each ad card; bulk-pin mode for multi-select.
- `*` (any page) → universal "save this URL" toolbar action (lands as `type: url` for landing-page/VSL analysis).
- Profile pages (`tiktok.com/@handle`, `instagram.com/handle`) → "Save Top 20" → kicks Profile Extraction job.
- Saved-collections pages (`/saved`, `/saved/all-posts/`) → "Bulk import" (extension auto-scrolls, collects URLs, sends to `/v1/imports/bulk`).

**Auth:** OAuth via Clerk. Long-lived API token in `chrome.storage.local`, scoped, revokable from web settings. Bearer-format `cc_…` already implemented.

**Hard rules:**
- Extension does **not** download videos, scrape personal data, or render UI beyond a button + status toast.
- Extension is the **acquisition channel**: free forever, capped at N saves/month for free users (default 50). Paid users get unlimited.

### 6.2 Web app (the workbench)

**Job:** the place creators come to do real analysis, scripts, and team work.

V1 surfaces (exist or near-exist in current repo):
- `/dashboard` overview
- `/dashboard/discover` — feed of all posts across tracked creators
- `/dashboard/creators` and `/dashboard/creators/[id]` — creator pages
- `/dashboard/creators/[id]/posts/[postId]` — post detail with Overview / Transcript / Analysis / Visual tabs (already shipped)
- `/dashboard/collections` and `/dashboard/collections/[id]`
- `/dashboard/research` — paste-URL flow (already shipped via `DashboardComponent`)
- `/dashboard/settings` — incl. API keys for extension

V1 surfaces to add:
- `/inbox` — three-column idea inbox (replaces /research as default landing).
- `/idea/[id]` — full-page detail with Why-It-Works, beat sheet, CTA chips, hook breakdown.
- `/vault` — template library.
- `/script/[id]` — generated script editor with hook/body/CTA + voice slider + regenerate.
- `/calendar` — week view with To Create / Created / Skipped.
- `/funnels` — saved funnels (multi-step records).
- `/funnels/[id]` — funnel detail (ad → LP → VSL → checkout graph).
- `/billing` and `/billing/credits`.
- `/import` — paste-URL form (already exists; promote it).

V2 surfaces:
- `/studio` — Whiteboard. React Flow canvas. VideoCard / TextNote / ChatNode / FunnelNode.
- `/library` — public viral library (cold-start retention play).
- `/teams/[id]` — team workspaces, comments, brand boards.

### 6.3 Mobile app (the activation surface)

**Job:** make saving as easy as DMing a friend.

Built on top of the existing `/oraion-mobile/` blueprint — Expo + React Native + WatermelonDB local + Supabase sync.

Critical features (P0):
- iOS Share Extension target. Android Share Intent equivalent.
- Receives URL from Instagram/TikTok/Facebook/YouTube share sheet.
- POSTs to `/v1/imports` with `source: 'ios_share' | 'android_share'`.
- Haptic confirmation, dismiss <500ms. **Never blocks the user.**
- Library view with platform tiles, recently saved, collections.
- Post detail with native video playback + analysis chips.
- Offline-first (WatermelonDB) with Supabase Realtime sync.

Non-features (deferred):
- AI chat in mobile (browser-based for V1).
- Whiteboard on mobile (V2+).
- In-app recording / teleprompter (forever out — see §19).

---

## 7. Capture surfaces — full input matrix

*Every URL or file the system accepts, by route.*

| Source | Surface | Endpoint | What's captured |
|---|---|---|---|
| TikTok video URL | ext / mobile share / web paste | `POST /v1/imports` | Video, transcript, hook analysis, beat sheet |
| Instagram Reel/Post URL | ext / mobile / web | `POST /v1/imports` | Same |
| YouTube / Shorts URL | ext / mobile / web | `POST /v1/imports` | Same + chapters if long-form |
| X (Twitter) post URL | ext / web | `POST /v1/imports` | Caption + media + thread context |
| Facebook organic URL | ext / web | `POST /v1/imports` | Caption + media |
| **Meta Ad Library URL** | ext (preferred) / web | `POST /v1/imports` (`type: meta_ad`) | Creative + duration active + duplicate count + checkout/builder fingerprint of LP |
| Landing page URL | ext / web | `POST /v1/imports` (`type: landing_page`) | DOM, screenshots, copy hierarchy, fonts/colors, builder fingerprint, pixel detection |
| VSL URL | ext / web | `POST /v1/imports` (`type: vsl`) | Transcript with chapter detection, beat sheet, CTA timestamps |
| Image (drag-drop / share) | mobile / web | `POST /v1/imports` (`type: image`) | OCR + composition analysis |
| TikTok / IG profile handle | ext "Save Top 20" / web | `POST /v1/imports/profile` | Bulk import of top-N posts by engagement |
| Saved-posts page | ext bulk mode / web | `POST /v1/imports/bulk` | All collected URLs |
| Generic URL | ext universal | `POST /v1/imports` (`type: url`) | Auto-detect → land in correct pipeline |
| CSV of URLs | web upload | `POST /v1/imports/bulk` | Up to 1000 URLs/job |

All endpoints accept `auto_analyze: bool` (default true) and `collection_id?: uuid` so the extension can save-and-organize in one tap.

---

## 8. Analysis pipeline — the hardened video brain

*This section replaces "Analyze with Gemini" hand-waving. Every choice is justified by the `claude-video-vision` reference (Appendix B) and short-form-video research.*

### 8.1 Architectural commitment — two-pass, always

Every video goes through **two passes**. Never one. Never "let the LLM watch the MP4."

**Pass 1 (cheap structural):** ffmpeg + Whisper/Gemini-Flash audio. Outputs JSON. ~$0.001 per clip.

**Pass 2 (expensive perceptual):** vision LLM on a *curated* frame set guided by Pass 1's JSON. ~$0.02–0.05 per clip.

This is the single biggest cost-saver in the architecture. Skip Pass 1, your token bill is 10–50× higher and your hooks are randomly aligned to scene boundaries.

### 8.2 Pass 1 — Structural analysis (Inngest job: `video.analyze.structure`)

Tool: ffmpeg with multi-filter single-invocation. Detect:

- **scene_changes** — `scdet=threshold=10` → cuts list.
- **silence_intervals** — `silencedetect=n=-40dB:d=0.5`.
- **black_intervals** — `blackdetect`.
- **freeze_intervals** — `freezedetect=n=-60dB:d=2`.
- **motion** (SI/TI) — `siti=print_summary=1` → derives `content_profile` (talking-head vs action).
- **loudness** — `ebur128` → `mean_lufs`.
- **transcription** — Gemini 2.5 Flash on stripped 16kHz mono WAV (NOT the MP4) with `responseJsonSchema` + `thinkingBudget: 0`.

Persist to `video_analyses` table. Compute:
- `cuts_per_second = scenes.length / duration_seconds` — pacing metric.
- `hook_window_cuts = count(scenes where time < 3s)` — pattern-interrupt strength.
- `silence_density = sum(silence) / duration_seconds`.

### 8.3 Pass 2 — Perceptual analysis (Inngest job: `video.analyze.perceptual`)

Frame extraction strategy (auto-FPS curve copied verbatim from `claude-video-vision`):

```ts
function calculateAutoFps(durationSec: number): number {
  if (durationSec < 60)   return 2;   // 3 for short-form vertical, see below
  if (durationSec < 300)  return 1;
  if (durationSec < 900)  return 0.5;
  if (durationSec < 3600) return 0.2;
  return 0.1;
}
```

For TikTok/Reels (15–90s) we override to **3 fps in the first 5 seconds, 1 fps after**. Reason: hook density.

**Variable-FPS segments.** ffmpeg extracts per-segment, segments derived from Pass 1:
- 3 fps over `[0, 5s]` at 768px (hook window).
- 5 fps in a ±1.5s window around any moment where the transcript contains "look at this", "here's", "watch", "comment", "link in bio", "DM me", "swipe up".
- 1 fps elsewhere at 512px.
- Skip silence_intervals entirely.

**`view_sample` discipline.** Extract many → ship few. Default: extract 100, send 8 to the perception LLM (first/middle/last + 5 evenly spaced).

**Frame-mode descriptions for batch jobs.** When running profile-extraction on 20 videos, run a Haiku/Flash "describer" sub-agent first that turns each clip's frames into 1-3 sentence descriptions. The reasoning model never sees the pixels for batch jobs. Saves ~20× tokens.

### 8.4 The analysis output (the JSON the UI consumes)

Single LLM call per video produces:

```jsonc
{
  "hook":               "verbatim first line of transcript",
  "hook_first_3_sec":   "verbatim 0-3s spoken text",
  "hook_type":          "curiosity_promise | contradiction | pain_point | list_promise | social_proof | transformation_reveal | question_provocation | controversial_claim | stakes_raise",

  "hook_score":         0-100,
  "hook_subscores": {
    "pattern_interrupt":  0-25,   // first cut < 0.6s
    "spoken_hook":        0-25,
    "on_screen_text":     0-25,
    "motion_energy":      0-25
  },
  "hook_diagnostics":   ["string", ...],
  "hook_rewrite":       [{ "type": "spoken|cut|overlay|sound_effect", "advice": "string" }],

  "beat_sheet": [
    { "act": "hook|setup|conflict|reveal|cta|outro",
      "start_sec": 0.0, "end_sec": 2.4,
      "beat_type": "string",
      "transcript_excerpt": "string" }
  ],

  "structure":          ["hook","problem","solution","proof","cta"],
  "why_it_works":       "2–4 sentences explaining the psychological mechanism, not the topic.",

  "visual_techniques":  ["talking_head","direct_to_camera","minimal_cuts","broll_overlay","on_screen_text","split_screen","green_screen"],
  "visual_hook":        "one sentence describing the first frame",

  "ctas": [
    { "kind": "verbal|on_screen|both",
      "destination": "manychat|dm|comment|link_in_bio|skool|free_pdf|webinar|product_page|whatsapp|telegram|other",
      "timestamp_sec": 28.4,
      "verbatim": "comment WORD below",
      "position": "bottom|center|top" }
  ],

  "template":           "It took me {years} years to learn this {trade}.",
  "template_variables": { "years": "duration of expertise", "trade": "skill/topic" },
  "voice_signature":    { "cadence_wpm": 165, "average_sentence_length": 8, "register": "casual|neutral|formal" },

  "tags":               ["tutorial","transformation","credibility_stack"],

  "pacing": {
    "cuts_per_second":  0.42,
    "hook_window_cuts": 3,
    "silence_density":  0.12
  },

  "virality_score":     0-100,
  "virality_subscores": {
    "hook":           0-40,
    "pacing":         0-20,
    "cta_presence":   0-10,
    "text_legibility":0-10,
    "audio_consistency":0-10,
    "duration_sweetspot":0-10
  }
}
```

**Why a 100-point virality score and not just hook?** Because creators benchmark. Per the public research, ≥65% three-second retention correlates with 4–7× more impressions; a hook-only score discards the rest of the funnel. The weighted virality score is *a heuristic*, not science — but it gives the creator a single-number rubric to A/B against.

### 8.5 Cross-creator CTA tracking (the *Funnel Hacker* feature, V1.5)

The `ctas[]` array on every saved Reel/TikTok feeds a `cta_patterns` materialized view. Query: *"show me every CTA used by creators in the 'Spanish info-product' niche this month, grouped by destination type, ranked by frequency."*

This produces the answer the user explicitly asked for: *"if creators from different niches are using the same type of CTA to drive traffic through a comment and ManyChat or DMs, sending them to a Skool community, info-product, I want it all."*

### 8.6 Analysis prompts (shipped versions)

**System prompt (perception pass):**

```
You are a senior creative strategist analyzing short-form video for Oraion.

You receive: 5–8 keyframes (chronological), full transcript with timestamps, original
caption, structural analysis (scenes, silences, motion profile), and engagement stats.

Return STRICT JSON matching the schema. No prose outside JSON.

Rules:
- Quote transcript verbatim where the schema demands verbatim.
- Do NOT editorialize about "good" or "bad" content.
- "why_it_works" explains MECHANISM, not topic.
  Bad:  "This works because real estate is interesting."
  Good: "Opens with contradiction between expertise duration and compression promise,
         creating a curiosity gap that resolves only by watching."
- Templates must be reusable. Strip specific people, products, numbers — replace with
  {variables}.
- If no CTA, return ctas: []. Never invent one.
- Hook subscores must sum within ±2 of hook_score.
- For the beat_sheet, use scene_changes from structural analysis as candidate boundaries.
- Use "manychat" / "dm" / "comment" / "link_in_bio" / "skool" / "whatsapp" / "telegram"
  as canonical CTA destinations. We track these to surface cross-creator patterns.
```

**User prompt template** (Inngest fills in):

```
TRANSCRIPT:
{transcript}

STRUCTURAL ANALYSIS:
{json: scenes, silences, motion, loudness, cuts_per_second, hook_window_cuts}

CAPTION:
{caption}

ENGAGEMENT:
{json: views, likes, comments, shares}

CREATOR CONTEXT (if known):
{creator_handle}, {creator_niche}, {creator_followers}

[5–8 frames as image content blocks, with timestamps]
```

**Script generation prompt:**

```
You are writing a short-form video script for {creator_handle}.

You will be given:
- A template with {variables}
- The user's chosen topic
- The creator's voice profile (cadence, sentence length, register, sample phrases)
- The original video's hook + structure + beat sheet
- Optional: a CTA pattern they want to model (e.g., "comment WORD → ManyChat → Skool")

Write a NEW script using the template's structure, in the creator's voice, on the topic.
Three sections: HOOK / BODY / CTA.

Match cadence and word count of the original. Hard cap 200 words total.
Do not use marketing language. Write the way the creator actually talks.

If the creator's language is Spanish, write in Spanish with LATAM cadence
(not Castilian unless creator is Spanish-from-Spain).
If Portuguese, Brazilian Portuguese unless creator says otherwise.

Return strict JSON: { "hook": string, "body": string, "cta": string }.
```

### 8.7 Cost shape (per unique video, ~45s avg)

| Step | Provider | Cost |
|---|---|---|
| Audio strip → WAV | ffmpeg on Modal | $0.0002 |
| Transcription | Gemini 2.5 Flash (Files API) | $0.001 |
| Structural pass | ffmpeg | $0 (CPU-only, on Modal) |
| Frame extraction | ffmpeg | $0.0002 |
| Perception pass (Sonnet 4.6, 8 frames @ 768px + transcript + struct JSON) | Anthropic | $0.018 |
| **Per unique video** | | **~$0.020** |

**Cache discipline:** `video_analyses` keyed on `(platform, platform_id)` is *shared across all users*. The 1,000th user to save a viral TikTok pays $0 in compute. Only `ideas`, `scripts`, `categories`, `boards`, `credit_ledger` are user-private — see §11.

### 8.8 LATAM-specific hardening

- **Spanish + Portuguese ASR:** Gemini Flash handles ES/PT/EN natively. Set `responseJsonSchema` so all output schemas accept those languages without JSON breakage.
- **Bilingual transcript persistence:** store original-language transcript + optional translated transcript only when user requests script in different language.
- **Creator voice profile in source language:** generate voice signature in the language the creator posts in. Don't translate cadence — Spanish reels move at 200+ WPM, English ones at 150–170.

---

## 9. Funnel hacking module

*This is the feature the user asked for — the differentiator nobody else builds.*

### 9.1 What we ship

A "Funnel" is a graph of saves linked by a click path:

```
Funnel = {
  id: uuid,
  name: "Camila's Spanish ebook funnel",
  nodes: [
    { type: 'meta_ad',       save_id, position },
    { type: 'landing_page',  save_id, position },
    { type: 'vsl',           save_id, position },
    { type: 'checkout',      save_id, position, fingerprint: 'hotmart' },
    { type: 'pixel',         platform: 'meta', id: '12345' }
  ],
  edges: [(meta_ad → landing_page), (landing_page → vsl), (vsl → checkout)],
  signals: {
    days_active:        45,
    duplicate_creatives: 12,
    countries:          ['MX','CO','AR'],
    estimated_spend:    'high|med|low' (heuristic)
  }
}
```

### 9.2 How a funnel gets built

Two paths:

**A. Auto-walk (preferred, agency-tier).** When user saves a `meta_ad`, a worker follows the ad's CTA URL with a headless browser (Playwright on Modal), captures landing page, follows any embedded VSL link, captures the checkout page (without completing checkout), fingerprints platform, returns funnel skeleton. User confirms.

**B. Manual stitching (free).** User saves each step independently, then drags them together in `/funnels/[id]` on a 3-column board: Ad → LP → Checkout.

### 9.3 Checkout fingerprinting

Detect by DOM signature + URL pattern:
- Hotmart: `pay.hotmart.com`, `checkoutpro.hotmart.com`, button strings.
- Kiwify: `pay.kiwify.com`, `pay.kiwify.com.br`.
- Eduzz / Monetizze / Mercado Pago / PIX / Stripe / Shopify checkout / WooCommerce / ClickFunnels 2.0 / Systeme.io.

Why this matters: PulpoIA filters by checkout, but never *connects* it to the saved ad. We do. **This is "show me 10 brands running the same Hotmart funnel as Brand X."**

### 9.4 Pixel detection

Read response headers + script tags for: Meta Pixel, TikTok Pixel, GA4, Pinterest, Snapchat, Reddit, X. Persist to `pixels` table linked to landing-page save.

### 9.5 The killer query — Funnel-clone search

Materialized view: `funnels_clone_index` keyed on `(checkout_platform, builder_platform, niche, estimated_spend_tier)`.

Query: *"Show me every funnel in the 'mujeres-fitness' niche running on Hotmart with a Meta-ad video creative under 30s as the entry point."*

Returns: ranked list of funnels with thumbnails of ad → LP → checkout, days active, duplicate count.

This is the answer to the user's *"the ultimate funnel hacking system"* ask.

---

## 10. Tech stack

*Opinionated. Built for Claude-Code velocity. Refines what's already in the repo.*

| Concern | Choice | Why |
|---|---|---|
| **Framework** | Next.js 15 (App Router) | Already in repo. Server components, streaming, Vercel-native. |
| **Language** | TypeScript everywhere | Single mental model across web + ext + agent glue. |
| **Database** | Postgres on Supabase | Already in repo. RLS, Realtime, Storage, vector. |
| **ORM** | Drizzle (move off raw SQL where it's already raw) | Lighter than Prisma, better TS inference. |
| **Auth** | Clerk *or* Auth0 (decision pending — see §20) | Current code uses Auth0; brief proposes Clerk. |
| **Payments** | Stripe (direct or via Clerk Billing) | PPP via Stripe Tax + price-per-region. |
| **Job queue** | Inngest | Workflow retries, native Next.js, Vercel-friendly. **Replaces ad-hoc fetch chains.** |
| **Cache** | Upstash Redis | Serverless, edge-compatible. For CDN-URL refresh + rate-limit. |
| **Object storage** | Supabase Storage (current) → Cloudflare R2 if egress matters | Currently using `upload-media.ts` for Storage — fine for V1. |
| **Realtime** | Supabase Realtime | Already configured. Push `analysis.ready`. |
| **Whiteboard (V2)** | @xyflow/react | Industry-standard for node graphs. |
| **Video fetching** | yt-dlp on Modal + IPRoyal residential proxies | **Replaces Apify on user-blocking path.** Apify stays for nightly batch only. |
| **Headless browsing (LP/funnel)** | Playwright on Modal | For Funnel auto-walk. |
| **Transcription** | Gemini 2.5 Flash (Files API) primary, Deepgram Nova-3 fallback, Whisper local for self-host | Multilingual, cheap, structured-output native. |
| **LLM (analysis)** | Claude Sonnet 4.6 default; Opus 4.7 on Pro tier | Best multimodal reasoning. |
| **LLM (batch + describer)** | Claude Haiku 4.5 *or* Gemini 2.5 Flash | 10× cheaper. |
| **LLM (chat / script)** | Multi-model: Claude / GPT-5 / Gemini selectable | Adopting Blort's only real differentiator. |
| **Vision OCR (on-screen text)** | Same vision LLM at 1024px crop | No separate OCR vendor. |
| **Observability** | Sentry + Axiom | Trace per-job. |
| **Chrome extension** | TypeScript + Vite (WXT or Plasmo) | Already in repo (`unfunnelizer`, `adslib`, `instagram_downloader`). Unify into one. |
| **Mobile** | Expo + React Native + WatermelonDB | Aligns with `oraion-mobile/CLAUDE.md`. |
| **Agent framework** | LangGraph (current `agent/sample_agent`) → CopilotKit on web | For Studio chat node + future "research agent" Pro feature. |

**Repo layout (target after consolidation):**

```
content-creator/
├── apps/
│   ├── web/              ← current src/ moves here
│   ├── mobile/           ← from /oraion-mobile (or stays sibling, choose by deploy)
│   └── extension/        ← unified Chrome ext
├── packages/
│   ├── api-types/        ← shared zod schemas, hand-imported by all apps
│   ├── analysis/         ← Inngest functions, prompts, ffmpeg helpers
│   ├── fetcher/           ← Modal-Python yt-dlp client + fallback chain
│   └── ui/                ← shared design tokens (oraion brand)
├── supabase/             ← migrations, edge functions
└── modal/                ← Python Modal services (yt-dlp, ffmpeg, Playwright)
```

This is the eventual structure; for V1 we keep `src/` flat and move only when it hurts.

---

## 11. Data model

*Builds on the existing `db/schema.sql` and `supabase/migrations/`. New tables marked **NEW**.*

### 11.1 Core tables (existing or close)

```sql
-- Already in repo
users, creators, posts, analyses, collections, collection_posts, tracked_creators, api_keys

-- Augment existing analyses table with the v2 schema fields
ALTER TABLE analyses ADD COLUMN hook_first_3_sec TEXT;
ALTER TABLE analyses ADD COLUMN hook_type TEXT;
ALTER TABLE analyses ADD COLUMN hook_score INT;
ALTER TABLE analyses ADD COLUMN hook_subscores JSONB;
ALTER TABLE analyses ADD COLUMN beat_sheet JSONB;
ALTER TABLE analyses ADD COLUMN ctas JSONB;
ALTER TABLE analyses ADD COLUMN visual_hook TEXT;
ALTER TABLE analyses ADD COLUMN visual_techniques JSONB;
ALTER TABLE analyses ADD COLUMN template TEXT;
ALTER TABLE analyses ADD COLUMN template_variables JSONB;
ALTER TABLE analyses ADD COLUMN voice_signature JSONB;
ALTER TABLE analyses ADD COLUMN pacing JSONB;
ALTER TABLE analyses ADD COLUMN virality_score INT;
ALTER TABLE analyses ADD COLUMN virality_subscores JSONB;
```

### 11.2 New tables

```sql
-- Structural pass output (separate from perceptual to allow re-runs)
CREATE TABLE video_analyses (                                 -- NEW
  post_id UUID PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  duration_seconds NUMERIC,
  scenes JSONB,
  silence_intervals JSONB,
  black_intervals JSONB,
  freeze_intervals JSONB,
  motion JSONB,
  loudness JSONB,
  content_profile TEXT,
  cuts_per_second NUMERIC,
  hook_window_cuts INT,
  silence_density NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Frame index (for view_sample dedup, drill-down, regeneration)
CREATE TABLE video_frames (                                   -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  timestamp_sec NUMERIC NOT NULL,
  resolution INT NOT NULL,
  storage_path TEXT NOT NULL,
  UNIQUE (post_id, timestamp_sec, resolution)
);

-- Multilingual transcript with embeddings
CREATE TABLE transcripts (                                    -- aligns with brief
  post_id UUID PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  language TEXT,
  text TEXT NOT NULL,
  segments JSONB,
  provider TEXT,
  embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reusable hook templates with {variables}
CREATE TABLE templates (                                      -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_post_id UUID REFERENCES posts(id),
  template TEXT NOT NULL,
  template_embedding vector(1536),
  original_hook TEXT,
  category_tags TEXT[],
  popularity_score INT DEFAULT 0,
  language TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cross-creator CTA materialized view (refreshed nightly)
CREATE MATERIALIZED VIEW cta_patterns AS                       -- NEW
  SELECT
    (cta->>'destination')                AS destination,
    (cta->>'kind')                       AS kind,
    posts.platform                       AS platform,
    creators.niche                       AS niche,
    creators.id                          AS creator_id,
    creators.handle                      AS handle,
    DATE_TRUNC('week', posts.posted_at) AS week,
    COUNT(*)                             AS occurrences
  FROM analyses
  JOIN posts ON posts.id = analyses.post_id
  JOIN creators ON creators.id = posts.creator_id,
  jsonb_array_elements(analyses.ctas) cta
  GROUP BY 1,2,3,4,5,6,7;

-- Funnels
CREATE TABLE funnels (                                        -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT,
  nodes JSONB NOT NULL DEFAULT '[]',
  edges JSONB NOT NULL DEFAULT '[]',
  signals JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE landing_pages (                                  -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT UNIQUE,
  domain TEXT,
  builder TEXT,                  -- 'clickfunnels','systeme','elementor','wordpress','shopify','custom'
  checkout_platform TEXT,        -- 'hotmart','kiwify','eduzz','stripe','shopify','woocommerce','custom'
  pixels JSONB,                  -- [{platform, id}]
  screenshots JSONB,             -- {desktop, mobile}
  copy_hierarchy JSONB,
  fonts TEXT[],
  colors TEXT[],
  language TEXT,
  fetched_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE vsls (                                           -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  url TEXT UNIQUE,
  duration_sec INT,
  transcript TEXT,
  beat_sheet JSONB,
  ctas JSONB,
  language TEXT,
  fetched_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE pixels (                                         -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landing_page_id UUID REFERENCES landing_pages(id) ON DELETE CASCADE,
  platform TEXT,                 -- 'meta','tiktok','ga4','pinterest','snapchat'
  external_id TEXT,
  detected_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (landing_page_id, platform, external_id)
);

-- Whiteboard (V2)
CREATE TABLE boards (                                         -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  team_id UUID,
  name TEXT NOT NULL,
  nodes JSONB NOT NULL DEFAULT '[]',
  edges JSONB NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generated scripts
CREATE TABLE scripts (                                        -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source_post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
  template_id UUID REFERENCES templates(id),
  hook TEXT, body TEXT, cta TEXT,
  language TEXT,
  voice_profile_used JSONB,
  llm_model TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Credit ledger (replaces ad-hoc accounting)
CREATE TABLE credit_ledger (                                  -- NEW
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  delta INT NOT NULL,
  reason TEXT NOT NULL,
  reference_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 11.3 RLS

- **User-private (RLS-locked):** `users`, `collections`, `collection_posts`, `tracked_creators`, `api_keys`, `funnels`, `boards`, `scripts`, `credit_ledger`.
- **Platform-public (auth-required):** `creators`, `posts`, `analyses`, `video_analyses`, `transcripts`, `templates`, `landing_pages`, `vsls`, `pixels`, `cta_patterns`. **The shared cache is a moat** — pay analysis cost once, serve unlimited users.

### 11.4 Privacy / GDPR

On account deletion: drop user-private tables. Keep platform-public rows (they're cached scrapes of public content). Document in privacy policy.

---

## 12. API surface

*Builds on the existing routes. NEW = to add. ✓ = already shipped.*

### 12.1 Imports

```
POST   /api/v1/imports                     ✓ (rename current /api/scrape/tiktok)
POST   /api/v1/imports/bulk                NEW
POST   /api/v1/imports/profile             NEW (V2)
POST   /api/v1/imports/landing-page        NEW
POST   /api/v1/imports/funnel-walk         NEW (auto-walk)
GET    /api/v1/imports/:id                 NEW
```

### 12.2 Posts / ideas / creators (mostly exists)

```
GET    /api/posts                          ✓
GET    /api/posts/[id]                     ✓
GET    /api/creators                       ✓
GET    /api/creators/[id]                  ✓
POST   /api/creators/[id]/track            ✓
DELETE /api/creators/[id]/track            ✓
GET    /api/collections                    ✓
POST   /api/collections                    ✓
GET    /api/collections/[id]               ✓
PATCH  /api/collections/[id]               ✓
DELETE /api/collections/[id]               ✓
POST   /api/collections/[id]/posts         ✓
DELETE /api/collections/[id]/posts         ✓
```

### 12.3 New surfaces

```
GET    /api/v1/templates?language=&category=        NEW
POST   /api/v1/templates                            NEW

POST   /api/v1/scripts            { post_id, template_id?, custom_prompt?, model?, language? }   NEW
GET    /api/v1/scripts/:id                          NEW

GET    /api/v1/funnels                              NEW
POST   /api/v1/funnels                              NEW
GET    /api/v1/funnels/:id                          NEW
PATCH  /api/v1/funnels/:id                          NEW

GET    /api/v1/cta-patterns?niche=&platform=&week=  NEW (the killer query)
GET    /api/v1/funnel-clones?fingerprint=           NEW

GET    /api/v1/boards                               NEW (V2)
POST   /api/v1/boards                               NEW (V2)
PATCH  /api/v1/boards/:id                           NEW (V2)
POST   /api/v1/chat                                 NEW (V2, SSE)

GET    /api/v1/billing/credits                      NEW
GET    /api/v1/billing/portal                       NEW
GET    /api/v1/me                                   NEW
```

### 12.4 Extension API (already shipped, rename to `/api/v1/ext`)

```
POST   /api/v1/ext/posts
GET    /api/v1/ext/posts/[id]/analysis
GET    /api/v1/ext/creators/[platform]/[username]
GET    /api/v1/ext/collections
POST   /api/v1/ext/collections
POST   /api/v1/ext/collections/[id]/posts
```

Add: `POST /api/v1/ext/imports/funnel-walk` for "save this Meta ad and follow it."

### 12.5 Realtime channels

- `user:{user_id}:imports` → `import.queued`, `import.fetching`, `transcript.ready`, `analysis.ready`, `import.failed`.
- `user:{user_id}:credits` → balance changes.
- `user:{user_id}:funnels` → funnel-walk progress events.

---

## 13. UX / page-by-page spec

*Truncated to the new bits — what's shipped is shipped. This focuses on the surfaces that change V1 behavior.*

### 13.1 `/inbox` (new default landing)

Three columns:
- **Left:** filters — Status (To Create / Created / Skipped), Category, Date, Hook Type, Language.
- **Center:** card grid — thumbnail, hook (first 80 chars), platform icon, virality score badge, time saved.
- **Right:** detail panel — Why-It-Works summary, beat sheet preview, CTA chips, **"Create Script"** primary CTA.

Pinned Empty State: a sample analyzed Reel (the seed video) with full analysis pre-populated, so the first-login experience is *not* a blank canvas.

### 13.2 `/idea/[id]` — Post detail (extend existing)

The current page has Overview / Transcript / Analysis / Visual tabs. Augment to:

- **Overview:** video player + creator chip + virality score (large) + hook score + pacing chart (cuts/sec).
- **Hook breakdown:** verbatim first 3s, hook type chip, sub-scores radar, **rewrite suggestions** as cards.
- **Beat sheet:** vertical timeline with hover-scrub on the player.
- **CTA chips:** every CTA detected, click → "find brands using this same CTA-destination" → opens cross-creator results.
- **Templates:** templates extracted from this video, "Save to Vault" + "Use Template" actions.
- **Funnel:** if this save is part of a funnel, show the graph; otherwise "Walk this funnel" button (auto-walk).
- **Related:** posts using same template, posts by same creator, posts with same CTA destination.

### 13.3 `/funnels/[id]` (new)

Three-column horizontal canvas: Ad → LP → Checkout. Each column can hold multiple cards (multi-step funnels). Edges drawn auto. Sidebar: signals (days active, duplicate count, countries, builder, checkout). Export: PDF brief, CSV data.

### 13.4 `/vault` (new)

Templates grid. Each card: parameterized template, original hook in italics, source post link, "Use Template" → script generator. Filter by language, category, popularity.

### 13.5 `/script/[id]` (new)

Three sections: Hook / Body / CTA. Each independently regeneratable. Voice slider (formal ↔ casual). Language toggle (EN / ES / PT). "Save → mark linked idea as `created`." Export: copy / download / send to teleprompter app via deep link.

### 13.6 `/calendar` (new)

Week view, drag-and-drop ideas onto dates. Status tabs.

### 13.7 `/studio` (V2)

React Flow canvas. Node types:
- **VideoCard** (drag from inbox)
- **FunnelNode** (drag from /funnels)
- **TextNote**
- **ChatNode** — model selector + prompt input + streaming response. Edge from VideoCard → ChatNode auto-attaches the post's transcript + analysis as context.

### 13.8 Mobile post-detail

Native player. Tabs: Overview, Why-It-Works (summary), CTAs, Funnel preview. Action: "Generate Script" (round-trip to web for V1; in-app in V2).

---

## 14. Localization & accessibility

- **EN, ES default at GA. PT in Phase 6.** No half-launching languages.
- All strings via `next-intl` (web) and Expo's `i18n-js` (mobile). Same JSON keys across surfaces.
- LATAM Spanish (not Castilian) by default. Toggle in user settings.
- Currency: USD baseline + ARS, COP, MXN, BRL price points (PPP).
- Telegram + WhatsApp support channels for ES users (live agent in MX timezone).
- A11y: keyboard navigation on every screen, captions on every video player, ARIA labels on every action button, contrast AA minimum.

---

## 15. Roadmap

*Phases match the existing `recursive-hopping-pretzel` plan (Phase 1, 2, 5 done) and extend it. Working day count assumes Claude-Code-Max velocity.*

### Done (per recursive-hopping-pretzel.md)

- ✅ **Phase 1 — Data foundation.** Supabase, schema, lib (auth, normalize, supabase, upload-media), scrape/tiktok, transcript, analyze.
- ✅ **Phase 2 — Web app core.** Dashboard, creators, post detail, collections, discover, research, settings.
- ✅ **Phase 5 — Extension API.** /api/ext/* endpoints + API key management.

### Phase 3 — Hardening + multi-platform (5 days)

| Task | Notes |
|---|---|
| Move TikTok scraper from Apify → yt-dlp/Modal + IPRoyal residential proxies | Per §10. Apify stays for nightly batch only. |
| Implement Instagram support (`normalizeInstagramData()`) | Stub already exists. |
| Implement YouTube + YT Shorts | Same yt-dlp pipeline. |
| Implement Meta Ad Library save (extension button + `type: meta_ad` import) | Plumbing for Funnel module. |
| Inngest queue for analysis steps | Replace ad-hoc fetch chains with retryable workflow. |
| Fix Zod incompatibility w/ AI SDK `streamObject` | Pre-existing bug per §14 of context dump. |
| Fix missing `redirect` import in `src/app/page.tsx:14` | Pre-existing bug. |

### Phase 4 — The hardened video brain (5 days)

| Task | Notes |
|---|---|
| Two-pass pipeline (structural ffmpeg → perceptual) on Modal | §8.2, §8.3. |
| `video_analyses` + `video_frames` schemas | §11.2. |
| Auto-FPS curve + variable-FPS segments + `view_sample` | §8.3. |
| Frame-describer Haiku/Flash sub-agent for batch | §8.3. |
| New analysis JSON schema (hook score, beat sheet, CTA array, virality) | §8.4. |
| Token-measurement CLI (`pnpm measure-tokens`) | Cost guardrail. §16. |
| Replace `/api/analyze/route.ts` text-streaming with structured output | §8.6. |

### Phase 5 — Funnel hacking (4 days)

| Task | Notes |
|---|---|
| Landing-page import (Playwright on Modal) | §9. |
| Checkout fingerprinting library | §9.3. |
| Pixel detection | §9.4. |
| Funnels schema + `/funnels/[id]` UI | §11.2, §13.3. |
| `cta_patterns` materialized view + `/api/v1/cta-patterns` | §11.2, §12.3. |
| Funnel-clone search UI | §9.5. |

### Phase 6 — Templates, scripts, vault (3 days)

| Task | Notes |
|---|---|
| Template extraction pipeline + dedup via embeddings | §11.2. |
| `/vault` page | §13.4. |
| `/script/[id]` generator with streaming | §13.5. |
| Voice-profile capture (creator handle → recent transcripts → voice signature) | §8.4. |

### Phase 7 — Mobile + iOS share (5 days)

| Task | Notes |
|---|---|
| Expo + RN scaffold from `oraion-mobile/CLAUDE.md` | Already designed. |
| iOS Share Extension target | §6.3 — P0. |
| Android Share Intent | §6.3. |
| Library + Post detail + Collections screens | Match existing iOS design. |
| Supabase Realtime sync + WatermelonDB | Offline-first. |

### Phase 8 — Billing + freemium (3 days)

| Task | Notes |
|---|---|
| Stripe + credit ledger | §11.2, §16. |
| Free tier with extension as on-ramp (50 saves/mo) | §16. |
| Paid tier paywall, trial, PPP price points | §16. |
| Outcome-based 30-day refund logic ("3 winners or refund") | §16. |

### Phase 9 — V2: Whiteboard + Viral Library + Profile Extraction (5 days)

| Task | Notes |
|---|---|
| `/studio` React Flow canvas | §13.7. |
| `/library` curated viral feed (cron-scraped) | Cold-start retention. |
| `/api/v1/imports/profile` (top 20 from a creator) | §7. |
| Multi-model selector on chat node | Blort parity. |

### Phase 10 — V3: Teams + API + PT + course bundle (10 days)

| Task | Notes |
|---|---|
| Team workspaces, comments, brand boards | Marcela persona. |
| Public API (Zapier/Make/n8n) | Match Blort. |
| PT translation + BR-specific copy | LATAM expansion. |
| Course bundle SKU (mirroring Funnel Hackers IA) | §16. |

**Total to public launch (Phase 3–8):** ~25 working days.

---

## 16. Pricing & monetization

*Below all three competitors on entry, transparent on credit accounting, PPP-aware, and outcome-guaranteed.*

### 16.1 Tiers (USD baseline)

| Tier | Monthly | Annual (effective /mo) | Credits/mo | Saves/mo | Audience |
|---|---|---|---|---|---|
| **Free (Extension on-ramp)** | $0 | $0 | 100 (one-time) | 50 | Activation |
| **Creator** | $19 | $15 (-21%) | 4,000 | 500 | Tyler, Camila |
| **Pro** | $49 | $39 (-20%) | 10,000 | unlimited | Tyler power, Camila scaling |
| **Agency** | $149 | $119 (-20%) | 30,000 | unlimited + 5 seats | Marcela |

### 16.2 LATAM PPP price (auto-applied by IP, override-able)

| Region | Creator | Pro | Agency |
|---|---|---|---|
| **MX/CO/AR/BR** | ~$9 (MXN/COP/ARS/BRL) | ~$23 | ~$69 |
| **Spain** | $15 | $39 | $119 |

### 16.3 Credit costs (transparent)

| Action | Cost |
|---|---|
| Save (without auto-analyze) | 0 |
| Save with structural analysis only | 1 |
| Save with full perception analysis (Sonnet 4.6) | 4 |
| Visual deep dive (Opus 4.7) | 12 |
| Profile Extraction (top 20) | 60 |
| Landing-page analysis | 3 |
| VSL transcription + beat sheet | 6 |
| Funnel auto-walk | 10 |
| Script generation | 5 |
| Cross-creator CTA query | 0 (free, surfaces our differentiator) |

### 16.4 Promotion devices (borrowed from PulpoIA)

- **7-day trial** on Creator tier ($1 the first week).
- **30-day outcome guarantee** on Pro: *"Save 30 funnels, get 3 winning scripts, or full refund."* Highest-converting copy in the LATAM info-product space.
- **Annual VIP** lock-in: 2 free months + Skool community access + private Telegram.
- **Course bundle SKU** (Phase 10): *Funnel Hacker Academy* @ $497 lifetime, includes Pro for 12 months.

### 16.5 Unit economics

Per the §8.7 cost shape: **~$0.020 per unique video.** Cache means heaviest cost is on novel videos.

For a Creator-tier user doing 200 unique saves/month:
- Compute: $4
- Bandwidth + storage: $1
- Stripe + ops: $1.50
- **Gross margin per Creator user (at $19): ~70%.**

For a Pro user at 1000 unique saves/month: ~$25 cost, $49 revenue → ~50% gross margin, but LTV ramps via annual + agency upsells.

---

## 17. The MVP cut — what makes it "functional by EOD"

*The user said end-of-day. Here's the cut that's *honest* about today vs this week.*

### 17.1 Today (4–6 focused hours)

These are *additive* on the existing repo — they do not require ripping anything out.

1. **Promote `/dashboard/research` to `/inbox` as the default landing.** Most of it exists; just rename and reorder cards.
2. **Wire the existing `/api/analyze/route.ts` to persist the new schema** (hook, hook_first_3_sec, beat_sheet placeholder, ctas placeholder, virality_score placeholder). Add the columns via a migration. Even a partial fill is better than nothing — UI renders gracefully.
3. **Stub the cross-creator CTA query.** Even with hand-coded mock data, the UI screen "show me CTA destinations across saves" demonstrates the core value prop. Real data fills in over the week.
4. **Smoke-test the existing Chrome extension `/api/ext/posts` flow end-to-end** with a real TikTok URL. Save → see analysis populate in /inbox via Realtime.
5. **Fix the two pre-existing bugs:** Zod incompatibility on AnalysisSchema, missing `redirect` import in `src/app/page.tsx:14`.

This makes the loop "save → analyze → see in inbox → see CTA across saves" end-to-end functional — even without funnel hacking, mobile, or scripts. **That's the MVP.** Everything else is upgrade.

### 17.2 This week (the rest of Phase 3 + Phase 4 starter)

- Replace Apify TikTok with yt-dlp + Modal + IPRoyal on the user-facing path.
- Add Instagram + YouTube support.
- Stand up Inngest job queue.
- Land the two-pass video pipeline (structural pass first; perceptual second).
- Wire one creator-voice-signature flow.

### 17.3 Two weeks (Phase 5 + 6)

- Funnel hacking module (LP import + checkout fingerprint + funnels UI).
- Template extraction + Vault.
- Script generator with streaming.

### 17.4 One month (public beta launch)

- Mobile + iOS share extension.
- Stripe + credits + PPP + outcome-guarantee paywall.
- Localization (ES) at parity with EN.
- Public viral library + Profile Extraction.

---

## 18. Today's punch list (so you can act)

*Order matters. Each step finishes before the next begins.*

```
[ ] 0.5h — Read this PRD top to bottom; flag anything that smells wrong; commit it as canon.
[ ] 0.5h — Resolve the Auth0 vs Clerk decision (§20.1). Pick Clerk if you haven't shipped Auth0 to users yet.
[ ] 1.0h — Run `supabase db push` with the §11 schema migration (additive only, no destructive ops).
[ ] 1.0h — Update `src/app/api/analyze/route.ts` `onFinish` to persist the new analysis fields. Use partial-fill — do not block on full implementation.
[ ] 1.0h — Land the /inbox page as the default authenticated route. Reuse current /dashboard/research components.
[ ] 0.5h — Add a "CTA destinations" panel on the dashboard that reads from the (initially empty) cta_patterns view. Hand-seed 3 rows for demo.
[ ] 1.0h — End-to-end smoke test: open Chrome ext on a TikTok page, save, watch /inbox refresh via Realtime.
[ ] 0.5h — Commit + push. Open a PR titled "feat: PRD v1 inbox flow + analysis persistence".
```

After this loop closes you have a defensible "MVP day-1" demo: paste a TikTok URL or hit the extension button, see analysis populate in inbox, see the CTA panel surface — *the differentiator demo* — even with stub data.

---

## 19. Risks & non-negotiables

1. **CDN URL expiry.** Always check `cdn_url_expires_at` before serving. Re-fetch if stale. Users never hit broken video.
2. **Residential proxies mandatory.** Datacenter IPs get blocked by TikTok/IG within hours. IPRoyal at ~$1.75/GB.
3. **Platform extractors are moving targets.** Pin yt-dlp version. Auto-update weekly. Alert on extractor failures, not just HTTP errors.
4. **Stay logged-out for scraping.** Logged-in cookies at scale = banned accounts. Only logged-out + residential.
5. **Copyright posture.** Oraion is indexer + analyzer, **not redistributor**. Never serve video from our infra. Redirect to platform CDN. Keeps legal surface minimal.
6. **GDPR / data deletion.** On account delete: drop user-private rows. Keep platform-public cache (it's public content). Document in privacy policy.
7. **No teleprompter, no recording, no voice cloning, no AI video generation.** Out of scope, possibly forever. We are capture + analyze + remix, not produce.
8. **Hook score is a heuristic, not science.** Be transparent in UI. Show subscores. Allow user override.
9. **CTA destination canonicalization.** Drift kills the cross-creator query. Lock the destination enum at start; only add new destinations via migration.
10. **Cost guardrails.** `pnpm measure-tokens` on representative videos before tuning fps/resolution defaults. Cache discipline (`UNIQUE (platform, platform_id)` on `posts`) is non-negotiable — without it, costs blow up linearly with users instead of with novelty.
11. **PulpoIA could pivot.** They are the most strategically aligned competitor, with a pre-existing LATAM channel (Funnel Hackers IA course). Window to outbuild is open *now*; their WordPress-paced product velocity is our single best advantage. Ship the triad before they ship organic.
12. **Sandcastles' brand momentum.** They have 30K users and 4.9★ in months. We do not out-marketing-budget them. We out-flank with surfaces (extension + mobile + LATAM) they don't have and won't have for 6+ months.
13. **Apify dependency on user-blocking path is a foot-gun.** Phase 3 must complete before paid GA.
14. **Multi-language LLM hallucinations.** Spanish/Portuguese script generation drifts faster than English. Mitigation: always ground generation in a real transcript + creator voice profile. Never let the LLM fabricate cadence.
15. **Mobile share extension is iOS-first; Android share is messy.** Plan iOS at GA, Android at GA+30 days.

---

## 20. Open decisions (call before Phase 3)

1. **Auth0 vs Clerk.** Current code: Auth0. Brief proposes Clerk. Recommend Clerk: better Next.js DX, Clerk Billing for Stripe, native Chrome-ext OAuth, native iOS support. Migration cost is low because user count is low. **Decision required by you.**
2. **Apify removal vs. Apify+yt-dlp coexistence.** Recommend yt-dlp on Modal as primary, Apify deprecated to nightly batch only. Partial removal is fine (you don't need to delete code today).
3. **Mobile in this repo or remain in `/oraion-mobile`?** Recommend keeping `/oraion-mobile` separate until iOS Share is ready, then evaluate monorepo merge.
4. **CopilotKit vs custom chat.** Already in repo (`agent/sample_agent`). Keep for now; revisit at V2 Studio.
5. **Naming.** "Oraion" is the canonical product name (oraion.one + oraion-mobile + .planning history). The current repo dir is `content-creator` — rename later, ignore for now.
6. **First-language for GA.** Recommend EN + ES at GA. PT at +60 days.
7. **Self-host whisper as a fallback.** Worth shipping for free-tier audio when Gemini Files API is congested? **Defer until measured.**

---

## Appendix A — Competitive teardowns (full)

### A.1 Blort (`getblort.com`)

**Tagline:** *"Create Viral Content in Seconds."* / *"Your AI Creative Strategist."*

**JTBD:** Find competitor's best content → frame-by-frame breakdown → reframe in user voice → centralize on a shared whiteboard → translate/repurpose across 150+ languages.

**Features:** Whiteboard/canvas (PoppyAI-style), Profile Extraction (paste handle → top posts), Viral Library (cross-platform aggregator), frame-by-frame breakdown, multi-model AI chat (OpenAI/Claude/Gemini swap mid-thread), script rewriting, templates, 150-language translation, real-time collab, public API (Zapier/Make/n8n), Google Drive ingest, MP4/PDF/PNG/JPEG/CSV upload.

**Inputs:** URL paste from TikTok/IG/FB/X/YouTube/Loom, file upload, Google Drive. **No extension. No mobile. No share-sheet. No bulk CSV.**

**Outputs:** Hooks, scripts, captions, frame breakdowns, transcripts, translations. **No CTA tracking, no funnel, no LP analysis.**

**Tech:** Marketing site = Framer. App = Next.js + Turbopack on Vercel. Models: OAI + Anthropic + Gemini routed at edge. Analytics: GTM + GA4 only (light maturity).

**Pricing:** Basic $39 (4,000 cr), Pro $59 (8,000 cr). $1 first-week trial. No annual page exposed publicly.

**Strengths:** Whiteboard UX, multi-model mid-thread, 150-language output, public API, Profile Extraction.

**Weaknesses:** No extension, no mobile, organic-only, no funnel/LP, credit anxiety, no Spanish UI, no native Skool/ManyChat/Notion/Slack, generic scripts, no outlier feed, high entry price vs CILA ($12).

### A.2 Sandcastles (`sandcastles.ai`)

**Per `/oraion.one/docs/competitive-intelligence/2026-04-23-sandcastles-teardown.md`** (read in full).

**Audience:** YouTube Shorts / TikTok / IG Reels creators + agencies. 30K+ users, 4.9★.

**Pricing:** Pro $49/$39 (100 cr / 50 channels), Visionary $99/$79 (250 cr / 100 ch), Titan $499/$399 (1500 cr / 1000 ch).

**Features:** TikTok/IG/YT Shorts tracking, **outlier discovery (their differentiator)**, hook extraction, transcripts, script generation, visual layout analysis, idea shortlist.

**Lacks (verbatim from teardown):** *"Meta Ad Library — ZERO. Landing page analysis — ZERO. Funnel detection — ZERO. Checkout platform detect — ZERO. Pixel detection — ZERO. Spanish/Portuguese UI — English only. Chrome extension — Web-only. Mobile app — No mobile."*

**Strengths:** Best organic outlier dataset, brand momentum, clean YouTube/short-form UX.

**Vulnerabilities:** Organic-only (zero ads), English-only, web-only (no ext, no mobile), credit anxiety, generic scripts.

### A.3 PulpoIA (`pulpoia.com`)

**Tagline:** *"Encuentra tu próxima oferta ganadora."* — Spanish-native ad spy + funnel-hacking course bundle.

**Audience:** LATAM/Spanish info-product creators, affiliates, e-commerce, traffickers. Hotmart/Kiwify/Eduzz native. Course brand "Funnel Hackers IA" runs alongside.

**Pricing (USD only — no PPP):** Hunter $14.99 intro / $29.99 / $240yr; Scaler $34.99 intro / $69.99 / $297yr. 7-day refund Hunter, 30-day outcome-based ("if you don't find 3 winners we refund") on Scaler.

**Features:** "Ojos de Pulpo" basic Meta Ads viewing; Deep Context natural-language ad search (20/mo Hunter, unlimited Scaler); Ofertas Millonarias archive (3 niches Hunter, all Scaler); Swipe File (50 ads Hunter, unlimited Scaler); unlimited downloads (video + image); Chrome extension on FB Ads Library with **dedupe-filter (filter by # of duplicates), days-active filter, CTA filter, checkout-type filter, video-host filter, page-builder filter**; daily-scaling graph per offer; Auditoría IA (niche/angle/copy/design/strategy breakdown); script translation EN→ES.

**Inputs:** Chrome extension on Facebook Ads Library; web dashboard. **No TikTok, no YouTube, no Google Ads, no organic, no mobile, no upload, no share-sheet.**

**Tech:** Marketing site = WordPress + LiteSpeed. App = gated, likely React/Vue panel. Course delivery = Hotmart. Telegram support. Ext: 589 installs, v1.2.4.

**Strengths:** Spanish-native, ext-default, checkout fingerprinting, course-bundle GTM, outcome guarantee, Telegram support, cheapest entry of the three.

**Weaknesses:** Meta-only, no organic, no scripts/hook taxonomy, no mobile, no outbound integrations, USD-billed (no PPP) despite LATAM-only audience, English UI not offered, WordPress-paced product velocity, 589 ext installs (small), planned `pulpoagent.com` 404'd.

### A.4 Cross-cut feature matrix (condensed)

| Capability | Blort | Sandcastles | PulpoIA | Oraion |
|---|:-:|:-:|:-:|:-:|
| Save & emulate organic | ✅ | ✅ | ❌ | ✅ |
| Outlier feed (organic) | ⚠ | ✅ | ❌ | V2 |
| Meta Ad Library spy | ⚠ (URL only) | ❌ | ✅ | ✅ |
| Ad outlier / scaling signals | ❌ | ❌ | ⚠ (dupe count) | V1.5 |
| Landing page analysis | ❌ | ❌ | ❌ | ✅ |
| Funnel detection (multi-step) | ❌ | ❌ | ⚠ (filter only) | ✅ |
| Pixel detection | ❌ | ❌ | ❌ | ✅ |
| Hook extraction | ✅ | ✅ | ⚠ | ✅ |
| Beat-sheet / story-arc | ❌ | ❌ | ❌ | ✅ |
| CTA tracking across creators | ❌ | ❌ | ❌ | ✅ |
| Funnel-clone search | ❌ | ❌ | ❌ | V2 |
| Script generation | ✅ (generic) | ✅ (robotic) | ❌ | ✅ (template + voice) |
| Translation 150+ lang | ✅ | ⚠ | ⚠ (one-way) | ⚠ (V2) |
| Whiteboard / canvas | ✅ | ❌ | ❌ | V2 |
| Multi-model AI chat | ✅ | ⚠ | ⚠ | V2 |
| Knowledge graph | ❌ | ❌ | ❌ | ✅ |
| Chrome extension | ❌ | ❌ | ✅ | ✅ |
| Mobile app | ❌ | ❌ | ❌ | ✅ |
| iOS/Android share-sheet | ❌ | ❌ | ❌ | ✅ |
| Public API | ✅ | ⚠ (Titan-coming) | ❌ | V3 |
| Spanish-native UI | ❌ | ❌ | ✅ | ✅ |
| Portuguese-native UI | ❌ | ❌ | ❌ | V3 |
| PPP / regional pricing | ❌ | ❌ | ❌ | ✅ |
| Outcome-based refund | ❌ | ❌ | ✅ | ✅ |
| Course / community bundle | ❌ | ❌ | ✅ | V3 |
| Free tier (extension on-ramp) | ❌ | ❌ | ❌ | ✅ |

---

## Appendix B — Patterns to steal from `claude-video-vision` (ranked by ROI)

1. **Two-pass architecture** (cheap structural ffmpeg → expensive perceptual LLM) — biggest cost saver in the system.
2. **Intent → ffmpeg-filter table** in the analysis system prompt.
3. **`calculateAutoFps` curve** — copy verbatim, override <60s tier to 3 fps for short-form vertical.
4. **`scdet=threshold=10` + `silencedetect=n=-40dB:d=0.5` + `siti=print_summary=1`** as the structural triad.
5. **Variable-FPS segments** — high fps on hook + speech-anchored moments, low fps elsewhere.
6. **Per-video manifest with dedup** — Supabase Storage etag as content hash; `video_frames` unique on `(post_id, timestamp_sec, resolution)`.
7. **`view_sample`** — extract many, ship few. Default 3–8 frames to LLM.
8. **`frame_mode: descriptions`** — Haiku/Flash sub-agent compresses pixels to 50–100 tokens of text for batch.
9. **Gemini Files API audio path** — `gemini-2.5-flash` + `thinkingBudget: 0` + `responseJsonSchema` + finally-delete. Always extract WAV first.
10. **`shiftAudioResult` timestamp re-anchoring** when cropping.
11. **`scripts/measure-tokens.ts`** — port to `pnpm measure-tokens`. Cost guardrail before any prompt-tune.
12. **Path validation + `execFile` array args** — block shell-injection via creator-supplied URLs/timestamps.

---

## Appendix C — Reference docs that should still be read

| File | Why |
|---|---|
| `o1/mvp_brief.md` | Full 39KB strategic brief — historical canon, mostly absorbed here. |
| `o1/oraion.one/team_analysis/prd_plan_v2.md` | v2 strategic refinement on positioning + LATAM. |
| `o1/oraion.one/team_analysis/pricing_research_v2.md` | Pricing rationale and PPP modeling. |
| `o1/oraion.one/docs/competitive-intelligence/2026-04-23-sandcastles-teardown.md` | Fuller Sandcastles teardown with strategic recs. |
| `o1/oraion.one/md_files/social_media_ad_spy_research.md` | 41KB ad-spy landscape — informs the funnel hacking module. |
| `o1/oraion-mobile/CLAUDE.md` | Mobile app blueprint — visual direction + data model. |
| `content-creator/masterfiles/montai_master.md` | Adjacent business system; informs LATAM creator-economy positioning. |
| `content-creator/.claude/sessions/recursive-hopping-pretzel.md` | Phase 1/2/5 implementation log; what's already shipped. |
| `https://github.com/jordanrendric/claude-video-vision` | The reference implementation for §8. |

---

**Status:** v1.0. Authored 2026-05-01.
**Next review:** after Phase 3 lands. Update §15 actuals and §17 punch-list resolution.
**Owner:** David Mejía.
