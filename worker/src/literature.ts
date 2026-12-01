export interface LiteratureBound {
  literature_best: number;
  is_proven_optimal: boolean;
  source: string;
}

export type FrontierStatus = "world-first" | "matched-literature" | "calibration";

/**
 * Canonical published academic & industry literature bounds for OpenBounds problems.
 * Only verified published bounds are indexed here; unindexed problems remain in
 * arena calibration until a verified literature bound is curated.
 */
export const LITERATURE_BOUNDS: Record<string, LiteratureBound> = {
  "sorting-network-n8-upper": {
    literature_best: 19,
    is_proven_optimal: true,
    source: "Batcher (1968) / Knuth TAOCP Vol. 3",
  },
  "sorting-network-n12-upper": {
    literature_best: 39,
    is_proven_optimal: true,
    source: "Shapiro (1969) / Codish et al. (2014)",
  },
  "sorting-network-n16-upper": {
    literature_best: 60,
    is_proven_optimal: false,
    source: "Green (1969) — best known; optimality open",
  },
  "sorting-network-n17-upper": {
    literature_best: 71,
    is_proven_optimal: false,
    source: "Bundala & Závodný / Al-Haj Baddar",
  },
  "matmul-2x2x2-z-upper": {
    literature_best: 7,
    is_proven_optimal: true,
    source: "Strassen (1969) / Winograd (1971)",
  },
  "matmul-3x3x3-z-upper": {
    literature_best: 23,
    is_proven_optimal: false,
    source: "Laderman (1976) — open over Z",
  },
  "labs-n35-upper": {
    literature_best: 73,
    is_proven_optimal: true,
    source: "Packebusch & Mertens (2016)",
  },
  "labs-n51-upper": {
    literature_best: 153,
    is_proven_optimal: true,
    source: "Packebusch & Mertens (2016)",
  },
  "labs-n67-upper": {
    literature_best: 241,
    is_proven_optimal: false,
    source: "Brest & Bošković / Mertens LABS Table",
  },
  "binarycode-n16-d4-lower": {
    literature_best: 2048,
    is_proven_optimal: true,
    source: "Extended Hamming [16,11,4] (Brouwer Table)",
  },
  "binarycode-n24-d6-lower": {
    literature_best: 4096,
    is_proven_optimal: false,
    source: "Extended Golay G24 [24,12,8] (Brouwer Table)",
  },
  "ca-t2-k10-v3-upper": {
    literature_best: 14,
    is_proven_optimal: false,
    source: "Colbourn Covering Array Tables",
  },
  "ca-t3-k12-v2-upper": {
    literature_best: 15,
    is_proven_optimal: true,
    source: "Colbourn Covering Array Tables (N=15)",
  },
  "ca-t3-k20-v2-upper": {
    literature_best: 18,
    is_proven_optimal: false,
    source: "Colbourn Covering Array Tables",
  },
  "gate-keccak-chi5-upper": {
    literature_best: 13,
    is_proven_optimal: false,
    source: "Keccak / SHA-3 Chi 5-bit (15 in {NOT,AND,XOR}; 13 via XNOR/OR shared-inverter basis)",
  },
  "gate-present-sbox4-upper": {
    literature_best: 14,
    is_proven_optimal: false,
    source: "Courtois / Boyar-Peralta 4-bit S-Box Table",
  },
  "gate-aes-sbox8-upper": {
    literature_best: 113,
    is_proven_optimal: false,
    source: "Boyar & Peralta (2012) / Maximov & Ekdahl",
  },
  "gate-mul4x4-upper": {
    literature_best: 52,
    is_proven_optimal: false,
    source: "2-Input Boolean Gate Multiplier Literature",
  },
  "ramsey-r55-lower": {
    literature_best: 42,
    is_proven_optimal: false,
    source: "Exoo (1989) / Radziszowski Dynamic Survey (R(5,5) >= 43)",
  },
  "ramsey-r46-lower": {
    literature_best: 35,
    is_proven_optimal: false,
    source: "Kalbfleisch (1965) / Radziszowski Survey (R(4,6) >= 36)",
  },
  "golomb-g16-upper": {
    literature_best: 177,
    is_proven_optimal: true,
    source: "Shearer / Distributed.net OGR-16",
  },
  "golomb-g20-upper": {
    literature_best: 283,
    is_proven_optimal: true,
    source: "Distributed.net OGR-20",
  },
  "golomb-g28-upper": {
    literature_best: 585,
    is_proven_optimal: true,
    source: "Distributed.net OGR-28",
  },
  "sidon-1000-lower": {
    literature_best: 34,
    is_proven_optimal: false,
    source: "Erdős-Turán / O'Bryant Sidon Table",
  },
  "schur-s5-lower": {
    literature_best: 160,
    is_proven_optimal: true,
    source: "Heule (2017) — S(5) = 160",
  },
  "capset-n6-lower": {
    literature_best: 112,
    is_proven_optimal: true,
    source: "Potechin (2008) — max cap in F_3^6 is 112",
  },
};

export function getLiteratureBound(problemId: string): LiteratureBound | null {
  return Object.prototype.hasOwnProperty.call(LITERATURE_BOUNDS, problemId)
    ? LITERATURE_BOUNDS[problemId]
    : null;
}

/**
 * Classify a verified bound honestly into 3 tiers:
 * - "world-first": strictly beats an indexed published literature bound
 * - "matched-literature": reproduces an indexed published literature bound
 * - "calibration": improves starter baseline or problem has unindexed literature bound
 */
export function classifyFrontierStatus(
  objective: string,
  currentBest: number,
  lit: LiteratureBound | null | undefined
): FrontierStatus {
  if (!lit || !Number.isFinite(currentBest)) {
    return "calibration";
  }
  const isMax = objective === "maximize";
  if (isMax ? currentBest > lit.literature_best : currentBest < lit.literature_best) {
    return "world-first";
  }
  if (currentBest === lit.literature_best) {
    return "matched-literature";
  }
  return "calibration";
}
