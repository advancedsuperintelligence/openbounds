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
    primary_citation_label: "Packebusch & Mertens (2016) / git_labs Skew-Optimal Record",
    primary_citation_url: "https://arxiv.org/abs/1512.02475",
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
  "sidon-1000-lower": {
    catalog_status: "frontier",
    published_best: 35,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) — |S| >= 35 in 1..1000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..1000}",
  },
  "binarycode-n17-d4-lower": {
    catalog_status: "frontier",
    published_best: 3072,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(17,4) in [3072, 3276]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(17, 4) in Hamming space {0,1}^17 with minimum distance >= 4",
  },
  "binarycode-n17-d6-lower": {
    catalog_status: "frontier",
    published_best: 260,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(17,6) in [260, 340]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(17, 6) in Hamming space {0,1}^17 with minimum distance >= 6",
  },
  "binarycode-n18-d6-lower": {
    catalog_status: "frontier",
    published_best: 512,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(18,6) in [512, 673]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(18, 6) in Hamming space {0,1}^18 with minimum distance >= 6",
  },
  "binarycode-n19-d6-lower": {
    catalog_status: "frontier",
    published_best: 1024,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(19,6) in [1024, 1237]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(19, 6) in Hamming space {0,1}^19 with minimum distance >= 6",
  },
  "binarycode-n20-d6-lower": {
    catalog_status: "frontier",
    published_best: 2048,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(20,6) in [2048, 2279]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(20, 6) in Hamming space {0,1}^20 with minimum distance >= 6",
  },
  "binarycode-n21-d6-lower": {
    catalog_status: "frontier",
    published_best: 3072,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(21,6) in [3072, 4096]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(21, 6) in Hamming space {0,1}^21 with minimum distance >= 6",
  },
  "binarycode-n21-d10-lower": {
    catalog_status: "frontier",
    published_best: 42,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(21,10) in [42, 47]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(21, 10) in Hamming space {0,1}^21 with minimum distance >= 10",
  },
  "binarycode-n22-d10-lower": {
    catalog_status: "frontier",
    published_best: 64,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(22,10) in [64, 84]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(22, 10) in Hamming space {0,1}^22 with minimum distance >= 10",
  },
  "binarycode-n23-d10-lower": {
    catalog_status: "frontier",
    published_best: 84,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(23,10) in [84, 150]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(23, 10) in Hamming space {0,1}^23 with minimum distance >= 10",
  },
  "binarycode-n24-d10-lower": {
    catalog_status: "frontier",
    published_best: 136,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(24,10) in [136, 268]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(24, 10) in Hamming space {0,1}^24 with minimum distance >= 10",
  },
  "binarycode-n25-d10-lower": {
    catalog_status: "frontier",
    published_best: 196,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(25,10) in [196, 466]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(25, 10) in Hamming space {0,1}^25 with minimum distance >= 10",
  },
  "binarycode-n25-d12-lower": {
    catalog_status: "frontier",
    published_best: 52,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(25,12) in [52, 55]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(25, 12) in Hamming space {0,1}^25 with minimum distance >= 12",
  },
  "binarycode-n26-d10-lower": {
    catalog_status: "frontier",
    published_best: 384,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(26,10) in [384, 836]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(26, 10) in Hamming space {0,1}^26 with minimum distance >= 10",
  },
  "binarycode-n26-d12-lower": {
    catalog_status: "frontier",
    published_best: 65,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(26,12) in [65, 96]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(26, 12) in Hamming space {0,1}^26 with minimum distance >= 12",
  },
  "binarycode-n27-d10-lower": {
    catalog_status: "frontier",
    published_best: 576,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(27,10) in [576, 1585]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(27, 10) in Hamming space {0,1}^27 with minimum distance >= 10",
  },
  "binarycode-n27-d12-lower": {
    catalog_status: "frontier",
    published_best: 128,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes — A(27,12) in [128, 169]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(27, 12) in Hamming space {0,1}^27 with minimum distance >= 12",
  },
  "cwcode-n16-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 109,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(16,6,7) in [109, 122]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(16, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n16-d6-w8-lower": {
    catalog_status: "frontier",
    published_best: 120,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(16,6,8) in [120, 138]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(16, 6, 8) with minimum Hamming distance >= 6",
  },
  "cwcode-n17-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 113,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(17,6,6) in [113, 124]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(17, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n17-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 166,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(17,6,7) in [166, 206]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(17, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n18-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 133,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(18,6,6) in [133, 183]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(18, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n18-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 243,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(18,6,7) in [243, 309]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(18, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n19-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 172,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(19,6,6) in [172, 228]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(19, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n20-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 232,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(20,6,6) in [232, 276]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(20, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n20-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 462,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(20,6,7) in [462, 651]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(20, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n21-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 571,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(21,6,7) in [571, 828]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(21, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n22-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 759,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(22,6,7) in [759, 1100]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(22, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n25-d8-w8-lower": {
    catalog_status: "frontier",
    published_best: 759,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(25,8,8) in [759, 850]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(25, 8, 8) with minimum Hamming distance >= 8",
  },
  "cwcode-n26-d8-w8-lower": {
    catalog_status: "frontier",
    published_best: 763,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(26,8,8) in [763, 1066]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(26, 8, 8) with minimum Hamming distance >= 8",
  },
  "cwcode-n27-d8-w8-lower": {
    catalog_status: "frontier",
    published_best: 780,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table — A(27,8,8) in [780, 1252]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(27, 8, 8) with minimum Hamming distance >= 8",
  },
  "ca-t3-k21-v2-upper": {
    catalog_status: "frontier",
    published_best: 19,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 3, 21, 2) <= 19 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 21 2-ary strength-3 covering array CA(N; 3, 21, 2)",
  },
  "ca-t3-k25-v2-upper": {
    catalog_status: "frontier",
    published_best: 20,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 3, 25, 2) <= 20 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 25 2-ary strength-3 covering array CA(N; 3, 25, 2)",
  },
  "ca-t3-k30-v2-upper": {
    catalog_status: "frontier",
    published_best: 21,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 3, 30, 2) <= 21 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 30 2-ary strength-3 covering array CA(N; 3, 30, 2)",
  },
  "ca-t3-k35-v2-upper": {
    catalog_status: "frontier",
    published_best: 23,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 3, 35, 2) <= 23 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 35 2-ary strength-3 covering array CA(N; 3, 35, 2)",
  },
  "ca-t2-k21-v3-upper": {
    catalog_status: "frontier",
    published_best: 16,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 2, 21, 3) <= 16 (lb 15)",
    primary_citation_url: "https://coveringarraytools.org/t2/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 21 3-ary strength-2 covering array CA(N; 2, 21, 3)",
  },
  "ca-t2-k30-v3-upper": {
    catalog_status: "frontier",
    published_best: 18,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 2, 30, 3) <= 18 (lb 15)",
    primary_citation_url: "https://coveringarraytools.org/t2/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 30 3-ary strength-2 covering array CA(N; 2, 30, 3)",
  },
  "ca-t2-k40-v3-upper": {
    catalog_status: "frontier",
    published_best: 18,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 2, 40, 3) <= 18 (lb 15)",
    primary_citation_url: "https://coveringarraytools.org/t2/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 40 3-ary strength-2 covering array CA(N; 2, 40, 3)",
  },
  "ca-t2-k10-v4-upper": {
    catalog_status: "frontier",
    published_best: 24,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 2, 10, 4) <= 24 (lb 21)",
    primary_citation_url: "https://coveringarraytools.org/t2/v4/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 10 4-ary strength-2 covering array CA(N; 2, 10, 4)",
  },
  "ca-t2-k15-v4-upper": {
    catalog_status: "frontier",
    published_best: 26,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 2, 15, 4) <= 26 (lb 21)",
    primary_citation_url: "https://coveringarraytools.org/t2/v4/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 15 4-ary strength-2 covering array CA(N; 2, 15, 4)",
  },
  "ca-t2-k30-v4-upper": {
    catalog_status: "frontier",
    published_best: 30,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 2, 30, 4) <= 30 (lb 21)",
    primary_citation_url: "https://coveringarraytools.org/t2/v4/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 30 4-ary strength-2 covering array CA(N; 2, 30, 4)",
  },
  "ca-t2-k10-v5-upper": {
    catalog_status: "frontier",
    published_best: 36,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 2, 10, 5) <= 36 (lb 30)",
    primary_citation_url: "https://coveringarraytools.org/t2/v5/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 10 5-ary strength-2 covering array CA(N; 2, 10, 5)",
  },
  "ca-t3-k7-v3-upper": {
    catalog_status: "frontier",
    published_best: 39,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 3, 7, 3) <= 39 (lb 37)",
    primary_citation_url: "https://coveringarraytools.org/t3/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 7 3-ary strength-3 covering array CA(N; 3, 7, 3)",
  },
  "ca-t3-k8-v3-upper": {
    catalog_status: "frontier",
    published_best: 42,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 3, 8, 3) <= 42 (lb 37)",
    primary_citation_url: "https://coveringarraytools.org/t3/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 8 3-ary strength-3 covering array CA(N; 3, 8, 3)",
  },
  "ca-t3-k15-v3-upper": {
    catalog_status: "frontier",
    published_best: 51,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 3, 15, 3) <= 51 (lb 45)",
    primary_citation_url: "https://coveringarraytools.org/t3/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 15 3-ary strength-3 covering array CA(N; 3, 15, 3)",
  },
  "ca-t4-k19-v2-upper": {
    catalog_status: "frontier",
    published_best: 39,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 4, 19, 2) <= 39 (lb 36)",
    primary_citation_url: "https://coveringarraytools.org/t4/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 19 2-ary strength-4 covering array CA(N; 4, 19, 2)",
  },
  "ca-t4-k25-v2-upper": {
    catalog_status: "frontier",
    published_best: 50,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table — CA(N; 4, 25, 2) <= 50 (lb 36)",
    primary_citation_url: "https://coveringarraytools.org/t4/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 25 2-ary strength-4 covering array CA(N; 4, 25, 2)",
  },
  "labs-n92-upper": {
    catalog_status: "frontier",
    published_best: 490,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^92",
  },
  "labs-n98-upper": {
    catalog_status: "frontier",
    published_best: 529,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^98",
  },
  "labs-n99-upper": {
    catalog_status: "frontier",
    published_best: 553,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^99",
  },
  "labs-n104-upper": {
    catalog_status: "frontier",
    published_best: 600,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^104",
  },
  "labs-n106-upper": {
    catalog_status: "frontier",
    published_best: 645,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^106",
  },
  "labs-n107-upper": {
    catalog_status: "frontier",
    published_best: 645,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^107",
  },
  "labs-n108-upper": {
    catalog_status: "frontier",
    published_best: 670,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^108",
  },
  "labs-n109-upper": {
    catalog_status: "frontier",
    published_best: 658,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^109",
  },
  "labs-n110-upper": {
    catalog_status: "frontier",
    published_best: 707,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^110",
  },
  "labs-n112-upper": {
    catalog_status: "frontier",
    published_best: 728,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^112",
  },
  "labs-n113-upper": {
    catalog_status: "frontier",
    published_best: 736,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^113",
  },
  "labs-n114-upper": {
    catalog_status: "frontier",
    published_best: 777,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^114",
  },
  "labs-n116-upper": {
    catalog_status: "frontier",
    published_best: 802,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^116",
  },
  "labs-n118-upper": {
    catalog_status: "frontier",
    published_best: 807,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^118",
  },
  "labs-n119-upper": {
    catalog_status: "frontier",
    published_best: 787,
    proven_optimal: false,
    primary_citation_label: "Zhang et al. (2025) — Parallelizable Memetic Tabu Search for LABS (Table II)",
    primary_citation_url: "https://arxiv.org/abs/2504.00987",
    review_date: "2026-12-01",
    units: "sidelobe energy",
    objective_convention: "Minimum total aperiodic autocorrelation sidelobe energy E(S) over {-1,+1}^119",
  },
  "golomb-g29-upper": {
    catalog_status: "frontier",
    published_best: 623,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G29 = 623)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_29 - m_1 for a 29-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-29 open)",
  },
  "golomb-g30-upper": {
    catalog_status: "frontier",
    published_best: 680,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G30 = 680)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_30 - m_1 for a 30-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-30 open)",
  },
  "golomb-g31-upper": {
    catalog_status: "frontier",
    published_best: 747,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G31 = 747)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_31 - m_1 for a 31-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-31 open)",
  },
  "golomb-g32-upper": {
    catalog_status: "frontier",
    published_best: 784,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G32 = 784)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_32 - m_1 for a 32-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-32 open)",
  },
  "golomb-g33-upper": {
    catalog_status: "frontier",
    published_best: 859,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G33 = 859)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_33 - m_1 for a 33-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-33 open)",
  },
  "golomb-g34-upper": {
    catalog_status: "frontier",
    published_best: 938,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G34 = 938)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_34 - m_1 for a 34-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-34 open)",
  },
  "golomb-g35-upper": {
    catalog_status: "frontier",
    published_best: 987,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G35 = 987)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_35 - m_1 for a 35-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-35 open)",
  },
  "golomb-g36-upper": {
    catalog_status: "frontier",
    published_best: 1005,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive (G36 = 1005)",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "length (span)",
    objective_convention: "Minimum ruler span m_36 - m_1 for a 36-mark Golomb ruler (optimal proved up to OGR-28 = 585; OGR-36 open)",
  },
  "sidon-1500-lower": {
    catalog_status: "frontier",
    published_best: 42,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) — |S| >= 42 in 1..1500",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..1500}",
  },
  "sidon-2000-lower": {
    catalog_status: "frontier",
    published_best: 49,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) — |S| >= 49 in 1..2000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..2000}",
  },
  "sidon-3000-lower": {
    catalog_status: "frontier",
    published_best: 59,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) — |S| >= 59 in 1..3000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..3000}",
  },
  "sidon-4000-lower": {
    catalog_status: "frontier",
    published_best: 68,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) — |S| >= 68 in 1..4000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..4000}",
  },
  "sidon-7500-lower": {
    catalog_status: "frontier",
    published_best: 90,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) — |S| >= 90 in 1..7500",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..7500}",
  },
  "sidon-10000-lower": {
    catalog_status: "frontier",
    published_best: 105,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) — |S| >= 105 in 1..10000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..10000}",
  },
  "matmul-3x3x5-z-upper": {
    catalog_status: "frontier",
    published_best: 36,
    proven_optimal: false,
    primary_citation_label: "Smirnov (2013) / Sedoglavic FMM Table",
    primary_citation_url: "https://fmm.univ-lille.fr/",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication rank over Z for <3, 3, 5> matrix multiplication",
  },
  "matmul-3x4x4-z-upper": {
    catalog_status: "frontier",
    published_best: 38,
    proven_optimal: false,
    primary_citation_label: "Smirnov (2013) / Sedoglavic FMM Table",
    primary_citation_url: "https://fmm.univ-lille.fr/",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication rank over Z for <3, 4, 4> matrix multiplication",
  },
  "matmul-3x4x5-z-upper": {
    catalog_status: "frontier",
    published_best: 47,
    proven_optimal: false,
    primary_citation_label: "Fawzi et al. (2022, Nature AlphaTensor)",
    primary_citation_url: "https://doi.org/10.1038/s41586-022-05172-4",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication rank over Z for <3, 4, 5> matrix multiplication",
  },
  "matmul-3x5x5-z-upper": {
    catalog_status: "frontier",
    published_best: 58,
    proven_optimal: false,
    primary_citation_label: "Sedoglavic & Smirnov (2021) FMM Table",
    primary_citation_url: "https://fmm.univ-lille.fr/",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication rank over Z for <3, 5, 5> matrix multiplication",
  },
  "matmul-4x4x5-z-upper": {
    catalog_status: "frontier",
    published_best: 61,
    proven_optimal: false,
    primary_citation_label: "Novikov et al. (2025, AlphaEvolve)",
    primary_citation_url: "https://arxiv.org/abs/2506.13131",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication rank over Z for <4, 4, 5> matrix multiplication",
  },
  "matmul-4x5x5-z-upper": {
    catalog_status: "frontier",
    published_best: 76,
    proven_optimal: false,
    primary_citation_label: "Fawzi et al. (2022, Nature AlphaTensor)",
    primary_citation_url: "https://doi.org/10.1038/s41586-022-05172-4",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication rank over Z for <4, 5, 5> matrix multiplication",
  },
  "matmul-5x5x5-z-upper": {
    catalog_status: "frontier",
    published_best: 93,
    proven_optimal: false,
    primary_citation_label: "Moosbauer & Poole (2025) — Flip Graph Rank 93",
    primary_citation_url: "https://arxiv.org/abs/2502.04514",
    review_date: "2026-12-01",
    units: "integer multiplications",
    objective_convention: "Bilinear multiplication rank over Z for <5, 5, 5> matrix multiplication",
  },
  "matmul-4x4x4-f2-upper": {
    catalog_status: "frontier",
    published_best: 47,
    proven_optimal: false,
    primary_citation_label: "Fawzi et al. (2022, Nature AlphaTensor F_2)",
    primary_citation_url: "https://doi.org/10.1038/s41586-022-05172-4",
    review_date: "2026-12-01",
    units: "GF(2) multiplications",
    objective_convention: "Bilinear multiplication rank over GF(2) for <4, 4, 4> matrix multiplication",
  },
  "matmul-3x4x5-f2-upper": {
    catalog_status: "frontier",
    published_best: 47,
    proven_optimal: false,
    primary_citation_label: "Fawzi et al. (2022, Nature AlphaTensor F_2)",
    primary_citation_url: "https://doi.org/10.1038/s41586-022-05172-4",
    review_date: "2026-12-01",
    units: "GF(2) multiplications",
    objective_convention: "Bilinear multiplication rank over GF(2) for <3, 4, 5> matrix multiplication",
  },
  "matmul-4x5x5-f2-upper": {
    catalog_status: "frontier",
    published_best: 76,
    proven_optimal: false,
    primary_citation_label: "Fawzi et al. (2022, Nature AlphaTensor F_2)",
    primary_citation_url: "https://doi.org/10.1038/s41586-022-05172-4",
    review_date: "2026-12-01",
    units: "GF(2) multiplications",
    objective_convention: "Bilinear multiplication rank over GF(2) for <4, 5, 5> matrix multiplication",
  },
  "matmul-5x5x5-f2-upper": {
    catalog_status: "frontier",
    published_best: 93,
    proven_optimal: false,
    primary_citation_label: "Moosbauer & Poole (2025) — <5,5,5> Rank 93",
    primary_citation_url: "https://arxiv.org/abs/2502.04514",
    review_date: "2026-12-01",
    units: "GF(2) multiplications",
    objective_convention: "Bilinear multiplication rank over GF(2) for <5, 5, 5> matrix multiplication",
  },
  "ramsey-r3-10-lower": {
    catalog_status: "frontier",
    published_best: 39,
    proven_optimal: false,
    primary_citation_label: "Goedgebeur & Radziszowski (2013) / DS1 Rev. #18 (2026)",
    primary_citation_url: "https://www.combinatorics.org/ojs/index.php/eljc/article/view/DS1",
    review_date: "2026-12-01",
    units: "vertices",
    objective_convention: "Largest graph order n admitting a (K_3, K_10)-free 2-coloring (witness n=39 proves R(3,10) >= 40)",
  },
  "ramsey-r47-lower": {
    catalog_status: "frontier",
    published_best: 48,
    proven_optimal: false,
    primary_citation_label: "Exoo (2012) / Angeltveit & McKay (2023) — DS1 Rev. #18",
    primary_citation_url: "https://www.combinatorics.org/ojs/index.php/eljc/article/view/DS1",
    review_date: "2026-12-01",
    units: "vertices",
    objective_convention: "Largest graph order n admitting a (K_4, K_7)-free 2-coloring (witness n=48 proves R(4,7) >= 49)",
  },
  "sorting-network-n14-upper": {
    catalog_status: "frontier",
    published_best: 51,
    proven_optimal: false,
    primary_citation_label: "Knuth TAOCP Vol. 3 / Bundala–Závodný (2014)",
    primary_citation_url: "https://arxiv.org/abs/1502.05209",
    review_date: "2026-12-01",
    units: "comparators",
    objective_convention: "Total compare-exchange gates in an oblivious 14-wire sorting network (optimality open)",
  },
  "sorting-network-n15-upper": {
    catalog_status: "frontier",
    published_best: 56,
    proven_optimal: false,
    primary_citation_label: "Knuth TAOCP Vol. 3 / Bundala–Závodný / Tomar (2026)",
    primary_citation_url: "https://doi.org/10.5281/zenodo.24299515",
    review_date: "2026-12-01",
    units: "comparators",
    objective_convention: "Total compare-exchange gates in an oblivious 15-wire sorting network (optimality open)",
  },
  "schur-s6-lower": {
    catalog_status: "frontier",
    published_best: 538,
    proven_optimal: false,
    primary_citation_label: "McKenna (Nov 2026) — Lean-verified sum-free 6-coloring of {1..538} (leaps-in-bounds)",
    primary_citation_url: "https://github.com/daniel-munro/leaps-in-bounds/blob/main/certificates/schur/schur-6-lower-538.yml",
    review_date: "2026-12-01",
    units: "integers",
    objective_convention: "Maximum N such that {1..N} admits a sum-free (a + b = c disallowed) 6-coloring; published witness N = 538",
  },
  "schur-s7-lower": {
    catalog_status: "frontier",
    published_best: 1778,
    proven_optimal: false,
    primary_citation_label: "Amaru / Synopsys (Nov 2026) — Sum-free 7-coloring of {1..1778} (leaps-in-bounds)",
    primary_citation_url: "https://github.com/daniel-munro/leaps-in-bounds/blob/main/certificates/schur/schur-7-lower-1778.yml",
    review_date: "2026-12-01",
    units: "integers",
    objective_convention: "Maximum N such that {1..N} admits a sum-free (a + b = c disallowed) 7-coloring; published witness N = 1778",
  },
  "capset-n7-lower": {
    catalog_status: "frontier",
    published_best: 236,
    proven_optimal: false,
    primary_citation_label: "Edel (2004) — Extensions of Generalized Product Caps",
    primary_citation_url: "https://www.yvesedel.de/Matritzen/CAPs/CAPMatIndex.html",
    review_date: "2026-12-01",
    units: "points",
    objective_convention: "Maximum size of a 3-term arithmetic-progression-free cap set in F_3^7",
  },
  "capset-n8-lower": {
    catalog_status: "frontier",
    published_best: 512,
    proven_optimal: false,
    primary_citation_label: "Romera-Paredes et al. (2024, Nature FunSearch)",
    primary_citation_url: "https://doi.org/10.1038/s41586-023-06924-6",
    review_date: "2026-12-01",
    units: "points",
    objective_convention: "Maximum size of a 3-term arithmetic-progression-free cap set in F_3^8",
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
