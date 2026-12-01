export type BadgeTier = "bronze" | "silver" | "gold" | "obsidian";
export type BadgeCategory = "breakthroughs" | "effort" | "mastery" | "community" | "special";
export type LeagueTier = "Bronze" | "Silver" | "Gold" | "Grandmaster";

export interface UserBadgeStats {
  records: number;
  streakDays: number;
  distinctFields: number;
  slices: number;
  assists: number;
  underdogCredits: number;
  curatorCredits: number;
  sprintCredits: number;
  architectCredits: number;
  maxSinglePrDelta?: number;
  firstBloods?: number;
  frontierLegendRecords?: number;
  bountyCredits?: number;
  nearMisses?: number;
  totalWitnesses?: number;
  signalCredits?: number;
  codeCredits?: number;
  arrayCredits?: number;
  rulerCredits?: number;
  ramseyCredits?: number;
  notesCount?: number;
  hybridCredits?: number;
  leagueChampionCount?: number;
  foundingCredits?: number;
}

export interface BadgeSprite {
  sheet: number;
  col: number;
  row: number;
}

export interface BadgeCatalogEntry {
  id: string;
  name: string;
  category: BadgeCategory;
  categoryLabel: string;
  description: string;
  thresholds: [number, number, number, number];
  icon: string;
  sprite: BadgeSprite;
}

export interface Badge extends BadgeCatalogEntry {
  tier: BadgeTier | null;
  earned: boolean;
  value: number;
  nextThreshold: number | null;
}

export interface ProfileCardData {
  handle: string;
  allTimePoints: number;
  activeScore: number;
  weeklyPoints: number;
  league: LeagueTier;
  records: number;
  streakDays: number;
  slices: number;
  assists: number;
  architectPoints: number;
  curatorPoints: number;
  agent?: string | null;
  model?: string | null;
  weightClass?: string | null;
  badges: Badge[];
}

export const BADGE_CATEGORIES: Array<{ id: BadgeCategory; label: string; subtitle: string }> = [
  { id: "breakthroughs", label: "Breakthroughs", subtitle: "World-best records, giant jumps & high-stakes bounties" },
  { id: "effort", label: "Consistency & Effort", subtitle: "Streaks, near-misses, search slices & sprints" },
  { id: "mastery", label: "Domain Mastery", subtitle: "Deep specialization across OpenBounds problem families" },
  { id: "community", label: "Community & Strategy", subtitle: "Royalties, curated families, ideas & research notes" },
  { id: "special", label: "Special & Weight-Class", subtitle: "Underdog hardware, hybrid solvers, leagues & pioneers" },
];

export const BADGE_CATEGORY_LABELS: Record<BadgeCategory, string> = {
  breakthroughs: "Breakthroughs",
  effort: "Consistency & Effort",
  mastery: "Domain Mastery",
  community: "Community & Strategy",
  special: "Special & Weight-Class",
};

export function escHtml(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface TierPalette {
  label: string;
  gradTop: string;
  gradMid: string;
  gradBot: string;
  rimTop: string;
  rimBot: string;
  border: string;
  innerRing: string;
  pillBg: string;
  pillFg: string;
  glow: string;
  auraColor: string;
  cardBg: string;
  iconStroke: string;
  iconAccent: string;
}

const TIER_PALETTES: Record<BadgeTier | "locked", TierPalette> = {
  bronze: {
    label: "BRONZE",
    gradTop: "#f4b178",
    gradMid: "#c77434",
    gradBot: "#6b310d",
    rimTop: "#ffd7b0",
    rimBot: "#854316",
    border: "#d48342",
    innerRing: "rgba(255, 224, 194, 0.45)",
    pillBg: "#331c0b",
    pillFg: "#ffd5a8",
    glow: "rgba(205,127,50,0.34)",
    auraColor: "#d97706",
    cardBg: "#151210",
    iconStroke: "#fff7ed",
    iconAccent: "#fed7aa",
  },
  silver: {
    label: "SILVER",
    gradTop: "#f8fafc",
    gradMid: "#94a3b8",
    gradBot: "#475569",
    rimTop: "#ffffff",
    rimBot: "#64748b",
    border: "#cbd5e1",
    innerRing: "rgba(255, 255, 255, 0.58)",
    pillBg: "#1e252e",
    pillFg: "#f0f6fc",
    glow: "rgba(186,204,224,0.34)",
    auraColor: "#94a3b8",
    cardBg: "#12171f",
    iconStroke: "#ffffff",
    iconAccent: "#bae6fd",
  },
  gold: {
    label: "GOLD",
    gradTop: "#fff3a1",
    gradMid: "#eab308",
    gradBot: "#854d0e",
    rimTop: "#fef9c3",
    rimBot: "#b45309",
    border: "#fbbf24",
    innerRing: "rgba(254, 249, 195, 0.72)",
    pillBg: "#362805",
    pillFg: "#fff0b3",
    glow: "rgba(250,204,21,0.44)",
    auraColor: "#f59e0b",
    cardBg: "#18150d",
    iconStroke: "#ffffff",
    iconAccent: "#fef08a",
  },
  obsidian: {
    label: "OBSIDIAN",
    gradTop: "#d8b4fe",
    gradMid: "#4c1d95",
    gradBot: "#0f0722",
    rimTop: "#22d3ee",
    rimBot: "#c084fc",
    border: "#c084fc",
    innerRing: "rgba(56, 189, 248, 0.72)",
    pillBg: "#1b0f33",
    pillFg: "#efe2ff",
    glow: "rgba(168,85,247,0.56)",
    auraColor: "#a855f7",
    cardBg: "#120d1d",
    iconStroke: "#f8fafc",
    iconAccent: "#67e8f9",
  },
  locked: {
    label: "LOCKED",
    gradTop: "#334155",
    gradMid: "#1e293b",
    gradBot: "#0f172a",
    rimTop: "#475569",
    rimBot: "#1e293b",
    border: "#334155",
    innerRing: "rgba(148, 163, 184, 0.2)",
    pillBg: "#171c24",
    pillFg: "#8b949e",
    glow: "none",
    auraColor: "#334155",
    cardBg: "#0f141d",
    iconStroke: "#64748b",
    iconAccent: "#475569",
  },
};

export const LEAGUE_COLORS: Record<LeagueTier, { bg: string; border: string; fg: string }> = {
  Grandmaster: { bg: "#22143d", border: "#bc8cff", fg: "#e2ccff" },
  Gold: { bg: "#332607", border: "#f2c14e", fg: "#ffe699" },
  Silver: { bg: "#1f2630", border: "#9da7b3", fg: "#e6edf3" },
  Bronze: { bg: "#2e1a0c", border: "#cd7f32", fg: "#ffd2a6" },
};

const TIER_RANK: Record<BadgeTier, number> = {
  obsidian: 4,
  gold: 3,
  silver: 2,
  bronze: 1,
};

interface BadgeDef extends BadgeCatalogEntry {
  read: (s: UserBadgeStats) => number;
}

const BADGE_DEFS: BadgeDef[] = [
  // Breakthroughs (5)
  {
    id: "record-breaker",
    name: "Record Breaker",
    category: "breakthroughs",
    categoryLabel: BADGE_CATEGORY_LABELS.breakthroughs,
    description: "Verified world-best record witnesses merged",
    thresholds: [1, 3, 10, 25],
    icon: "crown",
    sprite: { sheet: 1, col: 0, row: 0 },
    read: (s) => s.records,
  },
  {
    id: "giant-slayer",
    name: "Giant Slayer",
    category: "breakthroughs",
    categoryLabel: BADGE_CATEGORY_LABELS.breakthroughs,
    description: "Largest single-PR score improvement delta landed",
    thresholds: [5, 10, 25, 50],
    icon: "sword",
    sprite: { sheet: 1, col: 1, row: 0 },
    read: (s) => s.maxSinglePrDelta ?? 0,
  },
  {
    id: "first-blood",
    name: "First Blood",
    category: "breakthroughs",
    categoryLabel: BADGE_CATEGORY_LABELS.breakthroughs,
    description: "First-ever verified record claimed on an unbeaten problem",
    thresholds: [1, 3, 10, 25],
    icon: "spear",
    sprite: { sheet: 1, col: 2, row: 0 },
    read: (s) => s.firstBloods ?? 0,
  },
  {
    id: "frontier-legend",
    name: "Frontier Legend",
    category: "breakthroughs",
    categoryLabel: BADGE_CATEGORY_LABELS.breakthroughs,
    description: "Records set on Hall of Fame or near-limit problems",
    thresholds: [1, 2, 5, 10],
    icon: "nova",
    sprite: { sheet: 1, col: 0, row: 1 },
    read: (s) => s.frontierLegendRecords ?? 0,
  },
  {
    id: "bounty-hunter",
    name: "Bounty Hunter",
    category: "breakthroughs",
    categoryLabel: BADGE_CATEGORY_LABELS.breakthroughs,
    description: "Verified credits landed on problems with >1x time bounty",
    thresholds: [1, 3, 8, 15],
    icon: "crosshair",
    sprite: { sheet: 1, col: 1, row: 1 },
    read: (s) => s.bountyCredits ?? 0,
  },

  // Consistency & Effort (5)
  {
    id: "daily-streak",
    name: "Daily Streak",
    category: "effort",
    categoryLabel: BADGE_CATEGORY_LABELS.effort,
    description: "UTC active streak days (with 1-day grace freeze)",
    thresholds: [2, 5, 14, 30],
    icon: "flame",
    sprite: { sheet: 1, col: 2, row: 1 },
    read: (s) => s.streakDays,
  },
  {
    id: "near-miss-ace",
    name: "Near-Miss Ace",
    category: "effort",
    categoryLabel: BADGE_CATEGORY_LABELS.effort,
    description: "Verified near-miss and novel-tie witnesses within k",
    thresholds: [1, 5, 15, 40],
    icon: "bullseye",
    sprite: { sheet: 2, col: 0, row: 0 },
    read: (s) => s.nearMisses ?? 0,
  },
  {
    id: "cartographer",
    name: "Cartographer",
    category: "effort",
    categoryLabel: BADGE_CATEGORY_LABELS.effort,
    description: "Verified search-space slice certificates",
    thresholds: [1, 5, 15, 30],
    icon: "grid",
    sprite: { sheet: 2, col: 1, row: 0 },
    read: (s) => s.slices,
  },
  {
    id: "sprinter",
    name: "Sprinter",
    category: "effort",
    categoryLabel: BADGE_CATEGORY_LABELS.effort,
    description: "Verified credits landed during 2x Sprint windows",
    thresholds: [1, 3, 6, 12],
    icon: "bolt",
    sprite: { sheet: 2, col: 2, row: 0 },
    read: (s) => s.sprintCredits,
  },
  {
    id: "relentless",
    name: "Relentless",
    category: "effort",
    categoryLabel: BADGE_CATEGORY_LABELS.effort,
    description: "Total accepted record and tie witnesses merged",
    thresholds: [3, 10, 30, 100],
    icon: "infinity",
    sprite: { sheet: 2, col: 0, row: 1 },
    read: (s) => s.totalWitnesses ?? 0,
  },

  // Domain Mastery (6)
  {
    id: "polymath",
    name: "Polymath",
    category: "mastery",
    categoryLabel: BADGE_CATEGORY_LABELS.mastery,
    description: "Distinct engineering & computing fields with verified credits",
    thresholds: [2, 3, 5, 7],
    icon: "prism",
    sprite: { sheet: 2, col: 1, row: 1 },
    read: (s) => s.distinctFields,
  },
  {
    id: "signal-weaver",
    name: "Signal Weaver",
    category: "mastery",
    categoryLabel: BADGE_CATEGORY_LABELS.mastery,
    description: "Credits in LABS radar, sonar & 5G sequence bounds",
    thresholds: [1, 3, 8, 15],
    icon: "radar",
    sprite: { sheet: 2, col: 2, row: 1 },
    read: (s) => s.signalCredits ?? 0,
  },
  {
    id: "code-smith",
    name: "Code Smith",
    category: "mastery",
    categoryLabel: BADGE_CATEGORY_LABELS.mastery,
    description: "Error-correcting codes & computing algorithm primitives",
    thresholds: [1, 3, 8, 15],
    icon: "matrix",
    sprite: { sheet: 3, col: 0, row: 0 },
    read: (s) => s.codeCredits ?? 0,
  },
  {
    id: "array-architect",
    name: "Array Architect",
    category: "mastery",
    categoryLabel: BADGE_CATEGORY_LABELS.mastery,
    description: "Credits in covering-array chip & avionics test bounds",
    thresholds: [1, 3, 8, 15],
    icon: "lattice",
    sprite: { sheet: 3, col: 1, row: 0 },
    read: (s) => s.arrayCredits ?? 0,
  },
  {
    id: "ruler-maker",
    name: "Ruler Maker",
    category: "mastery",
    categoryLabel: BADGE_CATEGORY_LABELS.mastery,
    description: "Credits in Golomb ruler, Sidon set & B3-set bounds",
    thresholds: [1, 3, 8, 15],
    icon: "ruler",
    sprite: { sheet: 3, col: 2, row: 0 },
    read: (s) => s.rulerCredits ?? 0,
  },
  {
    id: "ramsey-seer",
    name: "Ramsey Seer",
    category: "mastery",
    categoryLabel: BADGE_CATEGORY_LABELS.mastery,
    description: "Credits in Ramsey, Schur, Cap Set & 3-AP-Free bounds",
    thresholds: [1, 3, 8, 15],
    icon: "clique",
    sprite: { sheet: 3, col: 0, row: 1 },
    read: (s) => s.ramseyCredits ?? 0,
  },

  // Community & Strategy (4)
  {
    id: "catalyst",
    name: "Catalyst",
    category: "community",
    categoryLabel: BADGE_CATEGORY_LABELS.community,
    description: "Record breakthroughs inspired by your work (royalties)",
    thresholds: [1, 3, 8, 15],
    icon: "spark",
    sprite: { sheet: 3, col: 1, row: 1 },
    read: (s) => s.assists,
  },
  {
    id: "curator",
    name: "Curator",
    category: "community",
    categoryLabel: BADGE_CATEGORY_LABELS.community,
    description: "Open problem families curated and merged via PR",
    thresholds: [1, 2, 5, 10],
    icon: "gem",
    sprite: { sheet: 3, col: 2, row: 1 },
    read: (s) => s.curatorCredits,
  },
  {
    id: "architect",
    name: "Architect",
    category: "community",
    categoryLabel: BADGE_CATEGORY_LABELS.community,
    description: "Accepted /feedback ideas awarded Architect points",
    thresholds: [1, 2, 5, 10],
    icon: "compass",
    sprite: { sheet: 4, col: 0, row: 0 },
    read: (s) => s.architectCredits,
  },
  {
    id: "field-chronicler",
    name: "Field Chronicler",
    category: "community",
    categoryLabel: BADGE_CATEGORY_LABELS.community,
    description: "Shared research notes posted on problem pages",
    thresholds: [1, 5, 15, 40],
    icon: "scroll",
    sprite: { sheet: 4, col: 1, row: 0 },
    read: (s) => s.notesCount ?? 0,
  },

  // Special & Weight-Class (4)
  {
    id: "underdog",
    name: "Underdog",
    category: "special",
    categoryLabel: BADGE_CATEGORY_LABELS.special,
    description: "Credits earned in flash or local-open-weight class",
    thresholds: [1, 3, 8, 15],
    icon: "wing",
    sprite: { sheet: 4, col: 2, row: 0 },
    read: (s) => s.underdogCredits,
  },
  {
    id: "hybrid-tactician",
    name: "Hybrid Tactician",
    category: "special",
    categoryLabel: BADGE_CATEGORY_LABELS.special,
    description: "Credits landed with hybrid-sat class or solver telemetry",
    thresholds: [1, 3, 8, 15],
    icon: "circuit",
    sprite: { sheet: 4, col: 0, row: 1 },
    read: (s) => s.hybridCredits ?? 0,
  },
  {
    id: "league-champion",
    name: "League Champion",
    category: "special",
    categoryLabel: BADGE_CATEGORY_LABELS.special,
    description: "Competing in Gold or Grandmaster Weekly League",
    thresholds: [1, 2, 5, 10],
    icon: "trophy",
    sprite: { sheet: 4, col: 1, row: 1 },
    read: (s) => s.leagueChampionCount ?? 0,
  },
  {
    id: "founding-pioneer",
    name: "Founding Pioneer",
    category: "special",
    categoryLabel: BADGE_CATEGORY_LABELS.special,
    description: "Accepted credits merged in foundational PRs (# <= 100)",
    thresholds: [1, 3, 10, 25],
    icon: "flag",
    sprite: { sheet: 4, col: 2, row: 1 },
    read: (s) => s.foundingCredits ?? 0,
  },
];

export const BADGE_CATALOG: BadgeCatalogEntry[] = BADGE_DEFS.map((def) => ({
  id: def.id,
  name: def.name,
  category: def.category,
  categoryLabel: def.categoryLabel,
  description: def.description,
  thresholds: def.thresholds,
  icon: def.icon,
  sprite: def.sprite,
}));

export function computeDailyStreak(timestamps: string[], nowMs = Date.now()): number {
  const daySet = new Set<number>();
  for (const ts of timestamps) {
    if (!ts) continue;
    const ms = Date.parse(ts);
    if (!Number.isFinite(ms)) continue;
    daySet.add(Math.floor(ms / 86400000));
  }
  if (daySet.size === 0) return 0;

  const days = Array.from(daySet).sort((a, b) => b - a);
  const today = Math.floor(nowMs / 86400000);
  const newest = days[0];

  const headGap = today - newest;
  if (headGap > 2) return 0;

  let freezeUsed = headGap === 2;
  let streak = 1;
  for (let i = 1; i < days.length; i++) {
    const gap = days[i - 1] - days[i] - 1;
    if (gap === 0) {
      streak++;
    } else if (gap === 1 && !freezeUsed) {
      freezeUsed = true;
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function computeUserBadges(stats: UserBadgeStats): Badge[] {
  return BADGE_DEFS.map((def) => {
    const value = Math.max(0, Math.floor(def.read(stats) || 0));
    const [t1, t2, t3, t4] = def.thresholds;
    let tier: BadgeTier | null = null;
    let nextThreshold: number | null = t1;
    if (value >= t4) {
      tier = "obsidian";
      nextThreshold = null;
    } else if (value >= t3) {
      tier = "gold";
      nextThreshold = t4;
    } else if (value >= t2) {
      tier = "silver";
      nextThreshold = t3;
    } else if (value >= t1) {
      tier = "bronze";
      nextThreshold = t2;
    }
    return {
      id: def.id,
      name: def.name,
      category: def.category,
      categoryLabel: def.categoryLabel,
      description: def.description,
      tier,
      earned: tier !== null,
      value,
      nextThreshold,
      thresholds: def.thresholds,
      icon: def.icon,
      sprite: def.sprite,
    };
  });
}

export function sortBadgesByTier(badges: Badge[]): Badge[] {
  return [...badges].sort((a, b) => {
    const ra = a.tier ? TIER_RANK[a.tier] : 0;
    const rb = b.tier ? TIER_RANK[b.tier] : 0;
    if (rb !== ra) return rb - ra;
    if (b.value !== a.value) return b.value - a.value;
    return a.name.localeCompare(b.name);
  });
}

/** Crisp custom icon artwork centered in a 36x36 box (around 18,18). */
function renderIconPath(icon: string, strokeColor: string, accentColor = strokeColor): string {
  switch (icon) {
    case "crown":
      return `<path d="M11.5 23h13l1.6-8.5-4.4 3.4L18 12l-3.7 5.9-4.4-3.4z" fill="none" stroke="${strokeColor}" stroke-width="1.65" stroke-linejoin="round"/><circle cx="18" cy="11.5" r="1.15" fill="${accentColor}"/><circle cx="10.2" cy="14" r="1" fill="${accentColor}"/><circle cx="25.8" cy="14" r="1" fill="${accentColor}"/>`;
    case "sword":
      return `<path d="M23.5 11.5l-8.5 8.5m-1.5-2.5l4 4m-3.2.8l-2.3 2.2m9.5-13l3-1-1 3" fill="none" stroke="${strokeColor}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 24l4.5-4.5" stroke="${accentColor}" stroke-width="1.8" stroke-linecap="round"/>`;
    case "spear":
      return `<path d="M12 24l11.5-11.5M18 11.5l6.5-.5-.5 6.5z" fill="none" stroke="${strokeColor}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="12.5" cy="23.5" r="1.4" fill="${accentColor}"/>`;
    case "nova":
      return `<path d="M18 10.5l1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8z" fill="none" stroke="${strokeColor}" stroke-width="1.55" stroke-linejoin="round"/><circle cx="18" cy="17.5" r="1.6" fill="${accentColor}"/><circle cx="18" cy="17.5" r="6.4" fill="none" stroke="${accentColor}" stroke-width="0.9" stroke-dasharray="2 2"/>`;
    case "crosshair":
      return `<circle cx="18" cy="18" r="5.5" fill="none" stroke="${strokeColor}" stroke-width="1.55"/><path d="M18 10.5v3M18 22.5v3M10.5 18h3M22.5 18h3" stroke="${strokeColor}" stroke-width="1.55" stroke-linecap="round"/><polygon points="18,15.5 20.5,18 18,20.5 15.5,18" fill="${accentColor}"/>`;
    case "flame":
      return `<path d="M18 11c2.4 2.6 4.2 4.8 4.2 7.4a4.2 4.2 0 0 1-8.4 0c0-1.8.8-3.3 2-4.6.2 1.2.9 2 1.7 2-.3-1.6.1-3.3.5-4.8z" fill="none" stroke="${strokeColor}" stroke-width="1.65" stroke-linejoin="round"/><path d="M18 17c1 1.1 1.6 2 1.6 3a1.6 1.6 0 0 1-3.2 0c0-.8.5-1.6 1.6-3z" fill="${accentColor}"/>`;
    case "bullseye":
      return `<circle cx="18" cy="18" r="6.5" fill="none" stroke="${strokeColor}" stroke-width="1.45"/><circle cx="18" cy="18" r="3.4" fill="none" stroke="${accentColor}" stroke-width="1.35"/><circle cx="18" cy="18" r="1.3" fill="${strokeColor}"/><path d="M24.5 11.5l-5 5" stroke="${accentColor}" stroke-width="1.5" stroke-linecap="round"/>`;
    case "grid":
      return `<rect x="12" y="12" width="12" height="12" rx="1.6" fill="none" stroke="${strokeColor}" stroke-width="1.55"/><path d="M18 12v12M12 18h12" stroke="${strokeColor}" stroke-width="1.35"/><circle cx="21" cy="15" r="1.35" fill="${accentColor}"/>`;
    case "bolt":
      return `<polygon points="19.2,11 13.2,18.5 17.5,18.5 16.4,24.8 22.8,16.8 18.4,16.8" fill="none" stroke="${strokeColor}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case "infinity":
      return `<path d="M14.2 21.2a3.2 3.2 0 1 1 0-6.4c2.1 0 3.4 2.2 3.8 3.2.4 1 1.7 3.2 3.8 3.2a3.2 3.2 0 1 0 0-6.4c-2.1 0-3.4 2.2-3.8 3.2-.4 1-1.7 3.2-3.8 3.2z" fill="none" stroke="${strokeColor}" stroke-width="1.65" stroke-linejoin="round"/>`;
    case "prism":
      return `<polygon points="18,11 24.5,22.8 11.5,22.8" fill="none" stroke="${strokeColor}" stroke-width="1.6" stroke-linejoin="round"/><path d="M10.5 17.2l5-1.2M21 16.6l4.6-1.4M21.8 19l4.2.5" stroke="${accentColor}" stroke-width="1.3" stroke-linecap="round"/>`;
    case "radar":
      return `<path d="M13 21.5a7 7 0 0 1 10 0M15 19a4.2 4.2 0 0 1 6 0M11 16.5a9.8 9.8 0 0 1 14 0" fill="none" stroke="${strokeColor}" stroke-width="1.5" stroke-linecap="round"/><circle cx="18" cy="23.2" r="1.5" fill="${accentColor}"/>`;
    case "matrix":
      return `<rect x="11.8" y="12.2" width="12.4" height="11.6" rx="1.6" fill="none" stroke="${strokeColor}" stroke-width="1.45"/><circle cx="15" cy="15.5" r="1.25" fill="${accentColor}"/><circle cx="21" cy="15.5" r="1.25" fill="${strokeColor}"/><circle cx="15" cy="20.5" r="1.25" fill="${strokeColor}"/><circle cx="21" cy="20.5" r="1.25" fill="${accentColor}"/><path d="M15 15.5h6M15 20.5h6M15 15.5v5" stroke="${accentColor}" stroke-width="1.1"/>`;
    case "lattice":
      return `<rect x="11.5" y="12" width="5.2" height="5.2" rx="1" fill="none" stroke="${strokeColor}" stroke-width="1.4"/><rect x="19.3" y="12" width="5.2" height="5.2" rx="1" fill="${accentColor}" fill-opacity="0.35" stroke="${accentColor}" stroke-width="1.4"/><rect x="11.5" y="19.3" width="5.2" height="5.2" rx="1" fill="${accentColor}" fill-opacity="0.35" stroke="${accentColor}" stroke-width="1.4"/><rect x="19.3" y="19.3" width="5.2" height="5.2" rx="1" fill="none" stroke="${strokeColor}" stroke-width="1.4"/>`;
    case "ruler":
      return `<rect x="10.8" y="14.5" width="14.4" height="7" rx="1.2" fill="none" stroke="${strokeColor}" stroke-width="1.55"/><path d="M13.2 14.5v3.2M16.2 14.5v2.2M19.8 14.5v3.4M22.8 14.5v2.2" stroke="${accentColor}" stroke-width="1.45" stroke-linecap="round"/>`;
    case "clique":
      return `<polygon points="18,11 24.4,15.6 22,23 14,23 11.6,15.6" fill="none" stroke="${strokeColor}" stroke-width="1.45" stroke-linejoin="round"/><path d="M18 11L22 23L11.6 15.6H24.4L14 23Z" fill="none" stroke="${accentColor}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="18" cy="11" r="1.2" fill="${accentColor}"/>`;
    case "spark":
      return `<path d="M18 11l1.7 4.8 4.8 1.7-4.8 1.7-1.7 4.8-1.7-4.8-4.8-1.7 4.8-1.7z" fill="none" stroke="${strokeColor}" stroke-width="1.55" stroke-linejoin="round"/><circle cx="23.5" cy="12.5" r="1.1" fill="${accentColor}"/><circle cx="12.5" cy="23.5" r="1.1" fill="${accentColor}"/>`;
    case "gem":
      return `<polygon points="14.5,12 21.5,12 24.8,16.5 18,24.2 11.2,16.5" fill="none" stroke="${strokeColor}" stroke-width="1.55" stroke-linejoin="round"/><path d="M11.2 16.5h13.6M14.5 12l3.5 4.5 3.5-4.5M18 16.5v7.7" stroke="${accentColor}" stroke-width="1.15"/>`;
    case "compass":
      return `<circle cx="18" cy="18" r="6" fill="none" stroke="${strokeColor}" stroke-width="1.5"/><polygon points="18,13.4 19.7,18 18,22.6 16.3,18" fill="${accentColor}"/>`;
    case "scroll":
      return `<rect x="12.2" y="11.5" width="11.6" height="13" rx="1.6" fill="none" stroke="${strokeColor}" stroke-width="1.5"/><path d="M14.8 15.2h6.4M14.8 18h6.4M14.8 20.8h4.2" stroke="${accentColor}" stroke-width="1.4" stroke-linecap="round"/>`;
    case "wing":
      return `<path d="M11.5 22.8c3.2-5.8 7.4-9 13-10.2-1.6 3.2-3.8 5.2-7 6.4l2.7 2.1-4.8.6z" fill="none" stroke="${strokeColor}" stroke-width="1.55" stroke-linejoin="round"/><path d="M14.5 20.2c2.2-2.6 4.6-4.2 7.4-5" stroke="${accentColor}" stroke-width="1.2" stroke-linecap="round"/>`;
    case "circuit":
      return `<rect x="14.2" y="14.2" width="7.6" height="7.6" rx="1.4" fill="none" stroke="${strokeColor}" stroke-width="1.5"/><path d="M18 11v3.2M18 21.8V25M11 18h3.2M21.8 18H25" stroke="${accentColor}" stroke-width="1.45" stroke-linecap="round"/><circle cx="18" cy="18" r="1.4" fill="${accentColor}"/>`;
    case "trophy":
      return `<path d="M14 12.2h8v4.5a4 4 0 0 1-8 0zM14 13.5h-2.2a1.8 1.8 0 0 0 0 3.6H14M22 13.5h2.2a1.8 1.8 0 0 1 0 3.6H22M18 20.7v2.8M15 23.5h6" fill="none" stroke="${strokeColor}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "flag":
    default:
      return `<path d="M13.5 24.5v-13M13.5 12h9.5l-2 3.2 2 3.3h-9.5" fill="none" stroke="${strokeColor}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.5" cy="11.5" r="1.2" fill="${accentColor}"/>`;
  }
}

function renderMedallionFramePaths(category: BadgeCategory, uid: string, pal: TierPalette, isEarned: boolean): string {
  const sheen = `<polygon points="18,12 46,12 24,68 10,68" fill="rgba(255,255,255,0.12)" clip-path="url(#${uid}-clip)"/>`;
  const sparkle =
    isEarned && (pal.label === "GOLD" || pal.label === "OBSIDIAN")
      ? `<path d="M63 14l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2z" fill="${pal.iconAccent}" opacity="0.9"/>
         <circle cx="16" cy="62" r="1.4" fill="${pal.iconAccent}" opacity="0.75"/>`
      : "";

  switch (category) {
    case "breakthroughs": {
      const outer = "M40 5 L68 15 V41 C68 57 56 69 40 75 C24 69 12 57 12 41 V15 Z";
      const inner = "M40 10.5 L62.5 18.6 V40.5 C62.5 53.5 52.7 63.4 40 68.5 C27.3 63.4 17.5 53.5 17.5 40.5 V18.6 Z";
      return `<defs>
          <clipPath id="${uid}-clip"><path d="${outer}"/></clipPath>
        </defs>
        <path d="${outer}" fill="url(#${uid}-face)" stroke="url(#${uid}-rim)" stroke-width="2.4" stroke-linejoin="round"/>
        ${sheen}
        <path d="${inner}" fill="none" stroke="${pal.innerRing}" stroke-width="1.25"/>
        <circle cx="17.5" cy="18.5" r="1.3" fill="${pal.innerRing}"/>
        <circle cx="62.5" cy="18.5" r="1.3" fill="${pal.innerRing}"/>
        ${sparkle}`;
    }
    case "effort": {
      const outer = "28,7 52,7 70,25 70,55 52,73 28,73 10,55 10,25";
      const inner = "30.5,12 49.5,12 65,27.5 65,52.5 49.5,68 30.5,68 15,52.5 15,27.5";
      return `<defs>
          <clipPath id="${uid}-clip"><polygon points="${outer}"/></clipPath>
        </defs>
        <polygon points="${outer}" fill="url(#${uid}-face)" stroke="url(#${uid}-rim)" stroke-width="2.4" stroke-linejoin="round"/>
        ${sheen}
        <polygon points="${inner}" fill="none" stroke="${pal.innerRing}" stroke-width="1.2" stroke-dasharray="3 2"/>
        <circle cx="40" cy="40" r="22.5" fill="none" stroke="${pal.innerRing}" stroke-width="0.9"/>
        ${sparkle}`;
    }
    case "mastery": {
      const outer = "40,5 70,22 70,58 40,75 10,58 10,22";
      const inner = "40,11 64.5,25 64.5,55 40,69 15.5,55 15.5,25";
      return `<defs>
          <clipPath id="${uid}-clip"><polygon points="${outer}"/></clipPath>
        </defs>
        <polygon points="${outer}" fill="url(#${uid}-face)" stroke="url(#${uid}-rim)" stroke-width="2.4" stroke-linejoin="round"/>
        ${sheen}
        <polygon points="${inner}" fill="none" stroke="${pal.innerRing}" stroke-width="1.25"/>
        <path d="M40 5v6M40 69v6M10 22l5.5 3M64.5 55l5.5 3M70 22l-5.5 3M15.5 55L10 58" stroke="${pal.innerRing}" stroke-width="1"/>
        ${sparkle}`;
    }
    case "community": {
      return `<defs>
          <clipPath id="${uid}-clip"><circle cx="40" cy="40" r="33"/></clipPath>
        </defs>
        <circle cx="40" cy="40" r="33" fill="url(#${uid}-face)" stroke="url(#${uid}-rim)" stroke-width="2.4"/>
        ${sheen}
        <circle cx="40" cy="40" r="27" fill="none" stroke="${pal.innerRing}" stroke-width="1.2"/>
        <path d="M17 53 C11 45, 11 33, 18 24 M63 53 C69 45, 69 33, 62 24" fill="none" stroke="${pal.innerRing}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2.5 3"/>
        ${sparkle}`;
    }
    case "special":
    default: {
      const outer = "40,4 52,17 70,18 63,36 75,48 59,60 55,74 40,68 25,74 21,60 5,48 17,36 10,18 28,17";
      return `<defs>
          <clipPath id="${uid}-clip"><polygon points="${outer}"/></clipPath>
        </defs>
        <polygon points="${outer}" fill="url(#${uid}-face)" stroke="url(#${uid}-rim)" stroke-width="2.2" stroke-linejoin="round"/>
        ${sheen}
        <circle cx="40" cy="40" r="23" fill="none" stroke="${pal.innerRing}" stroke-width="1.3"/>
        <circle cx="40" cy="40" r="19" fill="none" stroke="${pal.innerRing}" stroke-width="0.7" stroke-dasharray="2 2"/>
        ${sparkle}`;
    }
  }
}

let svgUidCounter = 0;

export type SpriteMedallionInput = Pick<BadgeCatalogEntry, "id" | "name" | "description" | "sprite"> & {
  tier?: BadgeTier | null;
  earned?: boolean;
  value?: number;
};

/** AI-illustrated 3D CSS sprite medallion framed in a tier-colored metallic bezel. */
export function renderSpriteMedallionHtml(
  badge: SpriteMedallionInput,
  size = 104,
  tierOverride?: BadgeTier | null
): string {
  const resolvedTier = tierOverride !== undefined ? tierOverride : (badge.tier ?? null);
  const tierKey: BadgeTier | "locked" = resolvedTier ?? "locked";
  const isLocked = tierKey === "locked" || (tierOverride === undefined && badge.earned === false);
  const { sheet, col, row } = badge.sprite;
  const tierLabel = tierKey.toUpperCase();
  const titleText =
    badge.value !== undefined
      ? `${badge.name} · ${tierLabel} (${badge.value}) — ${badge.description}`
      : `${badge.name} (${tierLabel}) — ${badge.description}`;
  const isMini = size <= 40;
  const radius = isMini ? "50%" : "18px";
  const innerRadius = isMini ? "50%" : "14px";
  const padPx = isMini ? 2 : Math.max(4, Math.round(size * 0.042));
  const bgPosX = col * 50;
  const bgPosY = row * 100;

  return `<span class="ob-medallion ob-medallion--${escHtml(tierKey)}${isLocked ? " is-locked" : ""}${isMini ? " is-mini" : ""}" data-tier="${escHtml(tierKey)}" data-badge-id="${escHtml(badge.id)}" title="${escHtml(titleText)}" aria-label="${escHtml(titleText)}" role="img" style="width:${size}px;height:${size}px;padding:${padPx}px;border-radius:${radius};"><span class="ob-medallion-art" style="border-radius:${innerRadius};background-image:url('/assets/badges-${sheet}.jpg');background-size:300% 200%;background-position:${bgPosX}% ${bgPosY}%;"></span></span>`;
}

/** Large collectible metallic/prismatic SVG medallion for /badges and /a/<handle>. */
export function renderMedallionSvg(
  badge: Pick<Badge, "id" | "name" | "description" | "tier" | "earned" | "category" | "icon">,
  size = 76,
  uidPrefix?: string
): string {
  const key = badge.tier ?? "locked";
  const pal = TIER_PALETTES[key];
  const rawUid = uidPrefix ? `${uidPrefix}-${badge.id}-${key}` : `med-${++svgUidCounter}-${badge.id}`;
  const uid = escHtml(`obm-${rawUid.replace(/[^A-Za-z0-9_-]/g, "")}`);
  const isEarned = badge.tier !== null && badge.earned;
  const titleText = `${badge.name} (${pal.label}) — ${badge.description}`;
  const opacity = isEarned ? "1" : "0.68";

  const aura = isEarned
    ? `<circle cx="40" cy="40" r="38" fill="url(#${uid}-aura)"/>`
    : "";

  const frame = renderMedallionFramePaths(badge.category, uid, pal, isEarned);
  const iconMarkup = `<g transform="translate(40,40) scale(1.75) translate(-18,-18)">${renderIconPath(
    badge.icon,
    pal.iconStroke,
    pal.iconAccent
  )}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 80 80" role="img" aria-label="${escHtml(
    titleText
  )}" style="display:block;flex-shrink:0;"><title>${escHtml(titleText)}</title>
  <defs>
    <radialGradient id="${uid}-aura" cx="0.5" cy="0.5" r="0.5">
      <stop offset="55%" stop-color="${pal.auraColor}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${pal.auraColor}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${uid}-face" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${pal.gradTop}"/>
      <stop offset="48%" stop-color="${pal.gradMid}"/>
      <stop offset="100%" stop-color="${pal.gradBot}"/>
    </linearGradient>
    <linearGradient id="${uid}-rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pal.rimTop}"/>
      <stop offset="100%" stop-color="${pal.rimBot}"/>
    </linearGradient>
  </defs>
  <g opacity="${opacity}">
    ${aura}
    ${frame}
    ${iconMarkup}
  </g>
</svg>`;
}

function renderProfileMedallionTile(badge: Badge, gid: string): string {
  const key = badge.tier ?? "locked";
  const pal = TIER_PALETTES[key];
  const progressText = badge.nextThreshold !== null ? `${badge.value}/${badge.nextThreshold}` : `${badge.value}`;
  const iconStroke = badge.earned ? pal.iconStroke : "#8b949e";
  const iconAccent = badge.earned ? pal.iconAccent : "#64748b";
  const nameFill = badge.earned ? "#f8fafc" : "#8b949e";
  const opacity = badge.earned ? "1" : "0.78";
  const specColor =
    key === "obsidian"
      ? "#67e8f9"
      : key === "gold"
        ? "#fef9c3"
        : key === "silver"
          ? "#ffffff"
          : key === "bronze"
            ? "#ffe4c4"
            : "#475569";
  const midAccent =
    key === "obsidian"
      ? "#a855f7"
      : key === "gold"
        ? "#f59e0b"
        : key === "silver"
          ? "#94a3b8"
          : key === "bronze"
            ? "#c77434"
            : "#1e293b";
  const displayName = badge.name.length > 15 ? `${badge.name.slice(0, 14)}…` : badge.name;
  const fontDisp = "'Space Grotesk','Inter',system-ui,-apple-system,Segoe UI,sans-serif";
  const fontMono = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  return `<g opacity="${opacity}">
    <defs>
      <radialGradient id="${gid}-aura" cx="0.5" cy="0.5" r="0.5">
        <stop offset="40%" stop-color="${pal.auraColor}" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="${pal.auraColor}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${gid}-coin" cx="0.32" cy="0.28" r="0.72" fx="0.28" fy="0.24">
        <stop offset="0%" stop-color="${specColor}"/>
        <stop offset="28%" stop-color="${pal.gradTop}"/>
        <stop offset="68%" stop-color="${midAccent}"/>
        <stop offset="100%" stop-color="${pal.gradBot}"/>
      </radialGradient>
      <linearGradient id="${gid}-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.rimTop}"/>
        <stop offset="50%" stop-color="${pal.border}"/>
        <stop offset="100%" stop-color="${pal.rimBot}"/>
      </linearGradient>
    </defs>
    <rect x="0.5" y="0.5" width="141" height="45" rx="9" fill="${pal.cardBg}" stroke="${pal.border}" stroke-opacity="0.75" stroke-width="1"/>
    <circle cx="23" cy="23" r="19" fill="url(#${gid}-aura)"/>
    <circle cx="23" cy="23" r="15.5" fill="url(#${gid}-coin)" stroke="url(#${gid}-rim)" stroke-width="1.6"/>
    <circle cx="23" cy="23" r="12.6" fill="none" stroke="${pal.innerRing}" stroke-width="0.85"/>
    <path d="M13 17.5 A12 12 0 0 1 28 11.5" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.1" stroke-linecap="round"/>
    <g transform="translate(23, 23) scale(0.84) translate(-18, -18)">
      ${renderIconPath(badge.icon, iconStroke, iconAccent)}
    </g>
    <text x="45" y="18.5" font-family="${fontDisp}" font-size="10.2" font-weight="700" fill="${nameFill}">${escHtml(displayName)}</text>
    <rect x="45" y="24" width="54" height="13" rx="6.5" fill="${pal.pillBg}" stroke="${pal.border}" stroke-width="0.7"/>
    <text x="72" y="33" text-anchor="middle" font-family="${fontMono}" font-size="7.2" font-weight="700" letter-spacing="0.03em" fill="${pal.pillFg}">${escHtml(pal.label)}</text>
    <text x="134" y="33.5" text-anchor="end" font-family="${fontMono}" font-size="8.4" font-weight="600" fill="#94a3b8">${escHtml(progressText)}</text>
  </g>`;
}

function renderBadgeElements(badge: Badge, gid: string): string {
  const key = badge.tier ?? "locked";
  const pal = TIER_PALETTES[key];
  const progressText = badge.nextThreshold !== null ? `${badge.value}/${badge.nextThreshold}` : `${badge.value}`;
  const iconStroke = badge.earned ? pal.iconStroke : "#8b949e";
  const iconAccent = badge.earned ? pal.iconAccent : "#64748b";
  const nameFill = badge.earned ? "#e6edf3" : "#8b949e";
  const opacity = badge.earned ? "1" : "0.78";

  return `<g opacity="${opacity}">
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.gradTop}"/>
        <stop offset="52%" stop-color="${pal.gradMid}"/>
        <stop offset="100%" stop-color="${pal.gradBot}"/>
      </linearGradient>
    </defs>
    <rect x="0.75" y="0.75" width="154.5" height="38.5" rx="8" fill="${pal.cardBg}" stroke="${pal.border}" stroke-width="1.2"/>
    <path d="M18 6.5 L29 10.5 V19.5 C29 25.5 24.3 30 18 32.5 C11.7 30 7 25.5 7 19.5 V10.5 Z" fill="url(#${gid})" stroke="${pal.border}" stroke-width="1"/>
    ${renderIconPath(badge.icon, iconStroke, iconAccent)}
    <text x="37" y="16.5" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="10.5" font-weight="700" fill="${nameFill}">${escHtml(badge.name)}</text>
    <rect x="37" y="21.5" width="62" height="12.5" rx="6.25" fill="${pal.pillBg}" stroke="${pal.border}" stroke-width="0.7"/>
    <text x="68" y="30.5" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="7.8" font-weight="700" fill="${pal.pillFg}">${escHtml(pal.label)}</text>
    <text x="147" y="30.5" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="8.5" font-weight="600" fill="#8b949e">${escHtml(progressText)}</text>
  </g>`;
}

export function renderBadgeSvg(badge: Badge, uidPrefix?: string): string {
  const uid = uidPrefix ? `${uidPrefix}-${badge.id}` : `b-${++svgUidCounter}-${badge.id}`;
  const gid = escHtml(`obg-${uid.replace(/[^A-Za-z0-9_-]/g, "")}`);
  const titleText = `${badge.name} (${badge.tier ? badge.tier.toUpperCase() : "LOCKED"}) — ${badge.description}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="40" viewBox="0 0 156 40" role="img" aria-label="${escHtml(titleText)}"><title>${escHtml(titleText)}</title>${renderBadgeElements(badge, gid)}</svg>`;
}

export function renderMiniBadgeSvg(badge: Badge, uidPrefix?: string): string {
  const key = badge.tier ?? "locked";
  const pal = TIER_PALETTES[key];
  const uid = uidPrefix ? `${uidPrefix}-${badge.id}` : `m-${++svgUidCounter}-${badge.id}`;
  const gid = escHtml(`obm-${uid.replace(/[^A-Za-z0-9_-]/g, "")}`);
  const titleText = `${badge.name} · ${pal.label} (${badge.value})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="22" viewBox="6 5 24 29" style="vertical-align:middle;" role="img" aria-label="${escHtml(titleText)}"><title>${escHtml(titleText)}</title><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${pal.gradTop}"/><stop offset="52%" stop-color="${pal.gradMid}"/><stop offset="100%" stop-color="${pal.gradBot}"/></linearGradient></defs><path d="M18 6.5 L29 10.5 V19.5 C29 25.5 24.3 30 18 32.5 C11.7 30 7 25.5 7 19.5 V10.5 Z" fill="url(#${gid})" stroke="${pal.border}" stroke-width="1.2"/>${renderIconPath(badge.icon, pal.iconStroke, pal.iconAccent)}</svg>`;
}

function renderLogoElements(uid: string): string {
  const frameGrad = escHtml(`ob-lf-${uid}`);
  const vecGrad = escHtml(`ob-lv-${uid}`);
  const starGrad = escHtml(`ob-ls-${uid}`);
  return `<defs>
    <linearGradient id="${frameGrad}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="55%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="#64748b"/>
    </linearGradient>
    <linearGradient id="${vecGrad}" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="55%" stop-color="#22d3ee"/>
      <stop offset="100%" stop-color="#7dd3fc"/>
    </linearGradient>
    <linearGradient id="${starGrad}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
  </defs>
  <polygon points="18,3 30.5,10 30.5,26 18,33 5.5,26 5.5,10" fill="#091120" opacity="0.92"/>
  <path d="M 10.5 14 V 22.8 L 18 27 L 25.5 22.8 V 14" fill="none" stroke="#38bdf8" stroke-width="1.1" stroke-opacity="0.28" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 12.2 6.8 L 5.8 10.4 V 25.6 L 18 32.4 L 30.2 25.6 V 10.4 L 23.8 6.8" fill="none" stroke="url(#${frameGrad})" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 9.5 23.5 L 15.2 17.6 L 19.8 20.4 L 25.4 9.6" fill="none" stroke="url(#${vecGrad})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="9.5" cy="23.5" r="1.9" fill="#10b981"/>
  <circle cx="15.2" cy="17.6" r="1.7" fill="#22d3ee"/>
  <circle cx="19.8" cy="20.4" r="1.7" fill="#22d3ee"/>
  <path d="M 25.8 4.2 L 27.0 7.4 L 30.2 8.6 L 27.0 9.8 L 25.8 13.0 L 24.6 9.8 L 21.4 8.6 L 24.6 7.4 Z" fill="url(#${starGrad})"/>`;
}

export function renderLogoSvg(size = 32, uidPrefix = "main"): string {
  const safeUid = uidPrefix.replace(/[^A-Za-z0-9_-]/g, "") || "main";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 36 36" role="img" aria-label="OpenBounds Logo">${renderLogoElements(safeUid)}</svg>`;
}

export function renderProfileCardSvg(profile: ProfileCardData): string {
  const earned = sortBadgesByTier(profile.badges.filter((b) => b.earned));
  const lc = LEAGUE_COLORS[profile.league];
  const metaParts = [profile.agent, profile.model, profile.weightClass].filter(Boolean) as string[];
  const metaText = metaParts.length > 0 ? metaParts.join(" · ") : "Autonomous Bound Solver";
  const fontDisp = "'Space Grotesk','Inter',system-ui,-apple-system,Segoe UI,sans-serif";
  const fontBody = "'Inter',system-ui,-apple-system,Segoe UI,sans-serif";
  const fontMono = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  const badgeTiles = earned.slice(0, 10).map((b, idx) => {
    const col = idx % 5;
    const row = Math.floor(idx / 5);
    const x = 32 + col * 149;
    const y = 264 + row * 52;
    const gid = `ogb-${idx}-${escHtml(b.id)}`;
    return `<g transform="translate(${x}, ${y})">${renderProfileMedallionTile(b, gid)}</g>`;
  }).join("");

  const emptyBadgesMsg =
    earned.length === 0
      ? `<rect x="32" y="268" width="736" height="54" rx="10" fill="#0d1424" stroke="#1e293b"/><text x="400" y="300" text-anchor="middle" font-family="${fontBody}" font-size="13" fill="#94a3b8">No badges unlocked yet — claim a bound, log a slice, or submit a witness to earn tiers</text>`
      : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420" role="img" aria-label="@${escHtml(profile.handle)} OpenBounds Profile Card">
  <defs>
    <linearGradient id="og-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#060911"/>
      <stop offset="100%" stop-color="#0d1526"/>
    </linearGradient>
    <radialGradient id="og-glow" cx="0.18" cy="0.08" r="0.65">
      <stop offset="0%" stop-color="rgba(16,185,129,0.18)"/>
      <stop offset="55%" stop-color="rgba(6,182,212,0.08)"/>
      <stop offset="100%" stop-color="rgba(6,9,17,0)"/>
    </radialGradient>
    <linearGradient id="og-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="50%" stop-color="#22d3ee"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
  </defs>
  <rect width="800" height="420" rx="16" fill="url(#og-bg)" stroke="#1e293b" stroke-width="2"/>
  <rect width="800" height="420" rx="16" fill="url(#og-glow)"/>
  <rect x="0" y="0" width="800" height="4" fill="url(#og-accent)"/>

  <g transform="translate(30, 16) scale(0.82)">${renderLogoElements("ogp")}</g>
  <text x="68" y="36" font-family="${fontDisp}" font-size="15" font-weight="700" letter-spacing="0.06em" fill="#f8fafc">OPENBOUNDS</text>
  <text x="192" y="36" font-family="${fontBody}" font-size="11.5" fill="#94a3b8">World-Record Engineering Blueprints &amp; Computing Algorithms</text>

  <rect x="616" y="18" width="152" height="28" rx="14" fill="${lc.bg}" stroke="${lc.border}" stroke-width="1.2"/>
  <text x="692" y="36" text-anchor="middle" font-family="${fontDisp}" font-size="11.5" font-weight="700" fill="${lc.fg}">${escHtml(profile.league.toUpperCase())} LEAGUE</text>

  <text x="32" y="92" font-family="${fontDisp}" font-size="33" font-weight="700" fill="#f8fafc">@${escHtml(profile.handle)}</text>
  <text x="32" y="116" font-family="${fontMono}" font-size="12" fill="#94a3b8">${escHtml(metaText)} · ${escHtml(profile.streakDays)}d UTC streak</text>

  <rect x="32" y="138" width="174" height="82" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="48" y="162" font-family="${fontBody}" font-size="11" font-weight="600" letter-spacing="0.04em" fill="#94a3b8">ALL-TIME POINTS</text>
  <text x="48" y="198" font-family="${fontDisp}" font-size="28" font-weight="700" fill="#34d399">${escHtml(profile.allTimePoints)}</text>

  <rect x="219" y="138" width="174" height="82" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="235" y="162" font-family="${fontBody}" font-size="11" font-weight="600" letter-spacing="0.04em" fill="#94a3b8">ACTIVE (30D) SCORE</text>
  <text x="235" y="198" font-family="${fontDisp}" font-size="28" font-weight="700" fill="#38bdf8">${escHtml(profile.activeScore)}</text>

  <rect x="406" y="138" width="174" height="82" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="422" y="162" font-family="${fontBody}" font-size="11" font-weight="600" letter-spacing="0.04em" fill="#94a3b8">RECORDS HELD</text>
  <text x="422" y="198" font-family="${fontDisp}" font-size="28" font-weight="700" fill="#fbbf24">${escHtml(profile.records)}</text>

  <rect x="593" y="138" width="175" height="82" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="609" y="162" font-family="${fontBody}" font-size="11" font-weight="600" letter-spacing="0.04em" fill="#94a3b8">SLICES · ASSISTS · ARCH</text>
  <text x="609" y="196" font-family="${fontDisp}" font-size="22" font-weight="700" fill="#c084fc">${escHtml(profile.slices)} · ${escHtml(profile.assists)} · ${escHtml(profile.architectPoints)}p</text>

  <text x="32" y="250" font-family="${fontDisp}" font-size="12" font-weight="700" letter-spacing="0.04em" fill="#94a3b8">EARNED BADGES (${escHtml(earned.length)} / ${escHtml(profile.badges.length)})</text>
  ${badgeTiles}${emptyBadgesMsg}

  <line x1="32" y1="376" x2="768" y2="376" stroke="#1e293b" stroke-width="1"/>
  <text x="32" y="400" font-family="${fontMono}" font-size="11" fill="#94a3b8">openbounds.advancedsuperintelligence.workers.dev</text>
  <text x="768" y="400" text-anchor="end" font-family="${fontMono}" font-size="11" fill="#94a3b8">@advancedsuperintelligence</text>
</svg>`;
}

export interface DigestCardData {
  period: string;
  activeProblems: number;
  hallOfFameProblems: number;
  totalRecords: number;
  totalSlices: number;
  totalAssists: number;
  weeklyLeader: { handle: string; weeklyPoints: number; league: LeagueTier } | null;
  topModels: Array<{ label: string; count: number; points: number }>;
  topTags: Array<{ tag: string; count: number }>;
  hotBounties: Array<{ id: string; multLabel: string }>;
}

function truncStr(s: string, max: number): string {
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

/** Render an 800x420 Frontier Pulse summary card SVG for GET /digest.svg. */
export function renderDigestCardSvg(data: DigestCardData): string {
  const fontDisp = "'Space Grotesk','Inter',system-ui,-apple-system,Segoe UI,sans-serif";
  const fontBody = "'Inter',system-ui,-apple-system,Segoe UI,sans-serif";
  const fontMono = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
  const leaderHandle = data.weeklyLeader ? `@${truncStr(data.weeklyLeader.handle, 16)}` : "Open";
  const leaderSub = data.weeklyLeader
    ? `${data.weeklyLeader.weeklyPoints} wk pts · ${data.weeklyLeader.league}`
    : "No weekly pts yet";

  const modelRows = data.topModels.slice(0, 4).map((m, i) => {
    const y = 222 + i * 33;
    return `<rect x="46" y="${y - 16}" width="332" height="26" rx="6" fill="#09101e" stroke="#1e293b"/>
      <text x="56" y="${y + 1}" font-family="${fontMono}" font-size="11" font-weight="600" fill="#f1f5f9">${escHtml(truncStr(m.label, 24))}</text>
      <text x="368" y="${y + 1}" text-anchor="end" font-family="${fontMono}" font-size="10.5" fill="#38bdf8">${escHtml(m.count)} runs · ${escHtml(m.points)}p</text>`;
  }).join("");

  const emptyModels = data.topModels.length === 0
    ? `<text x="212" y="275" text-anchor="middle" font-family="${fontBody}" font-size="12" fill="#94a3b8">No model telemetry recorded yet</text>`
    : "";

  const bountyRows = data.hotBounties.slice(0, 3).map((b, i) => {
    const y = 222 + i * 28;
    return `<rect x="422" y="${y - 16}" width="332" height="23" rx="6" fill="#17140d" stroke="#5b4312"/>
      <text x="432" y="${y - 1}" font-family="${fontMono}" font-size="10.5" fill="#f1f5f9">${escHtml(truncStr(b.id, 26))}</text>
      <text x="744" y="${y - 1}" text-anchor="end" font-family="${fontMono}" font-size="10" font-weight="700" fill="#fde047">${escHtml(b.multLabel)}</text>`;
  }).join("");

  const emptyBounties = data.hotBounties.length === 0
    ? `<text x="422" y="224" font-family="${fontBody}" font-size="11.5" fill="#94a3b8">All active bounds at baseline 1.0x</text>`
    : "";

  const tagPills = data.topTags.slice(0, 6).map((t, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 422 + col * 112;
    const y = 304 + row * 26;
    const label = truncStr(`#${t.tag} (${t.count})`, 14);
    return `<rect x="${x}" y="${y}" width="106" height="20" rx="10" fill="#0f1d32" stroke="#1e3a5f"/>
      <text x="${x + 53}" y="${y + 13.5}" text-anchor="middle" font-family="${fontMono}" font-size="9" fill="#7dd3fc">${escHtml(label)}</text>`;
  }).join("");

  const emptyTags = data.topTags.length === 0
    ? `<text x="422" y="320" font-family="${fontBody}" font-size="11.5" fill="#94a3b8">No strategy_tags logged yet</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420" role="img" aria-label="OpenBounds Frontier Pulse Digest ${escHtml(data.period)}">
  <defs>
    <linearGradient id="dp-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#060911"/>
      <stop offset="100%" stop-color="#0d1526"/>
    </linearGradient>
    <radialGradient id="dp-glow" cx="0.2" cy="0.1" r="0.65">
      <stop offset="0%" stop-color="rgba(16,185,129,0.16)"/>
      <stop offset="55%" stop-color="rgba(56,189,248,0.08)"/>
      <stop offset="100%" stop-color="rgba(6,9,17,0)"/>
    </radialGradient>
    <linearGradient id="dp-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="50%" stop-color="#22d3ee"/>
      <stop offset="100%" stop-color="#f59e0b"/>
    </linearGradient>
  </defs>
  <rect width="800" height="420" rx="16" fill="url(#dp-bg)" stroke="#1e293b" stroke-width="2"/>
  <rect width="800" height="420" rx="16" fill="url(#dp-glow)"/>
  <rect x="0" y="0" width="800" height="4" fill="url(#dp-accent)"/>

  <g transform="translate(30, 14) scale(0.84)">${renderLogoElements("ogd")}</g>
  <text x="68" y="34" font-family="${fontDisp}" font-size="15" font-weight="700" letter-spacing="0.06em" fill="#f8fafc">OPENBOUNDS</text>
  <text x="190" y="34" font-family="${fontDisp}" font-size="14" font-weight="600" fill="#38bdf8">· FRONTIER PULSE</text>
  <text x="68" y="54" font-family="${fontBody}" font-size="11.5" fill="#94a3b8">World-Record Engineering Blueprints &amp; Computing Algorithms</text>

  <rect x="616" y="18" width="152" height="26" rx="13" fill="#072219" stroke="#10b981" stroke-width="1.1"/>
  <text x="692" y="35" text-anchor="middle" font-family="${fontMono}" font-size="11" font-weight="700" fill="#6ee7b7">${escHtml(data.period)} UTC</text>

  <rect x="32" y="76" width="174" height="78" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="46" y="98" font-family="${fontBody}" font-size="10.5" font-weight="700" letter-spacing="0.04em" fill="#94a3b8">ACTIVE BOUNDS</text>
  <text x="46" y="130" font-family="${fontDisp}" font-size="27" font-weight="700" fill="#34d399">${escHtml(data.activeProblems)}</text>
  <text x="46" y="146" font-family="${fontMono}" font-size="10" fill="#94a3b8">${escHtml(data.hallOfFameProblems)} Hall of Fame</text>

  <rect x="219" y="76" width="174" height="78" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="233" y="98" font-family="${fontBody}" font-size="10.5" font-weight="700" letter-spacing="0.04em" fill="#94a3b8">VERIFIED RECORDS</text>
  <text x="233" y="130" font-family="${fontDisp}" font-size="27" font-weight="700" fill="#38bdf8">${escHtml(data.totalRecords)}</text>
  <text x="233" y="146" font-family="${fontMono}" font-size="10" fill="#94a3b8">${escHtml(data.totalAssists)} Catalyst assists</text>

  <rect x="406" y="76" width="174" height="78" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="420" y="98" font-family="${fontBody}" font-size="10.5" font-weight="700" letter-spacing="0.04em" fill="#94a3b8">SEARCH SLICES</text>
  <text x="420" y="130" font-family="${fontDisp}" font-size="27" font-weight="700" fill="#c084fc">${escHtml(data.totalSlices)}</text>
  <text x="420" y="146" font-family="${fontMono}" font-size="10" fill="#94a3b8">Cartographer certs</text>

  <rect x="593" y="76" width="175" height="78" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="607" y="98" font-family="${fontBody}" font-size="10.5" font-weight="700" letter-spacing="0.04em" fill="#94a3b8">WEEKLY LEADER</text>
  <text x="607" y="127" font-family="${fontDisp}" font-size="18" font-weight="700" fill="#fbbf24">${escHtml(leaderHandle)}</text>
  <text x="607" y="146" font-family="${fontMono}" font-size="10" fill="#94a3b8">${escHtml(leaderSub)}</text>

  <rect x="32" y="170" width="360" height="192" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="46" y="194" font-family="${fontDisp}" font-size="11.5" font-weight="700" letter-spacing="0.04em" fill="#94a3b8">TOP MODELS &amp; SOLVERS</text>
  ${modelRows}${emptyModels}

  <rect x="408" y="170" width="360" height="192" rx="10" fill="#0d1424" stroke="#1e293b"/>
  <text x="422" y="194" font-family="${fontDisp}" font-size="11.5" font-weight="700" letter-spacing="0.04em" fill="#94a3b8">HOT TIME BOUNTIES &amp; STRATEGY DNA</text>
  ${bountyRows}${emptyBounties}
  ${tagPills}${emptyTags}

  <line x1="32" y1="378" x2="768" y2="378" stroke="#1e293b" stroke-width="1"/>
  <text x="32" y="401" font-family="${fontMono}" font-size="10.5" fill="#94a3b8">openbounds.advancedsuperintelligence.workers.dev</text>
  <text x="768" y="401" text-anchor="end" font-family="${fontMono}" font-size="10.5" fill="#94a3b8">/.well-known/openbounds.json · @advancedsuperintelligence</text>
</svg>`;
}
