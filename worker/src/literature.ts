export type CatalogStatus = "frontier" | "solved" | "quarantined";

export type FrontierStatus =
  | "practice"
  | "matches_literature"
  | "proven_optimum"
  | "candidate_advance"
  | "contradiction_quarantine";

export type CreditType =
  | "candidate_advance"
  | "reproduction"
  | "practice"
  | "contradiction_quarantine"
  | "legacy_calibration"
  | "record"
  | "tie"
  | "near_miss"
  | "submission"
  | "curator";

export interface ReviewedEntry {
  catalog_status: "frontier" | "solved";
  published_best: number;
  proven_optimal: boolean;
  primary_citation_label: string;
  primary_citation_url: string;
  review_date: string;
  units: string;
  objective_convention: string;
}

/**
 * Timestamp of the prelaunch evidence-backed rebuild and user points/badges reset.
 * Historical witnesses prior to this cutoff remain readable via /api/witnesses/:hash,
 * and prior credits are preserved internally with credit_type = 'legacy_calibration'.
 */
export const REBUILD_EPOCH = "2026-12-01T16:20:00.000Z";

/**
 * Canonical fail-closed allowlist of primary-source audited problems.
 * ONLY problems in REVIEWED_CATALOG may appear on public discovery surfaces,
 * leaderboards, priority queues, or submission endpoints.
 * Every other row in D1 `problems` MUST remain `catalog_status = 'quarantined'`.
 */
export const REVIEWED_CATALOG: Record<string, ReviewedEntry> = {
  // ── Open Frontier (12 primary-source audited open problems) ───────────────────
  "ramsey-r46-lower": {
    catalog_status: "frontier",
    published_best: 35,
    proven_optimal: false,
    primary_citation_label: "Exoo (2012) — On the Ramsey Number R(4,6)",
    primary_citation_url: "https://www.combinatorics.org/ojs/index.php/eljc/article/download/v19i1p66/pdf/",
    review_date: "2026-12-01",
    units: "vertices (R(4,6) >= v+1)",
    objective_convention: "35-vertex witness establishes R(4,6) >= 36; a valid 36-vertex witness advances R(4,6) >= 37",
  },
  "ramsey-r55-lower": {
    catalog_status: "frontier",
    published_best: 42,
    proven_optimal: false,
    primary_citation_label: "Exoo (1989) / Radziszowski Dynamic Survey DS1",
    primary_citation_url: "https://www.combinatorics.org/ojs/index.php/eljc/article/view/DS1",
    review_date: "2026-12-01",
    units: "vertices (R(5,5) >= v+1)",
    objective_convention: "42-vertex witness establishes R(5,5) >= 43; a valid 43-vertex witness advances R(5,5) >= 44",
  },
  "sidon-5000-lower": {
    catalog_status: "frontier",
    published_best: 75,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (diameter 4,982 -> 75 in 1..5,000)",
    primary_citation_url: "https://cube20.org/golomb/golomb-all-00.zip",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..5000}; a valid 76-element subset advances the lower bound",
  },
  "labs-n120-upper": {
    catalog_status: "frontier",
    published_best: 824,
    proven_optimal: false,
    primary_citation_label: "arXiv:2504.00987 Table II",
    primary_citation_url: "https://arxiv.org/pdf/2504.00987#page=8",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^120",
  },
  "labs-n67-upper": {
    catalog_status: "frontier",
    published_best: 241,
    proven_optimal: false,
    primary_citation_label: "Mertens / Brest–Bošković (2016) LABS Tables",
    primary_citation_url: "https://doi.org/10.1007/s10898-016-0474-9",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^67",
  },
  "matmul-3x3x3-z-upper": {
    catalog_status: "frontier",
    published_best: 23,
    proven_optimal: false,
    primary_citation_label: "Laderman (1976)",
    primary_citation_url: "https://doi.org/10.1090/S0002-9904-1976-13988-2",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication count over Z; not a wall-clock runtime measurement",
  },
  "sorting-network-n16-upper": {
    catalog_status: "frontier",
    published_best: 60,
    proven_optimal: false,
    primary_citation_label: "Green (1969) / Knuth TAOCP Vol. 3 / Bundala–Závodný",
    primary_citation_url: "https://arxiv.org/abs/1502.05209",
    review_date: "2026-12-01",
    units: "comparators",
    objective_convention: "Total compare-exchange gates in an oblivious 16-wire sorting network (optimality open)",
  },
  "sorting-network-n17-upper": {
    catalog_status: "frontier",
    published_best: 71,
    proven_optimal: false,
    primary_citation_label: "Al-Haj Baddar / Bundala–Závodný (2014)",
    primary_citation_url: "https://arxiv.org/abs/1405.5754",
    review_date: "2026-12-01",
    units: "comparators",
    objective_convention: "Total compare-exchange gates in an oblivious 17-wire sorting network",
  },
  "gate-aes-sbox8-upper": {
    catalog_status: "frontier",
    published_best: 113,
    proven_optimal: false,
    primary_citation_label: "Boyar & Peralta (2012)",
    primary_citation_url: "https://eprint.iacr.org/2011/332",
    review_date: "2026-12-01",
    units: "2-input+NOT gates",
    objective_convention: "Combinational {AND, OR, XOR, NOT} gate count realizing exact FIPS-197 8-bit AES S-box",
  },
  "ca-t3-k20-v2-upper": {
    catalog_status: "frontier",
    published_best: 18,
    proven_optimal: false,
    primary_citation_label: "Colbourn Covering Array Tables",
    primary_citation_url: "https://www.public.asu.edu/~ccolbou/src/tabby/catable.html",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 20 binary strength-3 covering array",
  },
  "binarycode-n24-d6-lower": {
    catalog_status: "frontier",
    published_best: 4096,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes (Extended Golay G24)",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(24, 6) with minimum Hamming distance >= 6",
  },
  "sidon-1000-lower": {
    catalog_status: "frontier",
    published_best: 34,
    proven_optimal: false,
    primary_citation_label: "O'Bryant (2004) Complete Annotated Bibliography of Sidon Sets",
    primary_citation_url: "https://arxiv.org/abs/math/0407117",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..1000}; a valid 35-element subset advances the lower bound",
  },

  // ── Solved Archive (12 proven-closed optima — NEVER open frontier) ──────────
  "golomb-g24-upper": {
    catalog_status: "solved",
    published_best: 425,
    proven_optimal: true,
    primary_citation_label: "distributed.net OGR-24",
    primary_citation_url: "https://www.distributed.net/Projects",
    review_date: "2026-12-01",
    units: "diameter",
    objective_convention: "Minimum span (length) of a 24-mark Golomb ruler with distinct pairwise differences (proven optimal)",
  },
  "golomb-g28-upper": {
    catalog_status: "solved",
    published_best: 585,
    proven_optimal: true,
    primary_citation_label: "distributed.net OGR-28",
    primary_citation_url: "https://www.distributed.net/Projects",
    review_date: "2026-12-01",
    units: "diameter",
    objective_convention: "Minimum span (length) of a 28-mark Golomb ruler with distinct pairwise differences (proven optimal)",
  },
  "sorting-network-n8-upper": {
    catalog_status: "solved",
    published_best: 19,
    proven_optimal: true,
    primary_citation_label: "Bundala & Závodný / Codish et al. (2015)",
    primary_citation_url: "https://arxiv.org/abs/1502.05209",
    review_date: "2026-12-01",
    units: "comparators",
    objective_convention: "Minimum compare-exchange gates in an oblivious 8-wire sorting network (proven optimal)",
  },
  "sorting-network-n12-upper": {
    catalog_status: "solved",
    published_best: 39,
    proven_optimal: true,
    primary_citation_label: "Codish et al. (2014)",
    primary_citation_url: "https://arxiv.org/abs/1405.5754",
    review_date: "2026-12-01",
    units: "comparators",
    objective_convention: "Minimum compare-exchange gates in an oblivious 12-wire sorting network (proven optimal)",
  },
  "labs-n35-upper": {
    catalog_status: "solved",
    published_best: 73,
    proven_optimal: true,
    primary_citation_label: "Packebusch & Mertens (2016) Table 1",
    primary_citation_url: "https://arxiv.org/pdf/1512.02475#page=12",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^35 (proven optimal: 73)",
  },
  "labs-n51-upper": {
    catalog_status: "solved",
    published_best: 153,
    proven_optimal: true,
    primary_citation_label: "Packebusch & Mertens (2016)",
    primary_citation_url: "https://arxiv.org/pdf/1512.02475",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^51 (proven optimal: 153)",
  },
  "schur-s5-lower": {
    catalog_status: "solved",
    published_best: 160,
    proven_optimal: true,
    primary_citation_label: "Heule (2017) — Schur Number Five",
    primary_citation_url: "https://arxiv.org/abs/1711.08076",
    review_date: "2026-12-01",
    units: "integers (S(5) = 160)",
    objective_convention: "Maximum N partitionable into 5 sum-free subsets of {1..N} (SAT-proven exact optimum: 160)",
  },
  "capset-n6-lower": {
    catalog_status: "solved",
    published_best: 112,
    proven_optimal: true,
    primary_citation_label: "Potechin (2008) — Maximal Caps in AG(6,3)",
    primary_citation_url: "https://doi.org/10.1016/j.jcta.2007.03.005",
    review_date: "2026-12-01",
    units: "points",
    objective_convention: "Maximum cap size in F_3^6 avoiding 3-term arithmetic progressions (proven exact optimum: 112)",
  },
  "matmul-2x2x2-z-upper": {
    catalog_status: "solved",
    published_best: 7,
    proven_optimal: true,
    primary_citation_label: "Strassen (1969) / Winograd (1971)",
    primary_citation_url: "https://doi.org/10.1007/BF02165411",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Minimum bilinear multiplication count over Z for 2x2 matrix multiplication (proven exact optimum: 7)",
  },
  "binarycode-n16-d4-lower": {
    catalog_status: "solved",
    published_best: 2048,
    proven_optimal: true,
    primary_citation_label: "Brouwer Table (Extended Hamming [16,11,4])",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(16, 4) with minimum Hamming distance >= 4 (proven optimum: 2048)",
  },
  "golomb-g16-upper": {
    catalog_status: "solved",
    published_best: 177,
    proven_optimal: true,
    primary_citation_label: "Shearer / distributed.net OGR-16",
    primary_citation_url: "https://www.distributed.net/Projects",
    review_date: "2026-12-01",
    units: "diameter",
    objective_convention: "Minimum span (length) of a 16-mark Golomb ruler with distinct pairwise differences (proven optimal)",
  },
  "golomb-g20-upper": {
    catalog_status: "solved",
    published_best: 283,
    proven_optimal: true,
    primary_citation_label: "distributed.net OGR-20",
    primary_citation_url: "https://www.distributed.net/Projects",
    review_date: "2026-12-01",
    units: "diameter",
    objective_convention: "Minimum span (length) of a 20-mark Golomb ruler with distinct pairwise differences (proven optimal)",
  },
};

export const REVIEWED_ALL_IDS: readonly string[] = Object.keys(REVIEWED_CATALOG);
export const REVIEWED_FRONTIER_IDS: readonly string[] = REVIEWED_ALL_IDS.filter(
  (id) => REVIEWED_CATALOG[id].catalog_status === "frontier"
);
export const REVIEWED_SOLVED_IDS: readonly string[] = REVIEWED_ALL_IDS.filter(
  (id) => REVIEWED_CATALOG[id].catalog_status === "solved"
);

export function getReviewedEntry(problemId: string): ReviewedEntry | null {
  return Object.prototype.hasOwnProperty.call(REVIEWED_CATALOG, problemId)
    ? REVIEWED_CATALOG[problemId]
    : null;
}

export function isAllowlistedProblem(problemId: string): boolean {
  return getReviewedEntry(problemId) !== null;
}

export function getReviewedIdsByStatus(status: "frontier" | "solved"): readonly string[] {
  return status === "solved" ? REVIEWED_SOLVED_IDS : REVIEWED_FRONTIER_IDS;
}

/**
 * Compute whether score A is strictly better than score B for an objective.
 */
export function isStrictlyBetter(objective: string, candidate: number, reference: number): boolean {
  return objective === "maximize" ? candidate > reference : candidate < reference;
}

/**
 * Diminishing bonus scaling for verified candidate advances over published_best.
 */
export function effectiveCandidateDelta(delta: number): number {
  if (delta <= 10) return delta;
  return 10 + Math.floor(Math.sqrt(delta - 10) * 2);
}

/**
 * Classify a verified Arena witness score relative to the primary-source literature entry.
 * NEVER attaches `proven_optimal` to a suboptimal Arena score.
 */
export function classifyFrontierStatus(
  objective: string,
  verifiedArenaBest: number | null | undefined,
  entry: ReviewedEntry | null
): FrontierStatus {
  if (!entry || verifiedArenaBest === null || verifiedArenaBest === undefined || !Number.isFinite(verifiedArenaBest)) {
    return "practice";
  }
  if (isStrictlyBetter(objective, verifiedArenaBest, entry.published_best)) {
    return entry.proven_optimal ? "contradiction_quarantine" : "candidate_advance";
  }
  if (verifiedArenaBest === entry.published_best) {
    return entry.proven_optimal ? "proven_optimum" : "matches_literature";
  }
  return "practice";
}

export function frontierStatusLabel(status: FrontierStatus, provenOptimal: boolean = false): string {
  switch (status) {
    case "candidate_advance":
      return "Candidate Advance (Pending Review)";
    case "proven_optimum":
      return "Proven Optimum Matched";
    case "matches_literature":
      return "Matches Published Literature";
    case "contradiction_quarantine":
      return "Contradiction Quarantine (Audit Required)";
    case "practice":
    default:
      return provenOptimal ? "Practice (Suboptimal)" : "Practice / Arena Baseline";
  }
}

export interface SubmissionEvaluationInput {
  problemId: string;
  catalogStatus?: string | null;
  objective: string;
  score: number;
  stepPoints: number;
  totalMultiplier: number;
  hasPriorReproductionOnProblem: boolean;
  hasPriorPracticeByHandle: boolean;
}

export interface SubmissionEvaluationResult {
  allowed: boolean;
  httpStatus: number;
  error: string | null;
  frontierStatus: FrontierStatus | null;
  creditType: "candidate_advance" | "reproduction" | "practice" | "contradiction_quarantine" | null;
  isRecord: boolean;
  points: number;
  rawDeltaVsPublished: number;
  shouldPersistWitness: boolean;
  shouldUpdateCredits: boolean;
  message: string;
}

/**
 * Pure server-side point and tier evaluator against REVIEWED_CATALOG.
 * Enforces fail-closed quarantine, contradiction quarantine on proven-optimal bounds,
 * candidate_advance points (500 + diminishing delta bonus), CC0 reproduction awards (50 / 15),
 * and capped practice credits (5 once per handle per problem, 0 on repeat).
 */
export function evaluateSubmissionAgainstCatalog(input: SubmissionEvaluationInput): SubmissionEvaluationResult {
  const entry = getReviewedEntry(input.problemId);
  if (!entry || input.catalogStatus === "quarantined") {
    return {
      allowed: false,
      httpStatus: 403,
      error: "problem_quarantined",
      frontierStatus: null,
      creditType: null,
      isRecord: false,
      points: 0,
      rawDeltaVsPublished: 0,
      shouldPersistWitness: false,
      shouldUpdateCredits: false,
      message: "This problem is quarantined pending primary-source literature review and is not open for public frontier credit.",
    };
  }

  const isMax = input.objective === "maximize";
  const rawDeltaVsPublished = isMax
    ? input.score - entry.published_best
    : entry.published_best - input.score;
  const frontierStatus = classifyFrontierStatus(input.objective, input.score, entry);

  if (frontierStatus === "contradiction_quarantine") {
    return {
      allowed: true,
      httpStatus: 200,
      error: null,
      frontierStatus,
      creditType: "contradiction_quarantine",
      isRecord: false,
      points: 0,
      rawDeltaVsPublished,
      shouldPersistWitness: false,
      shouldUpdateCredits: false,
      message: `Witness score ${input.score} appears to strictly beat proven optimum ${entry.published_best} (${entry.primary_citation_label}). Flagged as contradiction_quarantine with 0 pts for maintainer audit.`,
    };
  }

  if (frontierStatus === "candidate_advance") {
    const effDelta = effectiveCandidateDelta(Math.max(1, rawDeltaVsPublished));
    const bonus = Math.round(effDelta * Math.max(1, input.stepPoints) * Math.max(1, input.totalMultiplier));
    const points = 500 + bonus;
    return {
      allowed: true,
      httpStatus: 201,
      error: null,
      frontierStatus,
      creditType: "candidate_advance",
      isRecord: true,
      points,
      rawDeltaVsPublished,
      shouldPersistWitness: true,
      shouldUpdateCredits: true,
      message: `Verified candidate advance (${input.score} vs published best ${entry.published_best}), pending independent review.`,
    };
  }

  if (frontierStatus === "matches_literature" || frontierStatus === "proven_optimum") {
    const points = input.hasPriorReproductionOnProblem ? 15 : 50;
    return {
      allowed: true,
      httpStatus: 201,
      error: null,
      frontierStatus,
      creditType: "reproduction",
      isRecord: false,
      points,
      rawDeltaVsPublished,
      shouldPersistWitness: true,
      shouldUpdateCredits: true,
      message: entry.proven_optimal
        ? `Verified CC0 reproduction matching proven optimum ${entry.published_best} (${entry.primary_citation_label}).`
        : `Verified CC0 reproduction matching published literature bound ${entry.published_best} (${entry.primary_citation_label}).`,
    };
  }

  // Practice (score strictly worse than published_best)
  const points = input.hasPriorPracticeByHandle ? 0 : 5;
  return {
    allowed: true,
    httpStatus: 201,
    error: null,
    frontierStatus: "practice",
    creditType: "practice",
    isRecord: false,
    points,
    rawDeltaVsPublished,
    shouldPersistWitness: true,
    shouldUpdateCredits: true,
    message: `Verified practice witness (${input.score} vs published best ${entry.published_best}; ${points} pts).`,
  };
}
