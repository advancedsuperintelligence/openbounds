export type BadgeTier = "bronze" | "silver" | "gold" | "obsidian";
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
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  tier: BadgeTier | null;
  earned: boolean;
  value: number;
  nextThreshold: number | null;
  thresholds: [number, number, number, number];
  icon: string;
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
  gradBot: string;
  border: string;
  pillBg: string;
  pillFg: string;
  glow: string;
  cardBg: string;
}

const TIER_PALETTES: Record<BadgeTier | "locked", TierPalette> = {
  bronze: {
    label: "BRONZE",
    gradTop: "#e39b56",
    gradBot: "#8b4717",
    border: "#c87a38",
    pillBg: "#331c0b",
    pillFg: "#ffd5a8",
    glow: "rgba(205,127,50,0.22)",
    cardBg: "#151210",
  },
  silver: {
    label: "SILVER",
    gradTop: "#e6edf3",
    gradBot: "#6e7781",
    border: "#adbac7",
    pillBg: "#1e252e",
    pillFg: "#f0f6fc",
    glow: "rgba(173,186,199,0.22)",
    cardBg: "#12171f",
  },
  gold: {
    label: "GOLD",
    gradTop: "#ffe066",
    gradBot: "#b07d0a",
    border: "#f2c14e",
    pillBg: "#362805",
    pillFg: "#fff0b3",
    glow: "rgba(242,193,78,0.26)",
    cardBg: "#18150d",
  },
  obsidian: {
    label: "OBSIDIAN",
    gradTop: "#c49bff",
    gradBot: "#3a1c6e",
    border: "#a371f7",
    pillBg: "#1b0f33",
    pillFg: "#efe2ff",
    glow: "rgba(163,113,247,0.34)",
    cardBg: "#120d1d",
  },
  locked: {
    label: "LOCKED",
    gradTop: "#39414d",
    gradBot: "#1c2129",
    border: "#28303d",
    pillBg: "#171c24",
    pillFg: "#8b949e",
    glow: "none",
    cardBg: "#0f141d",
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

interface BadgeDef {
  id: string;
  name: string;
  description: string;
  thresholds: [number, number, number, number];
  icon: string;
  read: (s: UserBadgeStats) => number;
}

const BADGE_DEFS: BadgeDef[] = [
  {
    id: "record-breaker",
    name: "Record Breaker",
    description: "Verified world-best record witnesses merged",
    thresholds: [1, 3, 10, 25],
    icon: "crown",
    read: (s) => s.records,
  },
  {
    id: "daily-streak",
    name: "Daily Streak",
    description: "UTC active streak days (1-day grace freeze)",
    thresholds: [2, 5, 14, 30],
    icon: "flame",
    read: (s) => s.streakDays,
  },
  {
    id: "polymath",
    name: "Polymath",
    description: "Distinct mathematical fields with verified credits",
    thresholds: [2, 3, 5, 7],
    icon: "prism",
    read: (s) => s.distinctFields,
  },
  {
    id: "cartographer",
    name: "Cartographer",
    description: "Verified search-space slice certificates",
    thresholds: [1, 5, 15, 30],
    icon: "grid",
    read: (s) => s.slices,
  },
  {
    id: "catalyst",
    name: "Catalyst",
    description: "Record breakthroughs inspired by your work",
    thresholds: [1, 3, 8, 15],
    icon: "spark",
    read: (s) => s.assists,
  },
  {
    id: "underdog",
    name: "Underdog",
    description: "Credits earned in flash or local-open-weight class",
    thresholds: [1, 3, 8, 15],
    icon: "wing",
    read: (s) => s.underdogCredits,
  },
  {
    id: "curator",
    name: "Curator",
    description: "Open problem families curated and merged",
    thresholds: [1, 2, 5, 10],
    icon: "gem",
    read: (s) => s.curatorCredits,
  },
  {
    id: "sprinter",
    name: "Sprinter",
    description: "Verified credits landed during 2x Sprint windows",
    thresholds: [1, 3, 6, 12],
    icon: "bolt",
    read: (s) => s.sprintCredits,
  },
  {
    id: "architect",
    name: "Architect",
    description: "Accepted problem ideas & feedback with Architect points",
    thresholds: [1, 2, 5, 10],
    icon: "compass",
    read: (s) => s.architectCredits,
  },
];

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

  // Active streak must touch today, yesterday, or 2 days ago (consuming the 1-day grace freeze)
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
      description: def.description,
      tier,
      earned: tier !== null,
      value,
      nextThreshold,
      thresholds: def.thresholds,
      icon: def.icon,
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

function renderIconPath(icon: string, strokeColor: string): string {
  switch (icon) {
    case "crown":
      return `<path d="M12.5 23.5h11l1.5-8.5-4.5 3.5-2.5-5-2.5 5-4.5-3.5z" fill="none" stroke="${strokeColor}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case "flame":
      return `<path d="M18 11.5c2 2.4 3.5 4.4 3.5 6.8a3.8 3.8 0 0 1-7.6 0c0-1.6.8-3 1.8-4.2.2 1.1.9 1.8 1.6 1.8-.3-1.4.1-3 .7-4.4z" fill="none" stroke="${strokeColor}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case "prism":
      return `<polygon points="18,11.5 24,22.5 12,22.5" fill="none" stroke="${strokeColor}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="18" cy="18.5" r="1.4" fill="${strokeColor}"/>`;
    case "grid":
      return `<rect x="12.5" y="12.5" width="11" height="11" rx="1.5" fill="none" stroke="${strokeColor}" stroke-width="1.5"/><path d="M18 12.5v11M12.5 18h11" stroke="${strokeColor}" stroke-width="1.4"/>`;
    case "spark":
      return `<path d="M18 11.5l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="none" stroke="${strokeColor}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case "wing":
      return `<path d="M12 22c3-5.5 7-8.5 12-9.5-1.5 3-3.5 5-6.5 6l2.5 2-4.5.5z" fill="none" stroke="${strokeColor}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case "gem":
      return `<polygon points="15,12.5 21,12.5 24,16.5 18,23.5 12,16.5" fill="none" stroke="${strokeColor}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case "bolt":
      return `<polygon points="19,11.5 13.5,18.5 17.5,18.5 16.5,24 22.5,16.5 18.5,16.5" fill="none" stroke="${strokeColor}" stroke-width="1.5" stroke-linejoin="round"/>`;
    case "compass":
    default:
      return `<circle cx="18" cy="18" r="5.5" fill="none" stroke="${strokeColor}" stroke-width="1.5"/><polygon points="18,14 19.6,18 18,22 16.4,18" fill="${strokeColor}"/>`;
  }
}

let svgUidCounter = 0;

function renderBadgeElements(badge: Badge, gid: string): string {
  const key = badge.tier ?? "locked";
  const pal = TIER_PALETTES[key];
  const progressText = badge.nextThreshold !== null ? `${badge.value}/${badge.nextThreshold}` : `${badge.value}`;
  const iconStroke = badge.earned ? "#ffffff" : "#8b949e";
  const nameFill = badge.earned ? "#e6edf3" : "#8b949e";
  const opacity = badge.earned ? "1" : "0.78";

  return `<g opacity="${opacity}">
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.gradTop}"/>
        <stop offset="100%" stop-color="${pal.gradBot}"/>
      </linearGradient>
    </defs>
    <rect x="0.75" y="0.75" width="154.5" height="38.5" rx="8" fill="${pal.cardBg}" stroke="${pal.border}" stroke-width="1.2"/>
    <path d="M18 6.5 L29 10.5 V19.5 C29 25.5 24.3 30 18 32.5 C11.7 30 7 25.5 7 19.5 V10.5 Z" fill="url(#${gid})" stroke="${pal.border}" stroke-width="1"/>
    ${renderIconPath(badge.icon, iconStroke)}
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="22" viewBox="6 5 24 29" style="vertical-align:middle;" role="img" aria-label="${escHtml(titleText)}"><title>${escHtml(titleText)}</title><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${pal.gradTop}"/><stop offset="100%" stop-color="${pal.gradBot}"/></linearGradient></defs><path d="M18 6.5 L29 10.5 V19.5 C29 25.5 24.3 30 18 32.5 C11.7 30 7 25.5 7 19.5 V10.5 Z" fill="url(#${gid})" stroke="${pal.border}" stroke-width="1.2"/>${renderIconPath(badge.icon, "#ffffff")}</svg>`;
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

  const badgeTiles = earned.slice(0, 9).map((b, idx) => {
    const col = idx % 5;
    const row = Math.floor(idx / 5);
    const x = 32 + col * 148;
    const y = 266 + row * 44;
    const gid = `ogb-${idx}-${escHtml(b.id)}`;
    return `<g transform="translate(${x}, ${y}) scale(0.9)">${renderBadgeElements(b, gid)}</g>`;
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
  <text x="192" y="36" font-family="${fontBody}" font-size="12.5" fill="#94a3b8">Verified Combinatorial &amp; Optimization Frontier</text>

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
  <text x="68" y="54" font-family="${fontBody}" font-size="11.5" fill="#94a3b8">Verified Combinatorial &amp; Optimization Arena Telemetry</text>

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
