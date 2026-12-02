// lib/landing/content.js
// Static landing page copy: sentence case, plain verbs, no invented claims or stats.

export const HERO_CONTENT = {
  headline: "Your campus guide, tailored to your home country",
  subtext:
    "Get country-specific SIM and banking guides, arrival checklists, nearby food options, and senior buddy connections across India.",
  primaryCta: { label: "Create your account", href: "/register" },
  secondaryCta: { label: "See how it works", href: "#how-it-works" },
  caption: "Free for international students",
  exampleCard: {
    badge: "Example",
    name: "Moses K.",
    subtitle: "BTech · Uganda",
    tasks: [
      { label: "Get a SIM card", status: "pending" },
      { label: "Open a bank account", status: "pending" },
      { label: "Connect with a senior buddy", status: "matched" },
    ],
  },
};

export const PROBLEM_ITEMS = [
  {
    id: "language",
    title: "Language gap",
    description: "Unfamiliar campus terms and everyday local phrases.",
  },
  {
    id: "food",
    title: "Unfamiliar food",
    description: "Finding meals that match your diet and home taste.",
  },
  {
    id: "documents",
    title: "Documents",
    description: "Sorting out FRRO registration, hostel forms, and IDs.",
  },
  {
    id: "banking-sim",
    title: "Banking and SIM",
    description: "Navigating KYC rules, mobile plans, and bank accounts.",
  },
  {
    id: "isolation",
    title: "Isolation",
    description: "Meeting peers who share your background and transition.",
  },
];

export const FEATURE_ITEMS = [
  {
    id: "checklist",
    accentKey: "checklist",
    title: "Arrival checklist",
    description: "Track arrival and registration tasks with clear due dates.",
  },
  {
    id: "guides",
    accentKey: "guides",
    title: "SIM and bank guides",
    description: "Follow step-by-step instructions, provider notes, and document lists.",
  },
  {
    id: "food",
    accentKey: "food",
    title: "Food finder",
    description: "Search nearby places on a map by diet and cuisine.",
  },
  {
    id: "community",
    accentKey: "community",
    title: "Buddy matching",
    description: "Send invitations to seniors from your country or region.",
  },
  {
    id: "language",
    accentKey: "guides",
    title: "Language help",
    description: "Browse practical campus terms and local everyday phrases.",
  },
  {
    id: "chat",
    accentKey: "chat",
    title: "Guided assistant",
    description: "Ask questions answered from verified guides and your checklist.",
  },
];

// Used by PersonalizationDemo; every entry shares the exact same keys
// and avoids "%" metrics or the words "students" / "users".
export const DEMO_COUNTRIES = [
  {
    id: "uganda",
    country: "Uganda",
    regionGroup: "East Africa",
    flag: "🇺🇬",
    imageSrc: "/images/landing/arrival-uganda.jpg",
    imageAlt: "3D arrival scene with luggage, SIM card, warm meal bowl, and location pin",
    simGuideTitle: "Getting a SIM Card – Uganda Guide",
    foodSuggestion: "Browse vegetarian, halal, or East African grocery spots near campus.",
    communitySuggestion: "Connect with verified Ugandan and East African senior buddies.",
  },
  {
    id: "vietnam",
    country: "Vietnam",
    regionGroup: "Southeast Asia",
    flag: "🇻🇳",
    imageSrc: "/images/landing/arrival-vietnam.jpg",
    imageAlt: "3D arrival scene with travel pass, SIM card, noodle bowl, and frosted campus dome",
    simGuideTitle: "Getting a SIM Card – Vietnam Guide",
    foodSuggestion: "Filter nearby dining spots by diet tags, cuisine, and walking distance.",
    communitySuggestion: "Connect with verified Vietnamese and Southeast Asian senior buddies.",
  },
  {
    id: "nigeria",
    country: "Nigeria",
    regionGroup: "West Africa",
    flag: "🇳🇬",
    imageSrc: "/images/landing/arrival-nigeria.jpg",
    imageAlt: "3D arrival scene with checklist tile, SIM card, spiced food bowl, and compass",
    simGuideTitle: "Getting a SIM Card – Nigeria Guide",
    foodSuggestion: "Explore nearby halal eateries and West African food options on the map.",
    communitySuggestion: "Connect with verified Nigerian and West African senior buddies.",
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: "Create your account",
    description: "Register with your name and email address.",
  },
  {
    step: 2,
    title: "Add your details",
    description: "Select your home country, languages, diet, university, and arrival date.",
  },
  {
    step: 3,
    title: "Review your plan",
    description: "See checklists, guides, and nearby food spots tailored to your profile.",
  },
  {
    step: 4,
    title: "Message a buddy",
    description: "Send a connection invitation to a peer or senior and chat once accepted.",
  },
];

export const CTA_CONTENT = {
  heading: "Ready to set up your arrival plan?",
  subtext:
    "Create your account to view guides, checklists, nearby food places, and community matches for your country.",
  primaryLabel: "Create your account",
  primaryHref: "/register",
  secondaryLabel: "Log in",
  secondaryHref: "/login",
};
