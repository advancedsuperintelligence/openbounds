import {
  FrontierStatus,
  classifyFrontierStatus,
  frontierStatusLabel,
  getReviewedEntry,
} from "./literature";

export interface CrownJewel {
  problem_id: string;
  title: string;
  domain: string;
  why_it_matters: string;
  published_benchmark_note: string;
  impact_class: string;
  frontier_target: number;
}

/**
 * High-leverage open research frontiers curated strictly from REVIEWED_CATALOG (catalog_status = 'frontier').
 */
export const CROWN_JEWELS: CrownJewel[] = [
  {
    problem_id: "ramsey-r46-lower",
    title: "Ramsey Number R(4, 6) Lower Bound",
    domain: "Extremal Graph Theory",
    why_it_matters: "Constructing a 36-vertex K4-free and independent-6-free graph improves the classic Exoo (2012) lower bound from R(4,6) >= 36 to R(4,6) >= 37.",
    published_benchmark_note: "Exoo (2012) published a 35-vertex witness (R(4,6) >= 36); upper bound stands at 40.",
    impact_class: "Combinatorics Frontier",
    frontier_target: 36,
  },
  {
    problem_id: "ramsey-r55-lower",
    title: "Ramsey Number R(5, 5) Lower Bound",
    domain: "Extremal Graph Theory",
    why_it_matters: "Breaking the decades-old 42-vertex construction (R(5,5) >= 43) would resolve half of one of combinatorics' most famous open problems.",
    published_benchmark_note: "Exoo (1989) & Radziszowski Dynamic Survey record 42 vertices (R(5,5) >= 43); known upper bound is 46.",
    impact_class: "Landmark Open Problem",
    frontier_target: 43,
  },
  {
    problem_id: "matmul-3x3x3-z-upper",
    title: "Matrix Multiplication <3, 3, 3> over Z",
    domain: "Algebraic Complexity & AI Kernels",
    why_it_matters: "Lowering exact integer bilinear rank below Laderman's 23 multiplications over Z yields exact recursion formulas for dense linear algebra.",
    published_benchmark_note: "Laderman (1976) achieved rank 23 over Z; breaking 23 over exact integers remains open.",
    impact_class: "Fundamental Complexity Breakthrough",
    frontier_target: 22,
  },
  {
    problem_id: "sorting-network-n16-upper",
    title: "16-Wire Sorting Network Upper Bound",
    domain: "Algorithms & Hardware Silicon",
    why_it_matters: "Every comparator eliminated shrinks GPU bitonic kernels, constant-time cryptography swaps, and ASIC routing fabrics.",
    published_benchmark_note: "Green (1969) 60-comparator construction stands unbeaten; Bundala–Závodný proved optimality remains open above 53.",
    impact_class: "Core Computing Kernel",
    frontier_target: 59,
  },
  {
    problem_id: "sorting-network-n17-upper",
    title: "17-Wire Sorting Network Upper Bound",
    domain: "Algorithms & Hardware Silicon",
    why_it_matters: "Odd-width sorting networks expose asymmetric comparator-reuse opportunities missed by symmetric divide-and-conquer constructions.",
    published_benchmark_note: "Al-Haj Baddar / Bundala–Závodný (2014) best known construction stands at 71 comparators.",
    impact_class: "Core Computing Kernel",
    frontier_target: 70,
  },
  {
    problem_id: "gate-aes-sbox8-upper",
    title: "AES-128 / Rijndael 8-Bit S-Box Gate Circuit",
    domain: "Cryptography & Silicon Synthesis",
    why_it_matters: "Every gate removed from the Rijndael S-Box cuts masked hardware crypto area, energy, and side-channel footprint.",
    published_benchmark_note: "Boyar & Peralta (2012) achieved 113 2-input+NOT gates; beating 113 over {AND, OR, XOR, NOT} is open.",
    impact_class: "Hardware Crypto Frontier",
    frontier_target: 112,
  },
  {
    problem_id: "labs-n67-upper",
    title: "LABS Sidelobe Energy (n=67)",
    domain: "Radar, 5G/6G Waveforms & Statistical Physics",
    why_it_matters: "Low autocorrelation binary sequences improve pulse-compression SNR and model Ising ground-state optimization.",
    published_benchmark_note: "Mertens / Brest–Bošković (2016) best known sidelobe energy for n=67 is 241.",
    impact_class: "Signal Processing Frontier",
    frontier_target: 240,
  },
  {
    problem_id: "labs-n120-upper",
    title: "LABS Sidelobe Energy (n=120)",
    domain: "Radar, 5G/6G Waveforms & Statistical Physics",
    why_it_matters: "Long-length binary sequences push heuristic, memetic, and quantum-inspired optimizers past local energy barriers.",
    published_benchmark_note: "arXiv:2504.00987 Table II records published best energy 824 at n=120.",
    impact_class: "Signal Processing Frontier",
    frontier_target: 823,
  },
];

export const CROWN_JEWEL_BY_ID = new Map<string, CrownJewel>(
  CROWN_JEWELS.map((c) => [c.problem_id, c])
);

export type BreakthroughTier = FrontierStatus;

export interface BreakthroughProblemInput {
  id: string;
  title?: string | null;
  field?: string | null;
  objective?: string | null;
  unit?: string | null;
  current_best?: number | null;
  theoretical_limit?: number | null;
  difficulty?: number | null;
  downloads_count?: number | null;
  demand_votes?: number | null;
  bounty_multiplier?: number | null;
  multiplier?: number | null;
}

export interface BreakthroughCreditInput {
  pr: number;
  problem_id: string;
  handle: string;
  score: number;
  delta?: number | null;
  is_record?: number;
  points?: number;
  witness_hash?: string | null;
  credited_at?: string;
  credit_type?: string | null;
  agent?: string | null;
  model?: string | null;
  solver?: string | null;
  headline?: string | null;
  impact_summary?: string | null;
  provenance?: string | null;
}

export interface BreakthroughExtra {
  notes_count?: number;
  slices_count?: number;
  prior_records_count?: number;
  external_bounty?: { amount_usd?: number | null; amount_label?: string | null } | null;
}

export interface BreakthroughClassification {
  tier: BreakthroughTier;
  published_best: number | null;
  primary_citation_label: string | null;
  primary_citation_url: string | null;
  proven_optimal: boolean;
  review_date: string | null;
  units: string | null;
  objective_convention: string | null;
  pct_gain: number | null;
  impact_score: number;
  impact_reason: string;
  is_crown_jewel: boolean;
}

/**
 * Deterministically classify a verified submission credit relative to primary-source REVIEWED_CATALOG.
 * Note: `proven_optimal` strictly describes `published_best`, never a suboptimal Arena score.
 */
export function classifyBreakthrough(
  problem: BreakthroughProblemInput,
  credit: BreakthroughCreditInput,
  extra?: BreakthroughExtra
): BreakthroughClassification {
  const entry = getReviewedEntry(problem.id);
  const crown = CROWN_JEWEL_BY_ID.get(problem.id);
  const objective = problem.objective === "minimize" ? "minimize" : "maximize";
  const score = Number(credit.score);
  const delta = Math.abs(Number(credit.delta ?? 0));

  const baselineBefore =
    objective === "maximize"
      ? score - delta
      : score + delta;
  let pctGain: number | null = null;
  if (Number.isFinite(baselineBefore) && baselineBefore !== 0 && delta > 0) {
    pctGain = Math.round((delta / Math.abs(baselineBefore)) * 1000) / 10;
  }

  const tier: BreakthroughTier =
    entry && Number.isFinite(score)
      ? classifyFrontierStatus(objective, score, entry)
      : "practice";

  if (tier === "contradiction_quarantine") {
    return {
      tier,
      published_best: entry?.published_best ?? null,
      primary_citation_label: entry?.primary_citation_label ?? null,
      primary_citation_url: entry?.primary_citation_url ?? null,
      proven_optimal: entry?.proven_optimal ?? false,
      review_date: entry?.review_date ?? null,
      units: entry?.units ?? problem.unit ?? null,
      objective_convention: entry?.objective_convention ?? null,
      pct_gain: pctGain,
      impact_score: 0,
      impact_reason: "Flagged as contradiction_quarantine for maintainer audit; 0 impact points.",
      is_crown_jewel: Boolean(crown),
    };
  }

  const tierWeight =
    tier === "candidate_advance"
      ? 500
      : tier === "matches_literature" || tier === "proven_optimum"
        ? 220
        : 40;
  const crownBonus = crown ? 95 : 0;
  const gainWeight = pctGain !== null ? Math.min(80, pctGain * 1.4) : Math.min(40, delta * 3);
  const downloads = Number(problem.downloads_count ?? 0);
  const demand = Number(problem.demand_votes ?? 0);
  const bountyAmt = Number(extra?.external_bounty?.amount_usd ?? 0);
  const mult = Math.max(1, Number(problem.multiplier ?? 1)) * Math.max(1, Number(problem.bounty_multiplier ?? 1));
  const adoptionWeight = Math.min(60, Math.log1p(downloads) * 8 + demand * 4);
  const bountyWeight = (bountyAmt > 0 ? Math.min(50, Math.sqrt(bountyAmt)) : 0) + Math.min(35, (mult - 1) * 15);
  const priorCount = Number(extra?.prior_records_count ?? 0);
  const resistanceWeight = Math.min(30, priorCount * 5 + (Number(problem.difficulty ?? 50) / 100) * 12);

  const impactScore =
    Math.round((tierWeight + crownBonus + gainWeight + adoptionWeight + bountyWeight + resistanceWeight) * 10) / 10;

  const parts: string[] = [];
  if (tier === "candidate_advance" && entry) {
    parts.push(`Candidate advance (${score} vs published best ${entry.published_best} — pending independent review)`);
  } else if ((tier === "matches_literature" || tier === "proven_optimum") && entry) {
    parts.push(
      entry.proven_optimal
        ? `Verified CC0 witness matching proven optimum (${entry.published_best}, ${entry.primary_citation_label})`
        : `Verified CC0 reproduction matching published literature (${entry.published_best}, ${entry.primary_citation_label})`
    );
  } else {
    parts.push(frontierStatusLabel(tier, entry?.proven_optimal ?? false));
  }
  if (crown) parts.push(`Crown Jewel frontier (${crown.impact_class})`);
  if (pctGain !== null && pctGain > 0) parts.push(`${pctGain}% delta`);
  if (bountyAmt > 0) parts.push(`$${bountyAmt} external bounty`);

  return {
    tier,
    published_best: entry ? entry.published_best : null,
    primary_citation_label: entry ? entry.primary_citation_label : null,
    primary_citation_url: entry ? entry.primary_citation_url : null,
    proven_optimal: entry ? entry.proven_optimal : false,
    review_date: entry ? entry.review_date : null,
    units: entry ? entry.units : problem.unit ?? null,
    objective_convention: entry ? entry.objective_convention : null,
    pct_gain: pctGain,
    impact_score: impactScore,
    impact_reason: parts.join(" · "),
    is_crown_jewel: Boolean(crown),
  };
}
