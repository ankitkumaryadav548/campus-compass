# Campus Compass

**Campus Compass** is an international student support platform built with Next.js and MongoDB. It provides personalized, country-aware onboarding, arrival checklists, step-by-step local guides, a live OpenStreetMap food finder, community matching with 1-to-1 chat, language help, an AI assistant, and an admin console.

---

## Core Concept: Country-Aware Personalization

International students face very different documentation requirements, banking and SIM rules, dietary needs, and cultural transitions depending on where they come from. Rather than hardcoding country-specific pages, Campus Compass uses **data-driven region tags** (`region: [String]`) across guides, checklists, and events with a three-tier fallback chain:

1. **Country** (e.g., `Uganda`, `Vietnam`, `Nigeria`)
2. **Region Group** (e.g., `East Africa`, `Southeast Asia`, `West Africa`)
3. **General (`"ALL"`)** fallback content

---

## Key Features

- **Authentication & Multi-Step Onboarding:** Role-based accounts (`student`, `buddy`, `admin`) powered by NextAuth and `bcryptjs`. Students set their home country, languages, dietary preferences, university, visa type, and arrival date.
- **Personalized Dashboard:** Displays pending arrival tasks, quick links, and tailored recommendations.
- **Arrival Checklist:** Interactive documentation and setup tracker (FRRO/FRO registration, SIM card, bank account, hostel proof, orientation) with deadline offsets and progress tracking.
- **Step-by-Step Guides:** Detailed SIM, banking, FRRO, medical, academic, and campus guides featuring required documents, provider comparisons, common mistakes, and per-user step completion.
- **Food Finder:** Live search of nearby food places powered by OpenStreetMap (Overpass API, Nominatim geocoding, and Leaflet maps) with diet classification (`pure_veg`, `veg_and_nonveg`, `nonveg_only`), walking distance estimates, and student reviews.
- **Community & 1-to-1 Chat:** People matching prioritized by same country, language, or region group. Includes invitation-based connections, direct 1-to-1 messaging, campus mixer events with RSVPs, and safety tools (Block & Report).
- **Notifications:** In-app notification bell, unread counts, dropdown preview, and notification history for invitations and messages.
- **Language Help:** Common local phrases and campus glossary.
- **AI Assistant (Chatbot):** Context-aware assistant powered by the Google Gemini REST API using verified guides, checklists, and student profile preferences (without persisting private chat history or exposing PII to the model).
- **Admin Console:** Role-protected dashboard with 8 sections (Overview, Guides, Checklist, Events, Food Labels, Reports, Users, and immutable Activity Logs). Admins cannot read private 1-to-1 student chat messages.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router), React 19 (JSX) |
| **Backend** | Next.js Route Handlers (`app/api/**/route.js`) |
| **Database** | MongoDB Atlas with Mongoose 8 |
| **Styling & Motion** | Tailwind CSS, Framer Motion, `lucide-react` |
| **Authentication** | NextAuth v4 (`CredentialsProvider`, JWT sessions, `bcryptjs`) |
| **Maps & Places** | Leaflet, `react-leaflet`, OpenStreetMap (Overpass API & Nominatim) |
| **AI Chatbot** | Google Gemini REST API (server-side only via `lib/chatbot`) |

---

## Project Structure

```text
app/
  (auth)/           # Login & Register pages
  onboarding/       # Multi-step student onboarding
  dashboard/        # Personalized student home
  checklist/        # Arrival checklist tracker
  guides/           # Country-aware guides by category
  food/             # Live OpenStreetMap Food Finder
  community/        # Peer matching, invitations, events & 1-to-1 chat
  notifications/    # Notification center
  language/         # Campus glossary & common phrases
  chat/             # AI support assistant
  admin/            # Role-protected admin console
  api/              # Next.js API route handlers
components/
  ui/               # Reusable UI primitives (Button, Card, GlassCard, Modal, etc.)
  motion/           # MotionProvider, FadeIn, Stagger, CountUp, PageEnter
  layout/           # Navbar, Sidebar, AppShell, NotificationBell, ThemeProvider
  modules/          # Feature-specific UI components
lib/
  personalization.js # Country -> regionGroup -> "ALL" query & matching engine
  osm/              # Overpass, Nominatim & diet classification logic
  admin/            # Admin rules, validators & services
  motion/           # Centralized motion timings & glassmorphism tokens
models/             # Mongoose schemas (User, Guide, ChecklistItem, Place, etc.)
scripts/            # Database seeding, migrations & automated logic tests
```

---

## Getting Started

### 1. Prerequisites

- **Node.js** (v18.18+ or v20+ recommended)
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Google Gemini API Key** (for the AI Chatbot module)

### 2. Installation

```bash
git clone <your-repo-url>
cd college_Project
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials (never commit `.env.local`):

```env
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_SECRET=your_random_32_byte_secret
NEXTAUTH_URL=http://localhost:3000
LLM_API_KEY=your_gemini_api_key
# GEMINI_MODEL=gemini-3-flash-preview
OSM_USER_AGENT="CampusCompass/1.0 (contact@example.com)"
```

Generate a `NEXTAUTH_SECRET` if needed:

```bash
openssl rand -base64 32
```

### 4. Seed Sample Data

Populate sample students, peer buddies, an admin account, country-specific guides, checklist items, and events:

```bash
npm run seed
```

> **Note:** All seeded records carry `isSample: true`. Re-running `npm run seed` safely replaces only sample records without deleting real user data.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Sample Accounts (After Seeding)

All seeded sample accounts share the password **`Sample@123`**:

| Role | Country | Email |
|---|---|---|
| **Student** | Uganda | `moses.kato@sample.test` |
| **Student** | Vietnam | `linh.pham@sample.test` |
| **Student** | Nigeria | `amina.yusuf@sample.test` |
| **Peer Buddy** | Uganda | `david.ssekandi@sample.test` |
| **Admin** | — | `admin@sample.test` |

---

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build application for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint via `next lint` |
| `npm run seed` | Seed idempotent sample data into MongoDB |
| `npm run test:admin` | Run unit tests for admin validators, rules & diet overrides |
| `npm run test:personalization` | Verify country/region fallback across seeded DB data |
| `npm run test:ui` | Verify motion timing bounds and glass WCAG AA contrast |
| `npm run test:food` | Test food place filtering and diet classifier logic |
| `npm run test:chatbot` | Test chatbot prompt building and context guardrails |
| `npm run test:chatdates` | Test chat timestamp formatting utilities |
| `npm run migrate:admin` | Backfill admin statuses, indexes & missing region tags |

---

## Data & Privacy Guidelines

- **Food Finder:** Uses live data from OpenStreetMap (© OpenStreetMap contributors). Dietary labels are community-sourced or admin-verified and include an advisory for students to confirm ingredients directly with staff.
- **Chatbot:** Sends only non-identifying context (country, region group, dietary preference, university-safe verified guides) to the Gemini API—never names, emails, bios, or private messages.
- **Admin Privacy:** Admins moderate reported profiles and manage content, but have no access to private 1-to-1 student chat conversations.
