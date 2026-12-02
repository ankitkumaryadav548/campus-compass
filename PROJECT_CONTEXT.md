# Campus Compass – Master Project Context

> **IMPORTANT:** This file is the single source of truth for the entire project.
> Every prompt must read this file first and follow it strictly.

---

## 1. PROJECT OVERVIEW

**Name:** Campus Compass – International Student Support Platform

**Problem:** International students face language gaps, unfamiliar food,
documentation processes (FRRO, enrollment, student ID), banking and SIM
difficulties, and social isolation. Generic support does not address differences
between regions and individual circumstances.

**Goal:** A web app that gives PERSONALIZED, COUNTRY-AWARE help. A student from
Uganda, Vietnam or Nigeria sees different food places, buddies, guides and
chatbot answers.

**Example user story:** Moses, a BTech student from Uganda, arrives in India and
needs a SIM card, a bank account, familiar food and friends.

---

## 2. TECH STACK (strict)

| Layer | Technology |
|---|---|
| Frontend | React with JSX (NOT TypeScript), inside Next.js App Router |
| Backend | Next.js Route Handlers (`app/api/**/route.js`) |
| Database | MongoDB Atlas with Mongoose |
| Styling | Tailwind CSS only (no other CSS framework) |
| Auth | NextAuth (Auth.js) with credentials provider, bcryptjs for hashing |
| Icons | lucide-react |
| Animations | framer-motion (light use) + Tailwind transitions |
| Chatbot | Google Gemini REST API called only from server route `app/api/chat` via `lib/chatbot` (never expose keys to client) |
| Maps | Leaflet / react-leaflet (free) |
| Food & Places | OpenStreetMap via Overpass API (free, no API key) |
| Geocoding | OpenStreetMap via Nominatim (free, 1 req/sec queue, no API key) |
| Language | JavaScript (.js / .jsx), use `@/` import alias |

**Environment variables** (`.env.local`, never commit):
```
MONGODB_URI
NEXTAUTH_SECRET
NEXTAUTH_URL
LLM_API_KEY
OSM_USER_AGENT
```

---

## 3. MODULES

| # | Module | Description |
|---|---|---|
| 1 | **Auth** | Register, login, logout, protected pages, roles (student, buddy, admin) |
| 2 | **Onboarding** | Multi-step form (country, languages, diet, university, visa type, arrival date) |
| 3 | **Dashboard** | Personalized home (pending tasks, quick links, recommended content) |
| 4 | **Checklist** | Arrival documentation tracker with deadlines and progress bar |
| 5 | **Guides** | SIM and Bank step-by-step guides with required documents, provider list, tips, and per-user step progress |
| 6 | **Food Finder** | Real places from OpenStreetMap around the student's location. Filter by diet (Pure veg, Veg options, Non-veg likely), place type, radius, cuisine. Distance and walking estimates, student ratings and reviews. Free APIs: Overpass + Nominatim + Leaflet. No country tags. |
| 7 | **Community** | Student invitations, WhatsApp-style 1-to-1 chat after accepted invitation, Block and Report safety tools, campus mixer events with RSVP |
| 7.5 | **Notifications** | In-app notification bell, badge, dropdown, full history page, triggered by new chat messages and invitations |
| 8 | **Language Help** | Common phrases and campus glossary |
| 9 | **Chatbot** | Answers using the student's profile facts + verified guides, checklist, and glossary from DB. In-memory page state only (no conversation history saved in DB or browser storage) |
| 10 | **Admin Panel** | Role-protected console with 8 sections: Overview, Guides, Checklist, Events, Food labels, Reports, Users, Activity log. Strict privacy: admins never read private chat messages. Audit logging on all mutations. |

---

## 4. CORE RULE: COUNTRY-BASED PERSONALIZATION

- A student can be from **ANY country**. NEVER hardcode country-specific logic,
  pages or components. All country differences come from **DATA TAGS** in the database.
- Every content document (Guide, ChecklistItem, Event) has tags such as
  `region: [String]` (e.g. `["Uganda"]`, `["East Africa"]`, `["ALL"]`).
  *Note: The Food Finder module does not use country tags; it queries real OpenStreetMap places around the student's location with evidence-based diet classification and straight-line/walking distance.*

**Fallback chain** when fetching content for a user:
1. user's country
2. user's regionGroup
3. `"ALL"`

**Query pattern:**
```js
region: { $in: [user.country, user.regionGroup, "ALL"] }
```
Show the most specific match first. If the country has no data, the app must
still work and show regionGroup / ALL content with a friendly note.

**Connection / People matching priority (seniors and peers):**
1. Same country (default view in People tab)
2. Same language or regionGroup
3. Any available international peer/senior open to connect

Invitation-based connection flow: student sends an invitation (optional plain text note max 150 chars); chat opens only after the recipient accepts. Limits: max 3 pending sent invitations, max 10 invitations per 24 hours. Decline cooldown: 30 days. Expiry: 14 days. Safety tools (Block and Report); openToConnect controls discovery in People.

**Reusable helper:** Create ONE file `lib/personalization.js` used by every module.

---

## 5. DATABASE MODELS (Mongoose, in `/models`)

### User
```
name, email (unique), password (hashed), role (student|buddy|admin),
country, regionGroup, languages[], diet, university, visaType, arrivalDate,
isSenior (Boolean), isActive (Boolean, default true), deactivatedAt (Date), deactivatedBy (ObjectId),
openToConnect (Boolean, default true), bio, onboardingDone (Boolean),
lastSeenAt (Date, default null), createdAt
```

### Guide
```
category (sim|bank|language|frro|medical|academics|campus|essentials), title, slug, summary,
region[], applicableRegions[], visaTypes[], applicableVisaTypes[],
requiredDocs[], requiredDocuments[], providers[{name, bestFor, link}],
steps[{order, title, detail, tip}], tips[], commonMistakes[], searchTags[],
sourceUrl, lastVerified (Date), status (draft|published|archived, default published),
createdBy, updatedBy, isSample, createdAt, updatedAt
(compound index on status + category)
```

### GuideProgress
```
userId, guideId, completedSteps[Number]
(unique index on userId + guideId)
```

### ChecklistItem
```
title, description, region[], deadlineOffsetDays, order,
guideCategory (enum: "sim" | "bank" | null) – links item to its guide page
```

### UserChecklist
```
userId, itemId, status (pending|done)
```

### Place
```
osmType ("node"|"way"), osmId (Number), name, location{lat, lng},
ratingAverage (0-5), reviewCount (Number),
dietLabel ("pure_veg"|"veg_and_nonveg"|"nonveg_only"|null, default null),
dietLabelBy (ObjectId), dietLabelAt (Date),
reviews[{userId, userName, userCountry, rating, comment, isSample, createdAt}]
(unique compound index on osmType + osmId; lazy creation on first review or diet label)
```

### OsmCache
```
key (String, unique), type ("places"|"geocode"), data (Mixed), expiresAt (Date)
(unique index on key; TTL index on expiresAt for auto-expiry)
```

### BuddyMatch
```
requesterId, recipientId, pairKey, status (pending|active|declined|cancelled|expired|blocked),
blockedBy, lastMessageAt, inviteNote (max 150 chars), invitedAt, respondedAt, expiresAt, cooldownUntil
(unique index on pairKey; indexes on requesterId, recipientId, status, lastMessageAt)
```

### Report
```
reporterId, reportedId, matchId, reason (spam|harassment|inappropriate|fake_profile|other),
details (max 300), status (open|reviewed, default open),
resolution (dismissed|reviewed|account_deactivated, default null),
adminNote (max 500), reviewedBy (ObjectId), reviewedAt (Date), createdAt
(indexes on status + createdAt, reporterId + matchId)
```

### AuditLog
```
adminId (ObjectId), adminName (String), action (String),
targetType (String), targetId (String), targetName (String),
details (Mixed), createdAt (Date, immutable)
(compound indexes on action + createdAt, targetType + targetId)
```

### Message
```
matchId, senderId, recipientId, clientId (optional), text (1 to 500 chars),
readAt (Date, default null), createdAt, updatedAt
(compound indexes on matchId + createdAt, matchId + updatedAt, recipientId + readAt;
 unique sparse index on senderId + clientId)
```

### Event
```
title, description, date, region[], location, attendees[]
```

### Notification
```
recipientId, actorId, type (new_message|invitation_received|invitation_accepted),
matchId, count, preview (max 85 chars), readAt, isSample, createdAt, updatedAt
(compound index on recipientId + readAt + createdAt desc; TTL index on createdAt 60 days)
```

> **Note:** Use `mongoose.models.X || mongoose.model(...)` to avoid model recompile errors.
> Add indexes on `region` and `category` fields.
> Every content model (Guide, ChecklistItem, Place, Event) and seeded User documents
> include an **`isSample` (Boolean, default false)** field. The seed script sets it to
> `true` on all inserted rows so they can be safely deleted and reinserted without
> touching real user data.

---

## 6. FOLDER STRUCTURE

```
app/
  (auth)/
    login/
    register/
  onboarding/
  dashboard/
  checklist/
  guides/[category]/
  food/
  community/
    chat/[matchId]/
  notifications/
  language/
  chat/
  admin/
  api/
    auth/
    users/
    checklist/
    guides/
    places/
      nearby/
      [placeKey]/
        reviews/
    geocode/
    buddies/
      [matchId]/
        messages/
        read/
    invitations/
      [matchId]/
    reports/
    events/
    notifications/
    chat/
    admin/
components/
  ui/
    DrawCheckbox.jsx
    GlassCard.jsx
    Tilt3DCard.jsx
    Hero3DGlobe.jsx
  motion/
    MotionProvider.jsx
    FadeIn.jsx
    Stagger.jsx
    CountUp.jsx
    PageEnter.jsx
    GlobalCursorTrail.jsx
  layout/
    AppShell.jsx
    AppShellStage.jsx
  modules/
    auth/
      AuthShowcasePanel.jsx
    landing/
      Hero.jsx
      InteractiveParallaxBackdrop.jsx
      ProblemStrip.jsx
      FeatureGrid.jsx
      PersonalizationDemo.jsx
      HowItWorks.jsx
      FinalCta.jsx
    community/
      chat/
    notifications/
lib/
  motion/
    config.js
    glassTokens.js
    depthTokens.js
  landing/
    content.js
  ui/
    moduleAccents.js
  map/
    worldLand110m.js
  mongodb.js
  auth.js
  personalization.js
  community.js
  invitations.js
  reports.js
  messages.js
  presence.js
  notifications.js
  notificationText.js
  utils.js
  geo.js
  placeFilters.js
  places.js
  osm/
    config.js
    overpass.js
    nominatim.js
    dietClassifier.js
models/
  User.js
  Guide.js
  GuideProgress.js
  ChecklistItem.js
  UserChecklist.js
  Place.js
  OsmCache.js
  BuddyMatch.js
  Report.js
  Message.js
  Event.js
  Notification.js
scripts/
  seed.js
  migrate-invitations.js
  migrate-direct-chat.js
  migrate-places.js
  test-food-logic.js
  test-ui-tokens.js
  test-landing-content.js
public/
  images/
    landing/
```

---

## 7. UI / DESIGN SYSTEM

> Goal: modern, friendly, premium look that international students enjoy using.
> Define design tokens ONCE in `tailwind.config.js` and `globals.css` and reuse them.

### Colors
- **Primary:** indigo/violet (`indigo-600` to `violet-600` gradient)
- **Accent:** teal/emerald for success and progress; amber for warnings/deadlines
- **Background:** soft `slate-50` with subtle gradient blobs; white cards
- **Text:** `slate-900` headings, `slate-600` body
- **Dark mode:** via Tailwind `dark:` classes with a toggle

### Typography
Inter or Poppins via `next/font`; clear heading scale.

### Buttons
Gradient primary, outline secondary, ghost tertiary. All with:
- `hover:-translate-y-0.5`, stronger shadow, color shift
- `active:scale-95`, `transition-all duration-200`
- Visible focus ring
- Disabled and loading (spinner) states

### Cards
`rounded-2xl`, soft shadow, border, hover lift + shadow, optional gradient top border or icon badge.

### Inputs
`rounded-xl`, focus ring in primary color, inline validation errors.

### Navbar
Sticky, glass/blur effect, active link highlight, mobile hamburger menu.

### Layout
Sidebar on desktop dashboard, bottom or drawer navigation on mobile.

### Landing Page & Copy Rules
- Section modules live in `components/modules/landing/` (`Hero`, `ProblemStrip`, `FeatureGrid`, `PersonalizationDemo`, `HowItWorks`, `FinalCta`) with static copy in `lib/landing/content.js`.
- **Copy rules:** sentence case, plain verbs, specific; no all-caps labels; no eyebrow label above every heading; no `->` arrows on buttons; no single highlighted word inside headlines; numbered markers only for genuine sequences (`How it works`); buttons say exactly what happens (e.g. `"Create your account"`); no invented statistics, percentages, testimonials, logos, or claims.
- **Globe & 3D Backdrops:** `Hero3DGlobe` loads via `next/dynamic` (`ssr: false`) with a matching-size placeholder and dynamically imports `lib/map/worldLand110m.js`. `InteractiveParallaxBackdrop` provides transform-only cursor-reactive 3D background parallax (`prefers-reduced-motion` safe) over bespoke 3D illustrations in `public/images/landing/` across `Hero`, `PersonalizationDemo`, and `FinalCta`.

### Depth System & Module Accents
- **Depth tokens (`lib/motion/depthTokens.js`):** Primary-hue tinted elevation levels `0`–`3` (`alpha <= 0.35`, strictly increasing offset & blur) for light/dark modes, plus 1px top `edgeLight`. Exposed via `.depth-1`, `.depth-2`, `.depth-3`, `.edge-light` in `globals.css` and `tailwind.config.js`. Never animate shadows directly; `.hover-lift` fades a `::before` shadow pseudo-element opacity alongside `translateY(-2px)`.
- **Working-page hierarchy (`Card` variants `raised` | `default` | `flat`):**
  - `depth-2` + `edge-light` (`variant="raised"`): primary focus area per working page (Dashboard welcome banner, Dashboard `"Do this next"`, Guides overview cards, active Guide detail card).
  - `depth-1` + `edge-light` (`variant="default"`): supporting cards (Dashboard stat/guide/buddy/event/food/profile cards, Checklist progress/completion summary, Guide documents/providers/tips/verification cards).
  - Flat / `depth-0` (`variant="flat"`): individual list rows (`ChecklistItemCard`, `StepCard`, rows inside `"Do this next"`).
  - No tilt (`Tilt3DCard`) and no glassmorphism on working-page content cards.
- **Mount-once & animate-only-new-items rules:**
  - Working-page `Stagger` entrances play strictly on first mount per pathname and must never replay on `router.refresh()`, data re-renders, or return navigation (`DashboardMountEntrance` in `components/modules/dashboard/DashboardMountEntrance.jsx`).
  - Dynamic result/message/answer lists animate **only new items**, never replaying on filter changes, polls, history prepends, retries, or parent re-renders:
    - Food Finder: `shouldAnimateFoodResults` (`lib/motion/foodAnimation.js`, capped at `FOOD_STAGGER_LIMIT = 8`) animates only when origin or radius search changes; filter changes fade the count only.
    - Direct Chat: `getNewMessageIds` (`lib/chat/getNewMessageIds.js`) animates only newly appended messages after initial load, ignoring initial history, 3s unchanged polls, prepended `"Load older messages"`, and pending/retry replacements.
    - AI Chatbot: `getRevealDelays` (`lib/chatbot/reveal.js`, 60ms steps capped at `8` blocks, zeroed under reduced motion) reveals each block once per answer arrival.
- **PageEnter transform-clearing rule:** `PageEnter` (`components/motion/PageEnter.jsx`) clears its inline `transform` and `willChange` (`transform: "none", willChange: "auto"`) once the entrance animation completes (and immediately under reduced motion) so fixed/sticky descendant bars and portals never inherit a transformed containing block.
- **Module accents (`lib/ui/moduleAccents.js`):** Full static Tailwind strings per area (`guides` indigo, `checklist` emerald, `food` amber, `community` teal, `chat` sky), applied only to icon badges and thin top edges.

### Motion & Glass (Motion Foundation 2.0)
- **Durations:** fast 150ms, base 250ms, slow 400ms (nothing above 600ms). Centralized in `lib/motion/config.js`.
- **Easings & Springs:** standard ease-out `[0.16, 1, 0.3, 1]`, spring presets (`stiffness: 380, damping: 30`). Stagger step 70ms.
- **Glass Token Hierarchy (max 2 visible glass layers per viewport):**
  - `bar`: alpha 0.75 light / 0.72 dark, 12px blur — Navbar, AppShell mobile bar, Peer Chat (`ChatHeader` & `MessageInput`), AI Chatbot `ChatInput`.
  - `panel`: alpha 0.86 light / 0.86 dark, 16px blur — Modals (portaled to `document.body`), Toasts, NotificationBell desktop dropdown & mobile bottom sheet (both portaled to `document.body` outside the `glass-bar` header so backdrop blur renders accurately).
  - `float`: alpha 0.72 light / 0.70 dark, 10px blur — Landing hero pills and Food Finder map overlays only (`LocationPicker` compact top bar + `SelectedPlaceCard` bottom card with `pointer-events-auto` restricted to the card surface, hidden while `PlaceDetailModal` is open).
  - All text-bearing glass enforces alpha >= 0.70, blur <= 16px, and verified WCAG AA contrast >= 4.5:1 against worst-case backdrops.
  - Solid opaque fallbacks via `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)`, `forced-colors`, and dev `.simulate-no-blur`.
- **Keyframe Utilities:** shimmer (`translateX(-100%)` to `translateX(100%)`), float (4px, 4s), pop (scale 0.85 to 1.08 to 1), shake, draw-check, `.origin-pin-pulse`, `.marker-bounce-once`, `.online-dot-pulse`.
- **Hover Lift:** `.hover-lift` (`translateY(-2px)`, stronger border and shadow in 200ms) for interactive cards.
- **Reduced Motion:** Fully honors `prefers-reduced-motion` and dev `.simulate-reduced-motion`.
- Skeleton loaders, Toast notifications, Progress bars (scaleX transform with CountUp percentage).

### Icons
lucide-react on cards, buttons and nav.

### States
Every page needs loading, empty, and error states that look designed.

### Reusable Components (must build)
```
Button, Card, Input, Select, Badge, ProgressBar, Modal,
Toast, Skeleton, Navbar, Sidebar, EmptyState, StepCard
```

### Responsive (mobile-first)
Must look perfect at **360px, 768px, 1024px, 1440px**.
No horizontal scroll, touch-friendly targets (min 44px), responsive grids.

### Accessibility
Semantic HTML, alt text, aria-labels, keyboard navigation, sufficient contrast.

---

## 8. CODING RULES

- Step 0: Do not start, restart, or stop the dev server.
- Server Components for data pages; `"use client"` only for interactive parts
  (forms, map, chat, toggles).
- Every API route: `connectDB()`, check session, validate input, return proper
  status codes and JSON errors, wrap in `try/catch`.
- Always take `userId` from the **session**, NEVER from the request body.
- Role checks for admin routes (server-side).
- Never expose secrets to the client. Hash passwords with `bcryptjs`.
- Keep components small, reusable, and well named. Add short comments.
- Use `$addToSet` / `$pull` for array updates; use `.lean()` for read-only queries.
- No hardcoded country names in logic; only in seed data.
- Never pass component references (such as lucide icons) as props from a
  Server Component to a Client Component. Pass rendered elements instead,
  for example icon={<Users size={20} />}.
- Do not run "npm run build" while the dev server is running. Run it only
  when I ask for a production build.
- Only lib/osm files call Overpass or Nominatim; components never do.
- Only lib/chatbot files call the Gemini REST API; components never do. Never send the student's name, email, university, ID, bio, or community data to the model. Never store or log chat messages or model answers anywhere.
- Admin rules: Admins never read private chat contents or personal message history. Admin routes enforce requireAdmin and re-verify role/isActive on the server. Deactivated accounts are blocked at login, middleware, and API routes. Mutations are rate-limited (60/min) and written to the immutable AuditLog. Student-facing queries must always filter status: "published".
- Motion & Glass invariants: Animate only `transform` and `opacity` (and color transitions on small elements). Never animate width, height, top, left, margin, or blur amounts. Respect `prefers-reduced-motion` everywhere. Effects play on mount or real state change only. PageEnter is keyed by pathname and must not replay on query string changes. Tabular numbers on CountUp with server-rendered final value to avoid hydration mismatch. Maintain WCAG AA contrast (>= 4.5:1) across all glass elements against worst-case backdrops.

---

## 9. DATA RULES

- All seed data is **SAMPLE data** and must be clearly marked as such.
- Every Guide shows **"Last verified"** date and source, plus a note:
  > "Rules may change. Please confirm with the provider or your university's international office."
- Seed script must include at least **3 sample countries** (Uganda, Vietnam, Nigeria)
  plus `"ALL"` content, to demonstrate personalization.
- Food places come live from OpenStreetMap (free Overpass API + Nominatim, no API keys).
  Always display the OpenStreetMap attribution ("Data © OpenStreetMap contributors")
  and the student disclaimer ("Diet tags are from community-contributed OpenStreetMap data;
  please confirm with the staff before ordering"). Give students an easy link to
  "Fix or add details on OpenStreetMap".
- Chatbot answers come strictly from the app's verified data context (profile facts, guides, checklist, glossary) and must clearly state when information is sample data. Guides referenced must show their last verified date.
- Landing page globe land polygons (`lib/map/worldLand110m.js`) use simplified Natural Earth 1:110m Physical Vectors (`ne_110m_land` via `world-atlas@2`), which are in the Public Domain.
- Landing page `"Example"` cards (`Hero` and `PersonalizationDemo`) show illustrative examples only, not real user data or live statistics.

---

## 10. HOW WE WILL WORK

- Prompts are delivered **one at a time (Prompt 1 to 13)**. Do only what the current prompt asks. Do not build future modules early.
- **At the start of each prompt:** briefly list your plan, then write the code.
- **At the end of each prompt:** list the files created/changed and tell how to run and test it.
- If something is unclear, make a sensible assumption and state it.
- Reuse the design system and components from earlier prompts.

---

## 11. CODE STYLE (write like an experienced human developer, not a template)

- Use natural, specific names (handleProfileSubmit, countryOptions, isStepValid). Avoid generic names like data1, temp, result2, handleClick2, processData.
- Comment only when the reason is not obvious from the code. No comment on every line. No banner comments like "// ===== SECTION =====". No JSDoc on trivial functions. Short, plain English comments.
- No unused imports, no unused variables, no commented-out code, no leftover console.log (keep console.error only for real server errors).
- No placeholder text: no "Lorem ipsum", "foo/bar", "TODO: implement". Write real, friendly copy aimed at international students.
- No emojis in code, logs or comments (UI copy may use them sparingly).
- Keep it simple: do not create helpers, wrappers or config for something used only once. Prefer plain, readable logic over clever one-liners.
- Keep functions short and files focused. Split a file when it gets long (roughly 250+ lines), not earlier.
- Error messages must be realistic and specific ("Please enter a valid arrival date"), not generic ("An error occurred").
- Formatting must be consistent across the whole project.

---

*Last updated: 2026-11-22*

