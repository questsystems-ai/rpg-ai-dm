# FORGE & REALM — Master Build Spec
> Last updated: 2026-02-24
> Execute tasks **sequentially**. Complete and verify each task before starting the next.
> Run `npm run dev` after each task and confirm no TypeScript errors before proceeding.

---

## Product Overview

### FORGE — Sci-Fi & Fantasy
- **Audience:** D&D players, sci-fi fans, game masters, world-builders
- **Domain:** TBD (forge-something)
- **Modules:** Art Studio + Auto-DM

### REALM — Romantasy  
- **Audience:** BookTok, Goodreads romantasy readers, romance fiction fans
- **Domain:** TBD (realm-something)
- **Modules:** Art Studio + Narrative

### Shared Engine
- fal.ai — image & video generation
- Claude API — narrative / DM layer
- Supabase — sourcebook chunks, world data, user credit balances
- Local SQLite — personal library (forge-output/)
- Stripe — anonymous credits + subscriptions

---

## Pricing Model (LOCKED)

| Tier | Price | Included | Notes |
|------|-------|----------|-------|
| Free | $0 | 5 images/month | Watermarked, no animation, no video |
| Pro — single product | $5/month | 50 images + 2 videos/month | No watermark, full model access |
| Pro — bundle (both products) | $8/month | 50 images + 2 videos/month per product | Small discount to drive cross-adoption |
| Extra credits | Purchase on top | Never expire | ~3-4x fal.ai cost markup |

**Credit costs (approximate):**
- Static image: charge $0.05, cost ~$0.01
- 5-second video (WAN): charge $0.30, cost ~$0.05  
- 5-second video (Kling Pro): charge $0.75, cost ~$0.45
- Kling 3.0 (10s): charge $1.50, cost ~$1.12

**Watermark behavior:**
- Free tier: subtle bottom-right watermark baked into returned image server-side
- Watermark text: "Made with FORGE" or "Made with REALM" depending on product
- Serves as organic marketing when users share outputs

---

## Task List — Execute Sequentially

---

### TASK 1 — Romantasy Base Page ✅ DATA DONE
**Files pre-written — read before coding:**
- `app/romantasy/data.ts` — 20 archetypes (10M/10F)
- `app/romantasy/creatures.ts` — 10 creature types

**Write `app/romantasy/page.tsx` (under 250 lines):**
1. Gender filter pills: All / Male / Female / Creatures
2. Character/creature grid — cards with name, species, tagline
3. Click card → selected state (gold border)
4. Selected panel:
   - Physical description or nature/desire (creatures)
   - "Generate Portrait" → POST `/api/playground` with `promptKeywords`
   - Display image result
   - Show `openingLine` as italic flavor text
5. Loading state during generation

**Then add nav link** in `app/layout.tsx`: `💕 Realm` → `/romantasy`

**Verify:** Page loads, cards display, generate button calls API, image appears.

---

### TASK 2 — Billing Infrastructure (Stripe + Credits)

**Install:** `npm install stripe @stripe/stripe-js`

**Environment variables to add to `.env.local`:**
```
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

**Create `lib/credits.ts`:**
```typescript
// Credit balance management via Supabase
// Functions: getBalance(token), deductCredits(token, amount), addCredits(token, amount)
// token = anonymous UUID stored in user's localStorage — never tied to identity
```

**Supabase table to create:**
```sql
CREATE TABLE credit_accounts (
  token UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  balance_cents INTEGER DEFAULT 0,
  total_purchased_cents INTEGER DEFAULT 0,
  subscription_tier TEXT DEFAULT 'free', -- 'free' | 'pro' | 'bundle'
  subscription_expires_at TIMESTAMPTZ,
  monthly_images_used INTEGER DEFAULT 0,
  monthly_videos_used INTEGER DEFAULT 0,
  monthly_reset_at TIMESTAMPTZ DEFAULT date_trunc('month', now()) + interval '1 month',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Create API routes:**
- `POST /api/billing/checkout` — creates Stripe checkout session, returns URL
- `POST /api/billing/webhook` — handles Stripe events, credits account on payment
- `GET /api/billing/balance?token=` — returns balance + usage for this month
- `POST /api/billing/topup` — manual credit purchase (non-subscription)

**Stripe products to create in dashboard (do manually, not in code):**
- Pro Single: $5/month recurring
- Pro Bundle: $8/month recurring  
- Credits $10: one-time
- Credits $25: one-time (bonus: 10% extra)

**Verify:** Checkout session creates, webhook receives test event, balance updates.

---

### TASK 3 — Credit Enforcement Middleware

**Edit `app/api/playground/route.ts`:**
1. Read `x-credit-token` header from request
2. Call `getBalance(token)`
3. Check monthly free tier limits (5 images if free, 50 if pro)
4. If over limit and insufficient credits → return 402 with `{ error: "insufficient_credits", balance, required }`
5. On successful generation → call `deductCredits(token, cost)`
6. Return generation result as normal

**Edit `app/api/playground/animate/route.ts`:**
- Same middleware, video cost instead of image cost
- Free tier: block animation entirely (return 402 with `upgrade_required: true`)

**Verify:** Free account blocked after 5 images, credit deduction works, paid account generates freely up to limit.

---

### TASK 4 — Watermark Service

**Create `lib/watermark.ts`:**
```typescript
// Server-side watermarking using sharp
// npm install sharp
// watermarkImage(imageUrl: string, product: 'forge' | 'realm'): Promise<Buffer>
// Downloads image from fal CDN, adds subtle bottom-right text watermark, returns buffer
```

**Edit `app/api/playground/route.ts`:**
- If account is free tier → pipe image through watermark before returning URL
- Serve watermarked image from `/api/images/[id]` instead of fal CDN URL directly

**Watermark style:** Small, legible, not obnoxious — `Made with FORGE` or `Made with REALM` in light text, bottom right, slight shadow for visibility on both light and dark images.

**Verify:** Free tier image has watermark, pro tier image does not.

---

### TASK 5 — Anonymous Auth + Token UI

**Create `app/components/CreditBar.tsx`:**
- Reads token from localStorage on mount (`forge_credit_token` or `realm_credit_token`)
- If no token → generates UUID, stores it, creates account via `/api/billing/balance`
- Displays: current balance | monthly usage (X/5 or X/50) | tier badge
- "Top Up" button → opens Stripe checkout
- "Subscribe" button → opens subscription checkout
- Small, fixed position, unobtrusive

**Add to `app/layout.tsx`:** `<CreditBar product="forge" />` or `"realm"`

**Token logic:**
```typescript
// On first visit:
const token = crypto.randomUUID();
localStorage.setItem('forge_credit_token', token);
// All subsequent API calls include header: 'x-credit-token': token
// User saves token to restore access after clearing localStorage
```

**Add to settings/help:** 
> "Your account token: [token] — save this to restore your credits if you clear your browser data. We don't store your email or personal information."

**Verify:** Token persists across sessions, balance displays correctly, top-up flow opens Stripe.

---

### TASK 6 — Deployment Config

**Create `vercel.json`:**
```json
{
  "env": {
    "FAL_KEY": "@fal-key",
    "ANTHROPIC_API_KEY": "@anthropic-api-key", 
    "STRIPE_SECRET_KEY": "@stripe-secret-key",
    "STRIPE_WEBHOOK_SECRET": "@stripe-webhook-secret",
    "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY": "@stripe-publishable-key",
    "SUPABASE_URL": "@supabase-url",
    "SUPABASE_SERVICE_KEY": "@supabase-service-key"
  }
}
```

**Create `.env.local.example`** (safe to commit, no real values):
```
FAL_KEY=your_fal_api_key
ANTHROPIC_API_KEY=your_anthropic_api_key
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=your_service_key
```

**Verify:** `vercel deploy` succeeds, environment variables resolve, app loads on preview URL.

---

### TASK 7 — Landing Pages

**Create `app/page.tsx` (FORGE home — replaces any existing root):**
- Hero: sample generated images in a grid, autoplay subtle animation on hover
- Headline: "AI-powered fantasy art & solo RPG campaigns"
- Three feature blocks: Art Studio / Auto-DM / Bundle pricing
- CTA: "Start free — 5 images/month, no account required"
- Sample outputs showing range: portraits, scenes, weapons, monsters

**Create `app/realm/page.tsx` (REALM home — separate route or separate deploy):**
- Hero: romantasy character portraits, softer aesthetic
- Headline: "Generate your book boyfriend. Play your fantasy."  
- Feature blocks: Character Art / Interactive Narrative / Bundle
- CTA: "Start free"
- Sample outputs: archetype portraits, creature encounters

**Style notes:**
- FORGE: dark, dramatic, gold accents — existing playground aesthetic
- REALM: same dark base but warmer, rose/blush accent color alongside gold, slightly softer typography

**Verify:** Both landing pages load, CTAs link to correct modules, responsive on mobile.

---

### TASK 8 — Repo Split (do last, after everything works)

Current repo `rpg-auto-dm-v2` becomes **FORGE**.

**Create new repo `realm-app`:**
```bash
# Copy shared infrastructure
cp -r rpg-auto-dm-v2/lib/ realm-app/lib/
cp -r rpg-auto-dm-v2/app/api/ realm-app/app/api/
cp -r rpg-auto-dm-v2/app/romantasy/ realm-app/app/
cp -r rpg-auto-dm-v2/app/library/ realm-app/app/

# REALM gets its own:
# - app/page.tsx (landing)
# - app/playground/page.tsx (art studio, romantasy skin)
# - app/narrative/ (interactive story module, Phase 2)
# - Different color theme vars
# - Different watermark text
```

**What stays in FORGE only:** Auto-DM, D&D sourcebook chunking, monster manual, PHB/DMG content pipeline

**What stays in REALM only:** Romantasy archetypes, creature types, narrative engine (Phase 2), warmer visual theme

**What lives in both (keep in sync or extract to shared package):** fal.ai API routes, library system, credits/billing, watermark service

---

---

### TASK 5b — Payment Dashboard (add to CreditBar or separate `/account` page)

**Create `app/account/page.tsx`** — lightweight anonymous account page, no login required, just token.

**Sections:**

**Credit Balance**
- Current balance in dollars (e.g. "$4.32 remaining")
- Subscription tier badge (Free / Pro / Bundle)
- Subscription renewal date if applicable
- "Top Up" and "Subscribe / Manage" buttons

**This Month**
- Images generated: X / 50 (or X / 5 for free)
- Videos generated: X / 2 (or "upgrade to generate video")
- Estimated spend this month at current rate
- Simple bar showing usage vs. limit

**Purchase History** (pulled from Stripe via token metadata)
- Date | Type (credits / subscription) | Amount | Status
- Last 10 transactions
- "These are all purchases associated with your anonymous token"

**Your Token**
- Display token with copy button
- Warning: "Save this — it's the only way to recover your account if you clear browser data"
- "Export my library" button → triggers SQLite/Supabase export as zip
- "Delete my account" → wipes credit balance, confirms unspent credits will be refunded via Stripe within 5 business days

**Footer note:**
> "We don't store your name, email, or payment details. Your Stripe purchase history is associated only with this token. If you request account deletion, we process any unspent credit refund and permanently delete all records."

---

**Wellbeing Section** (bottom of account page, always visible)

Track session time client-side via localStorage — log session start/end on page load/unload.
Store as daily totals: `{ "2026-02-24": 42 }` (minutes). Never sent to server, fully local.

**Display:**
- Bar graph: last 14 days of daily usage in minutes
- Weekly total with 7-hour (420 min) threshold line marked
- Monthly total

**Threshold behavior:**

| Weekly Usage | Bar Color | Message |
|---|---|---|
| Under 4 hours | Green | "You're keeping a healthy balance." |
| 4–7 hours | Yellow | "You're spending a fair amount of time here — make sure you're getting outside too." |
| 7–10 hours | Orange | "You've hit the recommended weekly limit. Science suggests a break does wonders — go for a walk, hit the gym, call a friend." |
| Over 10 hours | Red | "You've been here a lot this week. We genuinely care about your wellbeing more than your engagement. Close the tab. Go outside. The game will be here when you get back." |

**Daily nudge** (gentle, not annoying):
- After 60 continuous minutes in a single session → soft toast notification:
  *"You've been at it for an hour. Great work — consider taking a break before the next session."*
- After 90 minutes → slightly more direct:
  *"Still here? That's okay — just a reminder that the world outside is pretty good too."*
- Never blocks the user. Never repeats more than once per session. Dismissible.

**Implementation notes:**
- All tracking is localStorage only — no server, no surveillance, user owns the data
- "Reset my usage data" button wipes the local log
- Usage data is NOT included in the account export (it's local-only by design)
- Add a one-line note: *"Your usage data never leaves your device. We track this for you, not for us."*

**Marketing note (add to landing page and about page):**
> "We built in a playtime tracker because we actually want you to have a good life. Use this as a creative tool, not an escape hatch. One hour a day is plenty."

**Verify:** Page loads from token, balance is accurate, purchase history shows test transactions, export button triggers download.

---

---

## Founder Note (use verbatim on About page)

> "This started as a passion project, wanting to be able to connect with treasured youth experiences, where the analog RPGs back in the day had way too much prep time for me as a busy adult. Could AI take the source material I owned and do all the work for me — be available on demand, extremely affordable, and allow me to reconnect with old friends and make RPGs a minor hobby for adults, not one that has to take over or become your only hobby?
>
> While building the character image generator, I remembered my love of the artwork, and realized this could be just as cool a feature as the AI RPG operator itself. From there it was fairly easy to port the engines to the romantasy space... and here we are!
>
> Hope you enjoy — feel free to leave feedback and suggestions!
>
> — Aaron"

**Design notes for About page:**
- Use this note as the hero text, full width, large Crimson Text font
- Add a small "what we believe" section below it with 3 principles:
  - *Great stories shouldn't require 4 hours of prep*
  - *Your time outside this app matters more than your time in it*
  - *The art you make here is yours — always*
- FORGE about page: dark fantasy aesthetic, show some of the best generated outputs
- REALM about page: warmer tone, same note but maybe a softer version if Aaron wants

---

## Phase 2 (Post-Validation — Do Not Build Yet)

- [ ] Novel upload → chunk → play (REALM narrative engine)
- [ ] Sourcebook upload pipeline (FORGE Auto-DM)  
- [ ] Mobile responsive polish
- [ ] Author partnership program (REALM)
- [ ] Social sharing with watermark (both)
- [ ] iOS/Android (much later)

---

## Definition of MVP

FORGE MVP is shippable when:
- [ ] Art Studio generates images and video
- [ ] Free tier enforces 5 image limit with watermark
- [ ] Pro subscription unlocks via Stripe
- [ ] Anonymous token persists credits
- [ ] Deployed on Vercel with custom domain

REALM MVP is shippable when:
- [ ] Romantasy page shows archetypes + creatures
- [ ] Portrait generation works
- [ ] Same billing/credits as FORGE
- [ ] Distinct visual identity from FORGE
- [ ] Deployed separately

**Ship FORGE first. Validate. Then ship REALM.**
