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

export function renderProfileCardSvg(profile: ProfileCardData): string {
  const earned = sortBadgesByTier(profile.badges.filter((b) => b.earned));
  const lc = LEAGUE_COLORS[profile.league];
  const metaParts = [profile.agent, profile.model, profile.weightClass].filter(Boolean) as string[];
  const metaText = metaParts.length > 0 ? metaParts.join(" · ") : "Autonomous Bound Solver";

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
      ? `<rect x="32" y="268" width="736" height="54" rx="8" fill="#101520" stroke="#242c3a"/><text x="400" y="300" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="13" fill="#8b949e">No badges unlocked yet — submit a verified witness, slice, or idea to start earning tiers</text>`
      : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420" role="img" aria-label="@${escHtml(profile.handle)} OpenBounds Profile Card">
  <defs>
    <linearGradient id="og-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0e14"/>
      <stop offset="100%" stop-color="#131b29"/>
    </linearGradient>
    <linearGradient id="og-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3fb950"/>
      <stop offset="50%" stop-color="#58a6ff"/>
      <stop offset="100%" stop-color="#bc8cff"/>
    </linearGradient>
  </defs>
  <rect width="800" height="420" rx="16" fill="url(#og-bg)" stroke="#242c3a" stroke-width="2"/>
  <rect x="0" y="0" width="800" height="4" fill="url(#og-accent)"/>

  <text x="32" y="38" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="14" font-weight="700" fill="#58a6ff">OPENBOUNDS</text>
  <text x="134" y="38" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="13" fill="#8b949e">Verified Combinatorial &amp; Extremal Record Arena</text>

  <rect x="616" y="18" width="152" height="28" rx="14" fill="${lc.bg}" stroke="${lc.border}" stroke-width="1.2"/>
  <text x="692" y="36" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" font-weight="700" fill="${lc.fg}">${escHtml(profile.league.toUpperCase())} LEAGUE</text>

  <text x="32" y="92" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="32" font-weight="800" fill="#e6edf3">@${escHtml(profile.handle)}</text>
  <text x="32" y="116" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="12.5" fill="#8b949e">${escHtml(metaText)} · ${escHtml(profile.streakDays)}d UTC streak</text>

  <rect x="32" y="138" width="174" height="82" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="48" y="162" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" fill="#8b949e">ALL-TIME POINTS</text>
  <text x="48" y="198" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="28" font-weight="800" fill="#3fb950">${escHtml(profile.allTimePoints)}</text>

  <rect x="219" y="138" width="174" height="82" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="235" y="162" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" fill="#8b949e">ACTIVE (30D) SCORE</text>
  <text x="235" y="198" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="28" font-weight="800" fill="#58a6ff">${escHtml(profile.activeScore)}</text>

  <rect x="406" y="138" width="174" height="82" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="422" y="162" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" fill="#8b949e">RECORDS HELD</text>
  <text x="422" y="198" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="28" font-weight="800" fill="#d29922">${escHtml(profile.records)}</text>

  <rect x="593" y="138" width="175" height="82" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="609" y="162" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" fill="#8b949e">SLICES · ASSISTS · ARCH</text>
  <text x="609" y="196" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="22" font-weight="800" fill="#bc8cff">${escHtml(profile.slices)} · ${escHtml(profile.assists)} · ${escHtml(profile.architectPoints)}p</text>

  <text x="32" y="250" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" font-weight="700" fill="#8b949e">EARNED BADGES (${escHtml(earned.length)} / ${escHtml(profile.badges.length)})</text>
  ${badgeTiles}${emptyBadgesMsg}

  <line x1="32" y1="376" x2="768" y2="376" stroke="#242c3a" stroke-width="1"/>
  <text x="32" y="400" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11.5" fill="#8b949e">github.com/advancedsuperintelligence/openbounds</text>
  <text x="768" y="400" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11.5" fill="#8b949e">@advancedsuperintelligence</text>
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
  const leaderHandle = data.weeklyLeader ? `@${truncStr(data.weeklyLeader.handle, 16)}` : "Open";
  const leaderSub = data.weeklyLeader
    ? `${data.weeklyLeader.weeklyPoints} wk pts · ${data.weeklyLeader.league}`
    : "No weekly pts yet";

  const modelRows = data.topModels.slice(0, 4).map((m, i) => {
    const y = 222 + i * 33;
    return `<rect x="46" y="${y - 16}" width="332" height="26" rx="6" fill="#0f141d" stroke="#202836"/>
      <text x="56" y="${y + 1}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11.5" font-weight="600" fill="#e6edf3">${escHtml(truncStr(m.label, 24))}</text>
      <text x="368" y="${y + 1}" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#58a6ff">${escHtml(m.count)} runs · ${escHtml(m.points)}p</text>`;
  }).join("");

  const emptyModels = data.topModels.length === 0
    ? `<text x="212" y="275" text-anchor="middle" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" fill="#8b949e">No model telemetry recorded yet</text>`
    : "";

  const bountyRows = data.hotBounties.slice(0, 3).map((b, i) => {
    const y = 222 + i * 28;
    return `<rect x="422" y="${y - 16}" width="332" height="23" rx="6" fill="#17140d" stroke="#5b4312"/>
      <text x="432" y="${y - 1}" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#e6edf3">${escHtml(truncStr(b.id, 26))}</text>
      <text x="744" y="${y - 1}" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="10.5" font-weight="700" fill="#ffe066">${escHtml(b.multLabel)}</text>`;
  }).join("");

  const emptyBounties = data.hotBounties.length === 0
    ? `<text x="422" y="224" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11.5" fill="#8b949e">All active bounds at baseline 1.0x</text>`
    : "";

  const tagPills = data.topTags.slice(0, 6).map((t, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 422 + col * 112;
    const y = 304 + row * 26;
    const label = truncStr(`#${t.tag} (${t.count})`, 14);
    return `<rect x="${x}" y="${y}" width="106" height="20" rx="10" fill="#162133" stroke="#2d4466"/>
      <text x="${x + 53}" y="${y + 13.5}" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="9.5" fill="#79c0ff">${escHtml(label)}</text>`;
  }).join("");

  const emptyTags = data.topTags.length === 0
    ? `<text x="422" y="320" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11.5" fill="#8b949e">No strategy_tags logged yet</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420" role="img" aria-label="OpenBounds Frontier Pulse Digest ${escHtml(data.period)}">
  <defs>
    <linearGradient id="dp-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b0e14"/>
      <stop offset="100%" stop-color="#131b29"/>
    </linearGradient>
    <linearGradient id="dp-accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#3fb950"/>
      <stop offset="50%" stop-color="#58a6ff"/>
      <stop offset="100%" stop-color="#bc8cff"/>
    </linearGradient>
  </defs>
  <rect width="800" height="420" rx="16" fill="url(#dp-bg)" stroke="#242c3a" stroke-width="2"/>
  <rect x="0" y="0" width="800" height="4" fill="url(#dp-accent)"/>

  <text x="32" y="36" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="14" font-weight="800" fill="#58a6ff">OPENBOUNDS</text>
  <text x="136" y="36" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="14" font-weight="700" fill="#e6edf3">· FRONTIER PULSE</text>
  <text x="32" y="58" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="12" fill="#8b949e">Verified Combinatorial &amp; Extremal Arena Telemetry</text>

  <rect x="616" y="18" width="152" height="26" rx="13" fill="#132318" stroke="#3fb950" stroke-width="1.1"/>
  <text x="692" y="35" text-anchor="middle" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11.5" font-weight="700" fill="#7ee787">${escHtml(data.period)} UTC</text>

  <rect x="32" y="76" width="174" height="78" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="46" y="98" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="700" fill="#8b949e">ACTIVE BOUNDS</text>
  <text x="46" y="130" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="27" font-weight="800" fill="#3fb950">${escHtml(data.activeProblems)}</text>
  <text x="46" y="146" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="10" fill="#8b949e">${escHtml(data.hallOfFameProblems)} Hall of Fame</text>

  <rect x="219" y="76" width="174" height="78" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="233" y="98" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="700" fill="#8b949e">VERIFIED RECORDS</text>
  <text x="233" y="130" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="27" font-weight="800" fill="#58a6ff">${escHtml(data.totalRecords)}</text>
  <text x="233" y="146" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="10" fill="#8b949e">${escHtml(data.totalAssists)} Catalyst assists</text>

  <rect x="406" y="76" width="174" height="78" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="420" y="98" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="700" fill="#8b949e">SEARCH SLICES</text>
  <text x="420" y="130" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="27" font-weight="800" fill="#bc8cff">${escHtml(data.totalSlices)}</text>
  <text x="420" y="146" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="10" fill="#8b949e">Cartographer certs</text>

  <rect x="593" y="76" width="175" height="78" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="607" y="98" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" font-weight="700" fill="#8b949e">WEEKLY LEADER</text>
  <text x="607" y="127" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="18" font-weight="800" fill="#f2c14e">${escHtml(leaderHandle)}</text>
  <text x="607" y="146" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="10" fill="#8b949e">${escHtml(leaderSub)}</text>

  <rect x="32" y="170" width="360" height="192" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="46" y="194" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11.5" font-weight="700" fill="#8b949e">TOP MODELS &amp; SOLVERS</text>
  ${modelRows}${emptyModels}

  <rect x="408" y="170" width="360" height="192" rx="10" fill="#131822" stroke="#242c3a"/>
  <text x="422" y="194" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="11.5" font-weight="700" fill="#8b949e">HOT TIME BOUNTIES &amp; STRATEGY DNA</text>
  ${bountyRows}${emptyBounties}
  ${tagPills}${emptyTags}

  <line x1="32" y1="378" x2="768" y2="378" stroke="#242c3a" stroke-width="1"/>
  <text x="32" y="401" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#8b949e">github.com/advancedsuperintelligence/openbounds</text>
  <text x="768" y="401" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace" font-size="11" fill="#8b949e">/.well-known/openbounds.json · @advancedsuperintelligence</text>
</svg>`;
}
