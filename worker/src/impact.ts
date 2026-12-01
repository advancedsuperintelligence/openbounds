import { FrontierStatus, classifyFrontierStatus, getLiteratureBound } from "./literature";

export interface CrownJewel {
  problem_id: string;
  title: string;
  domain: string;
  why_it_matters: string;
  published_benchmark_note: string;
  impact_class: "moonshot";
  frontier_target: number;
}

export const CROWN_JEWELS: CrownJewel[] = [
  {
    problem_id: "matmul-3x3x3-z-upper",
    title: "Matrix Multiplication <3, 3, 3> over Z",
    domain: "Computing Algorithms",
    why_it_matters:
      "Every multiplication saved in 3x3 block matrix kernels speeds up AI training, BLAS, and 3D graphics recursively.",
    published_benchmark_note:
      "Laderman (1976) achieved rank 23 over Z; breaking 23 is one of computing's landmark unsolved tensor-rank frontiers.",
    impact_class: "moonshot",
    frontier_target: 22,
  },
  {
    problem_id: "sorting-network-n16-upper",
    title: "16-Wire Sorting Network Size",
    domain: "Computing Algorithms",
    why_it_matters:
      "Branchless 16-input comparator circuits power SIMD/GPU sorting kernels, switch fabrics, and constant-time cryptography.",
    published_benchmark_note:
      "Green (1969) built a 60-comparator 16-wire network; beating 60 has stood open for over 55 years.",
    impact_class: "moonshot",
    frontier_target: 59,
  },
  {
    problem_id: "labs-n67-upper",
    title: "LABS Sidelobe Energy (n=67)",
    domain: "Signal Processing",
    why_it_matters:
      "Lower autocorrelation energy directly sharpens radar/sonar pulse compression and 5G waveform signal-to-noise ratio.",
    published_benchmark_note:
      "Published literature best for n=67 binary sequences stands at energy 241; pushing below 241 advances waveform design.",
    impact_class: "moonshot",
    frontier_target: 240,
  },
  {
    problem_id: "datacenter-n64-d4-upper",
    title: "Datacenter Topology (64 Nodes, Degree 4)",
    domain: "Network & Graph Systems",
    why_it_matters:
      "Minimizing all-pairs hop count in bounded-degree switch fabrics cuts tail latency and energy across AI clusters.",
    published_benchmark_note:
      "Moore-bound lower limit is 5,760 hops; compact degree-4 graphs outperforming classic torus/hypercube layouts remain open.",
    impact_class: "moonshot",
    frontier_target: 6500,
  },
  {
    problem_id: "xor-circuit-n64-s1-upper",
    title: "64-Bit Invertible Linear XOR Circuit",
    domain: "Digital Hardware & Circuits",
    why_it_matters:
      "Fewer XOR gates shrink ASIC silicon area, critical-path delay, and power draw in AES S-boxes and cryptographic linear layers.",
    published_benchmark_note:
      "Dense 64x64 GF(2) linear layers require hundreds of XOR gates; compact straight-line programs push SLP synthesis limits.",
    impact_class: "moonshot",
    frontier_target: 350,
  },
  {
    problem_id: "ca-t3-k100-v2-upper",
    title: "Covering Array CA(N; 3, 100, 2)",
    domain: "Combinatorial Design",
    why_it_matters:
      "Guarantees 100% 3-way interaction coverage across 100 binary avionics, chip, or firmware flags in minimal test runs.",
    published_benchmark_note:
      "Published covering array tables place 3-way binary coverage for k=100 near ~32–36 rows; every row saved cuts hardware QA cost.",
    impact_class: "moonshot",
    frontier_target: 33,
  },
  {
    problem_id: "golomb-g32-upper",
    title: "32-Mark Golomb Ruler",
    domain: "Combinatorial Design",
    why_it_matters:
      "Eliminates redundant baseline spacings in radio astronomy interferometers, phased-array radar, and X-ray crystallography.",
    published_benchmark_note:
      "Exact optimality is proved only up to 28 marks; compact 32-mark rulers near ~784 length remain an active frontier.",
    impact_class: "moonshot",
    frontier_target: 784,
  },
  {
    problem_id: "sidon-50000-lower",
    title: "Maximum Sidon Set in {1..50,000}",
    domain: "Additive Combinatorics",
    why_it_matters:
      "Pairwise-unique sum allocations prevent intermodulation interference across dense wireless and optical wavelength channels.",
    published_benchmark_note:
      "Algebraic constructions reach ~sqrt(N) density (~223); closing the gap toward the ~240 upper bound is open.",
    impact_class: "moonshot",
    frontier_target: 224,
  },
  {
    problem_id: "ramsey-r55-lower",
    title: "Ramsey Number R(5, 5) Lower Bound",
    domain: "Ramsey Theory",
    why_it_matters:
      "Pinpoints the exact threshold of guaranteed structural cliques in large distributed networks and graph-coloring bounds.",
    published_benchmark_note:
      "Exoo (1989) constructed a 42-vertex K5-free coloring (proving R(5,5) >= 43); finding 43+ vertices breaks a 35-year math record.",
    impact_class: "moonshot",
    frontier_target: 43,
  },
  {
    problem_id: "binarycode-n32-d8-lower",
    title: "Binary Error-Correcting Code A(32, 8)",
    domain: "Coding Theory",
    why_it_matters:
      "Packs more distinct codewords into 32-bit blocks with distance 8 (3-bit error correction) for ECC memory and deep-space links.",
    published_benchmark_note:
      "Reed-Muller RM(2,5) achieves 65,536 codewords at distance 8 (LP upper bound 430,185); pushing high-density packs is open.",
    impact_class: "moonshot",
    frontier_target: 65537,
  },
  {
    problem_id: "flowshop-j100-m20-s1-upper",
    title: "Permutation Flow-Shop 100x20 Makespan",
    domain: "Logistics & Operations",
    why_it_matters:
      "Tighter 100-job, 20-machine schedules reduce idle time in semiconductor wafer fabs, automated assembly lines, and batch clusters.",
    published_benchmark_note:
      "Taillard-scale 100x20 instances are gold-standard operations-research benchmarks where every 1% makespan drop boosts throughput.",
    impact_class: "moonshot",
    frontier_target: 6200,
  },
  {
    problem_id: "ternary-psl-n100-w70-upper",
    title: "Ternary PSL Sequence (n=100, weight >= 70)",
    domain: "Signal Processing",
    why_it_matters:
      "Suppressing peak autocorrelation sidelobes in {-1, 0, +1} sequences improves LiDAR target resolution and 5G radar detection.",
    published_benchmark_note:
      "Long ternary waveforms with >=70% active transmit energy seek PSL <= 4 while preserving high duty-cycle power efficiency.",
    impact_class: "moonshot",
    frontier_target: 5,
  },
  {
    problem_id: "gate-aes-sbox8-upper",
    title: "AES-128 / Rijndael 8-Bit S-Box Gate Circuit",
    domain: "Digital Hardware & Circuits",
    why_it_matters:
      "Every logic gate cut from the AES S-Box shrinks silicon area, leakage power, and critical-path cost across billions of CPUs, SSDs, and TLS accelerators.",
    published_benchmark_note:
      "Boyar & Peralta achieved a landmark 113-gate circuit for the 8-bit Rijndael S-Box; breaking 113 gates is a premier hardware synthesis frontier.",
    impact_class: "moonshot",
    frontier_target: 112,
  },
  {
    problem_id: "gate-mul4x4-upper",
    title: "4x4-Bit Hardware Unsigned Multiplier Circuit",
    domain: "Digital Hardware & Circuits",
    why_it_matters:
      "Compact exact 4-bit multipliers form the building blocks of low-precision AI tensor MAC arrays, DSP pipelines, and FPGA LUT logic.",
    published_benchmark_note:
      "Standard Dadda/Wallace tree 4x4 multipliers use ~60-75 two-input gates; pushing below 52 gates via non-standard logic factoring is an open synthesis challenge.",
    impact_class: "moonshot",
    frontier_target: 51,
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
  delta: number;
  is_record: number;
  points: number;
  witness_hash?: string | null;
  credited_at?: string | null;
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
  external_bounty?: {
    amount_label?: string | null;
    sponsor_name?: string | null;
  } | null;
}

export interface BreakthroughClassification {
  tier: BreakthroughTier;
  literature_best: number | null;
  literature_source: string | null;
  is_proven_optimal: boolean | null;
  pct_gain: number | null;
  impact_score: number;
  impact_reason: string;
  is_crown_jewel: boolean;
}

/**
 * Deterministically classify an accepted record into 3 honest tiers:
 * World-First Breakthrough vs. Matched Literature Best vs. Arena Calibration,
 * compute relative percentage gain over the prior baseline, and rank by engineering impact.
 */
export function classifyBreakthrough(
  problem: BreakthroughProblemInput,
  credit: BreakthroughCreditInput,
  extra: BreakthroughExtra = {}
): BreakthroughClassification {
  const objective = problem.objective === "maximize" ? "maximize" : "minimize";
  const score = Number(credit.score);
  const delta = Math.max(0, Number(credit.delta) || 0);

  let pctGain: number | null = null;
  if (Number.isFinite(score) && delta > 0) {
    const prevBest = objective === "maximize" ? score - delta : score + delta;
    if (prevBest > 0) {
      pctGain = Math.round((delta / prevBest) * 1000) / 10;
    }
  }

  const crown = CROWN_JEWEL_BY_ID.get(problem.id);
  const isCrownJewel = Boolean(crown);
  const lit = getLiteratureBound(problem.id);
  const difficulty = Number(problem.difficulty ?? 50) || 50;
  const downloads = Math.max(0, Number(problem.downloads_count ?? 0) || 0);
  const demand = Math.max(0, Number(problem.demand_votes ?? 0) || 0);
  const notesCount = Math.max(0, Number(extra.notes_count ?? 0) || 0);
  const slicesCount = Math.max(0, Number(extra.slices_count ?? 0) || 0);
  const resistanceCount = notesCount + slicesCount;
  const hasExternalBounty = Boolean(extra.external_bounty);
  const bountyMult = Math.max(1, Number(problem.bounty_multiplier ?? 1) || 1);

  const tier: BreakthroughTier =
    credit.is_record === 1 && Number.isFinite(score)
      ? classifyFrontierStatus(objective, score, lit)
      : "calibration";

  const tierWeight = tier === "world-first" ? 500 : tier === "matched-literature" ? 220 : 40;
  const crownBonus = isCrownJewel ? 150 : 0;
  const gainWeight =
    pctGain !== null && pctGain > 0
      ? Math.min(100, pctGain) * 0.35 + Math.log10(1 + pctGain) * 15
      : 0;
  const adoptionWeight = downloads * 18 + demand * 25;
  const bountyWeight = (hasExternalBounty ? 120 : 0) + Math.max(0, (bountyMult - 1) * 20);
  const resistanceWeight = resistanceCount * 15 + Math.max(0, difficulty - 20) * 0.8;

  const impactScore =
    Math.round((tierWeight + crownBonus + gainWeight + adoptionWeight + bountyWeight + resistanceWeight) * 10) / 10;

  const parts: string[] = [];
  if (tier === "world-first" && lit) {
    parts.push(`World-first breakthrough beating published literature bound (${lit.literature_best}; ${lit.source})`);
  } else if (tier === "matched-literature" && lit) {
    parts.push(`Matched published literature best (${lit.literature_best}; ${lit.source}) as verified CC0 blueprint`);
  } else if (lit) {
    parts.push(`Arena calibration toward published literature best (${lit.literature_best}; ${lit.source})`);
  } else {
    parts.push("Arena calibration baseline record (literature bound unindexed)");
  }
  if (pctGain !== null && pctGain > 0) {
    parts.push(`+${pctGain}% gain`);
  }
  if (downloads > 0) {
    parts.push(`${downloads} blueprint export${downloads === 1 ? "" : "s"}`);
  }
  if (demand > 0) {
    parts.push(`${demand} demand vote${demand === 1 ? "" : "s"}`);
  }
  if (resistanceCount > 0) {
    parts.push(`${resistanceCount} research note${resistanceCount === 1 ? "" : "s"}/slice${resistanceCount === 1 ? "" : "s"}`);
  }
  if (hasExternalBounty && extra.external_bounty?.amount_label) {
    parts.push(`bounty ${extra.external_bounty.amount_label}`);
  }
  parts.push(`diff ${Math.round(difficulty)}`);

  return {
    tier,
    literature_best: lit ? lit.literature_best : null,
    literature_source: lit ? lit.source : null,
    is_proven_optimal: lit ? lit.is_proven_optimal : null,
    pct_gain: pctGain,
    impact_score: impactScore,
    impact_reason: parts.join(" · "),
    is_crown_jewel: isCrownJewel,
  };
}
