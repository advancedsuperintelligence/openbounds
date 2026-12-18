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
  // ── Open Frontier (86 primary-source audited open problems) ───────────────────
  "ramsey-r46-lower": {
    catalog_status: "frontier",
    published_best: 35,
    proven_optimal: false,
    primary_citation_label: "Exoo (2012) - On the Ramsey Number R(4,6)",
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
  "sidon-1000-lower": {
    catalog_status: "frontier",
    published_best: 35,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) - |S| >= 35 in 1..1000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..1000}",
  },
  "binarycode-n17-d4-lower": {
    catalog_status: "frontier",
    published_best: 3072,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(17,4) in [3072, 3276]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(17, 4) in Hamming space {0,1}^17 with minimum distance >= 4",
  },
  "binarycode-n17-d6-lower": {
    catalog_status: "frontier",
    published_best: 260,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(17,6) in [260, 340]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(17, 6) in Hamming space {0,1}^17 with minimum distance >= 6",
  },
  "binarycode-n18-d6-lower": {
    catalog_status: "frontier",
    published_best: 512,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(18,6) in [512, 673]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(18, 6) in Hamming space {0,1}^18 with minimum distance >= 6",
  },
  "binarycode-n19-d6-lower": {
    catalog_status: "frontier",
    published_best: 1024,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(19,6) in [1024, 1237]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(19, 6) in Hamming space {0,1}^19 with minimum distance >= 6",
  },
  "binarycode-n20-d6-lower": {
    catalog_status: "frontier",
    published_best: 2048,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(20,6) in [2048, 2279]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(20, 6) in Hamming space {0,1}^20 with minimum distance >= 6",
  },
  "binarycode-n21-d6-lower": {
    catalog_status: "frontier",
    published_best: 3072,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(21,6) in [3072, 4096]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(21, 6) in Hamming space {0,1}^21 with minimum distance >= 6",
  },
  "binarycode-n21-d10-lower": {
    catalog_status: "frontier",
    published_best: 42,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(21,10) in [42, 47]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(21, 10) in Hamming space {0,1}^21 with minimum distance >= 10",
  },
  "binarycode-n22-d10-lower": {
    catalog_status: "frontier",
    published_best: 64,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(22,10) in [64, 84]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(22, 10) in Hamming space {0,1}^22 with minimum distance >= 10",
  },
  "binarycode-n23-d10-lower": {
    catalog_status: "frontier",
    published_best: 84,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(23,10) in [84, 150]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(23, 10) in Hamming space {0,1}^23 with minimum distance >= 10",
  },
  "binarycode-n24-d10-lower": {
    catalog_status: "frontier",
    published_best: 136,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(24,10) in [136, 268]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(24, 10) in Hamming space {0,1}^24 with minimum distance >= 10",
  },
  "binarycode-n25-d10-lower": {
    catalog_status: "frontier",
    published_best: 196,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(25,10) in [196, 466]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(25, 10) in Hamming space {0,1}^25 with minimum distance >= 10",
  },
  "binarycode-n25-d12-lower": {
    catalog_status: "frontier",
    published_best: 52,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(25,12) in [52, 55]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(25, 12) in Hamming space {0,1}^25 with minimum distance >= 12",
  },
  "binarycode-n26-d10-lower": {
    catalog_status: "frontier",
    published_best: 384,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(26,10) in [384, 836]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(26, 10) in Hamming space {0,1}^26 with minimum distance >= 10",
  },
  "binarycode-n26-d12-lower": {
    catalog_status: "frontier",
    published_best: 65,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(26,12) in [65, 96]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(26, 12) in Hamming space {0,1}^26 with minimum distance >= 12",
  },
  "binarycode-n27-d10-lower": {
    catalog_status: "frontier",
    published_best: 576,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(27,10) in [576, 1585]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(27, 10) in Hamming space {0,1}^27 with minimum distance >= 10",
  },
  "binarycode-n27-d12-lower": {
    catalog_status: "frontier",
    published_best: 128,
    proven_optimal: false,
    primary_citation_label: "Brouwer Table of Binary Codes - A(27,12) in [128, 169]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/binary-1.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum binary code cardinality A(27, 12) in Hamming space {0,1}^27 with minimum distance >= 12",
  },
  "cwcode-n16-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 109,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(16,6,7) in [109, 122]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(16, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n16-d6-w8-lower": {
    catalog_status: "frontier",
    published_best: 120,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(16,6,8) in [120, 138]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(16, 6, 8) with minimum Hamming distance >= 6",
  },
  "cwcode-n17-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 113,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(17,6,6) in [113, 124]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(17, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n17-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 166,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(17,6,7) in [166, 206]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(17, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n18-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 133,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(18,6,6) in [133, 183]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(18, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n18-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 243,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(18,6,7) in [243, 309]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(18, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n19-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 172,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(19,6,6) in [172, 228]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(19, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n20-d6-w6-lower": {
    catalog_status: "frontier",
    published_best: 232,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(20,6,6) in [232, 276]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-6 binary code A(20, 6, 6) with minimum Hamming distance >= 6",
  },
  "cwcode-n20-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 462,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(20,6,7) in [462, 651]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(20, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n21-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 571,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(21,6,7) in [571, 828]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(21, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n22-d6-w7-lower": {
    catalog_status: "frontier",
    published_best: 759,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(22,6,7) in [759, 1100]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-7 binary code A(22, 6, 7) with minimum Hamming distance >= 6",
  },
  "cwcode-n25-d8-w8-lower": {
    catalog_status: "frontier",
    published_best: 759,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(25,8,8) in [759, 850]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(25, 8, 8) with minimum Hamming distance >= 8",
  },
  "cwcode-n26-d8-w8-lower": {
    catalog_status: "frontier",
    published_best: 763,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(26,8,8) in [763, 1066]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(26, 8, 8) with minimum Hamming distance >= 8",
  },
  "cwcode-n27-d8-w8-lower": {
    catalog_status: "frontier",
    published_best: 780,
    proven_optimal: false,
    primary_citation_label: "Brouwer Constant-Weight Code Table - A(27,8,8) in [780, 1252]",
    primary_citation_url: "https://www.win.tue.nl/~aeb/codes/Andw.html",
    review_date: "2026-12-01",
    units: "codewords",
    objective_convention: "Maximum constant-weight-8 binary code A(27, 8, 8) with minimum Hamming distance >= 8",
  },
  "ca-t3-k21-v2-upper": {
    catalog_status: "frontier",
    published_best: 19,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 3, 21, 2) <= 19 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 21 2-ary strength-3 covering array CA(N; 3, 21, 2)",
  },
  "ca-t3-k25-v2-upper": {
    catalog_status: "frontier",
    published_best: 20,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 3, 25, 2) <= 20 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 25 2-ary strength-3 covering array CA(N; 3, 25, 2)",
  },
  "ca-t3-k30-v2-upper": {
    catalog_status: "frontier",
    published_best: 21,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 3, 30, 2) <= 21 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 30 2-ary strength-3 covering array CA(N; 3, 30, 2)",
  },
  "ca-t3-k35-v2-upper": {
    catalog_status: "frontier",
    published_best: 23,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 3, 35, 2) <= 23 (lb 18)",
    primary_citation_url: "https://coveringarraytools.org/t3/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 35 2-ary strength-3 covering array CA(N; 3, 35, 2)",
  },
  "ca-t2-k21-v3-upper": {
    catalog_status: "frontier",
    published_best: 16,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 2, 21, 3) <= 16 (lb 15)",
    primary_citation_url: "https://coveringarraytools.org/t2/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 21 3-ary strength-2 covering array CA(N; 2, 21, 3)",
  },
  "ca-t2-k30-v3-upper": {
    catalog_status: "frontier",
    published_best: 18,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 2, 30, 3) <= 18 (lb 15)",
    primary_citation_url: "https://coveringarraytools.org/t2/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 30 3-ary strength-2 covering array CA(N; 2, 30, 3)",
  },
  "ca-t2-k40-v3-upper": {
    catalog_status: "frontier",
    published_best: 18,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 2, 40, 3) <= 18 (lb 15)",
    primary_citation_url: "https://coveringarraytools.org/t2/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 40 3-ary strength-2 covering array CA(N; 2, 40, 3)",
  },
  "ca-t2-k10-v4-upper": {
    catalog_status: "frontier",
    published_best: 24,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 2, 10, 4) <= 24 (lb 21)",
    primary_citation_url: "https://coveringarraytools.org/t2/v4/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 10 4-ary strength-2 covering array CA(N; 2, 10, 4)",
  },
  "ca-t2-k15-v4-upper": {
    catalog_status: "frontier",
    published_best: 26,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 2, 15, 4) <= 26 (lb 21)",
    primary_citation_url: "https://coveringarraytools.org/t2/v4/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 15 4-ary strength-2 covering array CA(N; 2, 15, 4)",
  },
  "ca-t2-k30-v4-upper": {
    catalog_status: "frontier",
    published_best: 30,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 2, 30, 4) <= 30 (lb 21)",
    primary_citation_url: "https://coveringarraytools.org/t2/v4/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 30 4-ary strength-2 covering array CA(N; 2, 30, 4)",
  },
  "ca-t2-k10-v5-upper": {
    catalog_status: "frontier",
    published_best: 36,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 2, 10, 5) <= 36 (lb 30)",
    primary_citation_url: "https://coveringarraytools.org/t2/v5/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 10 5-ary strength-2 covering array CA(N; 2, 10, 5)",
  },
  "ca-t3-k7-v3-upper": {
    catalog_status: "frontier",
    published_best: 39,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 3, 7, 3) <= 39 (lb 37)",
    primary_citation_url: "https://coveringarraytools.org/t3/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 7 3-ary strength-3 covering array CA(N; 3, 7, 3)",
  },
  "ca-t3-k8-v3-upper": {
    catalog_status: "frontier",
    published_best: 42,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 3, 8, 3) <= 42 (lb 37)",
    primary_citation_url: "https://coveringarraytools.org/t3/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 8 3-ary strength-3 covering array CA(N; 3, 8, 3)",
  },
  "ca-t3-k15-v3-upper": {
    catalog_status: "frontier",
    published_best: 51,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 3, 15, 3) <= 51 (lb 45)",
    primary_citation_url: "https://coveringarraytools.org/t3/v3/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 15 3-ary strength-3 covering array CA(N; 3, 15, 3)",
  },
  "ca-t4-k19-v2-upper": {
    catalog_status: "frontier",
    published_best: 39,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 4, 19, 2) <= 39 (lb 36)",
    primary_citation_url: "https://coveringarraytools.org/t4/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 19 2-ary strength-4 covering array CA(N; 4, 19, 2)",
  },
  "ca-t4-k25-v2-upper": {
    catalog_status: "frontier",
    published_best: 50,
    proven_optimal: false,
    primary_citation_label: "Colbourn / Covering Array Tools Table - CA(N; 4, 25, 2) <= 50 (lb 36)",
    primary_citation_url: "https://coveringarraytools.org/t4/v2/",
    review_date: "2026-12-01",
    units: "rows",
    objective_convention: "Minimum row count N in an N x 25 2-ary strength-4 covering array CA(N; 4, 25, 2)",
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
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) - |S| >= 42 in 1..1500",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..1500}",
  },
  "sidon-2000-lower": {
    catalog_status: "frontier",
    published_best: 49,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) - |S| >= 49 in 1..2000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..2000}",
  },
  "sidon-3000-lower": {
    catalog_status: "frontier",
    published_best: 59,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) - |S| >= 59 in 1..3000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..3000}",
  },
  "sidon-4000-lower": {
    catalog_status: "frontier",
    published_best: 68,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) - |S| >= 68 in 1..4000",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..4000}",
  },
  "sidon-7500-lower": {
    catalog_status: "frontier",
    published_best: 90,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) - |S| >= 90 in 1..7500",
    primary_citation_url: "https://cube20.org/golomb/",
    review_date: "2026-12-01",
    units: "elements",
    objective_convention: "Maximum cardinality B2 (Sidon) subset of {1..7500}",
  },
  "sidon-10000-lower": {
    catalog_status: "frontier",
    published_best: 105,
    proven_optimal: false,
    primary_citation_label: "Rokicki–Dogon Golomb Archive / O'Bryant (2004) - |S| >= 105 in 1..10000",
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
    primary_citation_label: "Moosbauer & Poole (2025) - Flip Graph Rank 93",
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
    published_best: 73,
    proven_optimal: false,
    primary_citation_label: "Arai, Ichikawa & Hukushima (2024, ISSAC '24, arXiv:2312.16960) - <4,5,5> Rank 73 over GF(2)",
    primary_citation_url: "https://arxiv.org/abs/2312.16960",
    review_date: "2026-12-01",
    units: "GF(2) multiplications",
    objective_convention: "Bilinear multiplication rank over GF(2) for <4, 5, 5> matrix multiplication",
  },
  "matmul-5x5x5-f2-upper": {
    catalog_status: "frontier",
    published_best: 93,
    proven_optimal: false,
    primary_citation_label: "Moosbauer & Poole (2025) - <5,5,5> Rank 93",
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
    primary_citation_label: "Exoo (2012) / Angeltveit & McKay (2023) - DS1 Rev. #18",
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
    primary_citation_label: "McKenna (Nov 2026) - Lean-verified sum-free 6-coloring of {1..538} (leaps-in-bounds)",
    primary_citation_url: "https://github.com/daniel-munro/leaps-in-bounds/blob/main/certificates/schur/schur-6-lower-538.yml",
    review_date: "2026-12-01",
    units: "integers",
    objective_convention: "Maximum N such that {1..N} admits a sum-free (a + b = c disallowed) 6-coloring; published witness N = 538",
  },
  "schur-s7-lower": {
    catalog_status: "frontier",
    published_best: 1778,
    proven_optimal: false,
    primary_citation_label: "Amaru / Synopsys (Nov 2026) - Sum-free 7-coloring of {1..1778} (leaps-in-bounds)",
    primary_citation_url: "https://github.com/daniel-munro/leaps-in-bounds/blob/main/certificates/schur/schur-7-lower-1778.yml",
    review_date: "2026-12-01",
    units: "integers",
    objective_convention: "Maximum N such that {1..N} admits a sum-free (a + b = c disallowed) 7-coloring; published witness N = 1778",
  },
  "capset-n7-lower": {
    catalog_status: "frontier",
    published_best: 236,
    proven_optimal: false,
    primary_citation_label: "Edel (2004) - Extensions of Generalized Product Caps",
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

  // ── Solved Archive (12 proven-closed optima - NEVER open frontier) ──────────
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
    primary_citation_label: "Heule (2017) - Schur Number Five",
    primary_citation_url: "https://arxiv.org/abs/1711.08076",
    review_date: "2026-12-01",
    units: "integers (S(5) = 160)",
    objective_convention: "Maximum N partitionable into 5 sum-free subsets of {1..N} (SAT-proven exact optimum: 160)",
  },
  "capset-n6-lower": {
    catalog_status: "solved",
    published_best: 112,
    proven_optimal: true,
    primary_citation_label: "Potechin (2008) - Maximal Caps in AG(6,3)",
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

export interface VerifiedFormalSolution {
  id: string;
  problem_label: string;
  problem_url: string;
  theorem: string;
  title: string;
  author: string;
  date: string;
  repo: string;
  commit: string;
  solution_url: string;
  snapshot_url: string;
  formal_conjectures_url: string;
  palomar_registry_url: string;
  palomar_prior_baseline_url: string;
  license: string;
  toolchain: string;
  summary: string;
}

export interface FormalProofAccelerator {
  slug: string;
  url: string;
  live_url?: string;
  license: string;
  tag: string;
  kicker: string;
  description: string;
}

export interface EcosystemBenchmark {
  id: string;
  name: string;
  url: string;
  secondary_url?: string;
  secondary_label?: string;
  badge: string;
  kicker: string;
  description: string;
}

/**
 * Primary-source verified Lean 4 problem resolutions tracked alongside OpenBounds'
 * combinatorial and additive number theory frontiers.
 */
export const VERIFIED_FORMAL_SOLUTIONS: readonly VerifiedFormalSolution[] = [
  {
    id: "erdos-943-lean4",
    problem_label: "Erdos Problem #943",
    problem_url: "https://www.erdosproblems.com/943",
    theorem: "Erdos943.erdos_943",
    title: "Erdos Problem #943 Solved & Formalized in Lean 4 (Erdos943Solution.lean)",
    author: "Roy van Rijn (@royvanrijn)",
    date: "2026-12-14",
    repo: "royvanrijn/jacobian-research",
    commit: "6f4b70168ca5613fe06c02062d35f09acc12c220",
    solution_url: "https://github.com/royvanrijn/jacobian-research/blob/6f4b70168ca5613fe06c02062d35f09acc12c220/Erdos943Solution.lean",
    snapshot_url: "https://github.com/royvanrijn/jacobian-research/tree/6f4b70168ca5613fe06c02062d35f09acc12c220",
    formal_conjectures_url: "https://github.com/google-deepmind/formal-conjectures/blob/dafc97c41c5b3807281840878d096534769e7876/FormalConjectures/ErdosProblems/943.lean",
    palomar_registry_url: "https://palomar-registry.org/",
    palomar_prior_baseline_url: "https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-11-000064",
    license: "Apache-2.0",
    toolchain: "Lean 4.35.0-rc2",
    summary:
      "Proves r(n) <= n^o(1) for ordered pairs of powerful (squarefull) numbers summing to n using the joint radical bound (openai/math jointRadicalBound) and dyadic determinant grouping, formalized zero-sorry against Google DeepMind's FormalConjectures Erdos943.erdos_943 definition (standard axioms propext, Classical.choice, Quot.sound) and mechanically checked via Palomar (Comparator, con-ron, NanoDa), upgrading the prior O(n^(7/18+eps)) Palomar baseline (PALOMAR-2026-12-11-000064).",
  },
];

/**
 * Audited open-source Lean 4 proof-attestation registries, bound-certificate databases,
 * paper formalization collections, and verification harnesses.
 */
export const FORMAL_PROOF_ACCELERATORS: readonly FormalProofAccelerator[] = [
  {
    slug: "stubbi/qed",
    url: "https://github.com/stubbi/qed",
    live_url: "https://qedsquare.com",
    license: "Apache-2.0",
    tag: "qedsquare.com",
    kicker: "Multi-Kernel Proof Attestation Registry",
    description:
      "Sandboxed multi-kernel Lean 4 environment verifier (qedsquare.com) auditing per-theorem axiom dependencies with append-only signed attestations.",
  },
  {
    slug: "florath/covering-codes-lean",
    url: "https://github.com/florath/covering-codes-lean",
    license: "BSD-3-Clause",
    tag: "K_8(4,2) = 23",
    kicker: "Certified Covering-Code Bounds Database",
    description:
      "Proof-carrying Lean 4 certificate database for q-ary covering-number upper and lower bounds K_q(n,r), including machine-checked K_8(4,2) = 23 via explicit code and kernel-checked LRAT certificates.",
  },
  {
    slug: "google-deepmind/formal-papers-2026",
    url: "https://github.com/google-deepmind/formal-papers-2026",
    live_url: "https://google-deepmind.github.io/formal-papers/",
    license: "Apache-2.0",
    tag: "PaperLib 2026",
    kicker: "2026 Extremal Combinatorics & Complexity Papers",
    description:
      "Standalone Dec 2026 PaperLib-backed Lean 4 formalizations of 2026 extremal combinatorics, additive number theory, and complexity papers.",
  },
  {
    slug: "google/anneal",
    url: "https://github.com/google/anneal",
    live_url: "https://anneal.rs",
    license: "Apache-2.0",
    tag: "Rust -> Lean 4",
    kicker: "Formal Lean 4 Verification for Rust Verifiers",
    description:
      "Formal verification toolchain translating Rust programs and deterministic witness verifiers into Lean 4 proof obligations.",
  },
  {
    slug: "ufmg-smite/lean-smt",
    url: "https://github.com/ufmg-smite/lean-smt",
    license: "Apache-2.0",
    tag: "SMT Tactics",
    kicker: "Proof-Reconstructing SMT Tactics for Lean 4",
    description:
      "Lean 4 tactics for discharging arithmetic, bit-vector, and combinatorial proof goals into SMT solvers with kernel proof reconstruction.",
  },
  {
    slug: "Kripner/openprover",
    url: "https://github.com/Kripner/openprover",
    license: "MIT",
    tag: "Agent ATP",
    kicker: "Aletheia-Inspired Automated Theorem Prover",
    description:
      "Autonomous Lean 4 theorem-proving agent harness inspired by Aletheia for iterative lemma synthesis and formal verification.",
  },
  {
    slug: "epfl-lara/AutoformalizedProjects",
    url: "https://github.com/epfl-lara/AutoformalizedProjects",
    license: "Apache-2.0",
    tag: "LeanFlow",
    kicker: "Autonomous Paper Autoformalizations",
    description:
      "End-to-end autonomous Lean 4 formalizations of mathematical papers generated by EPFL LARA's LeanFlow agent harness.",
  },
  {
    slug: "jcreinhold/lean-host-mcp",
    url: "https://github.com/jcreinhold/lean-host-mcp",
    license: "Apache-2.0",
    tag: "In-Process MCP",
    kicker: "In-Process Lean 4 MCP Kernel Server",
    description:
      "Model Context Protocol server hosting an in-process Lean 4 kernel for low-latency tactic feedback and goal inspection.",
  },
  {
    slug: "sahibzada-allahyar/Formal-Verification-RSI",
    url: "https://github.com/sahibzada-allahyar/Formal-Verification-RSI",
    license: "MIT",
    tag: "2.9k+ stars",
    kicker: "Recursive Formal Proof Harness",
    description:
      "Recursively self-improving formal proof verification harness for autonomous Lean 4 theorem proving.",
  },
  {
    slug: "google-deepmind/formal-conjectures",
    url: "https://github.com/google-deepmind/formal-conjectures",
    license: "Apache-2.0",
    tag: "1.5k+ stars",
    kicker: "Lean 4 Conjecture Collection",
    description:
      "Official DeepMind Lean 4 conjecture formalization collection spanning Erdos problems, OEIS conjectures, and open benchmarks.",
  },
  {
    slug: "google-deepmind/formal-papers",
    url: "https://github.com/google-deepmind/formal-papers",
    license: "Apache-2.0",
    tag: "1.5k+ stars",
    kicker: "Machine-Checked Paper Formalizations",
    description:
      "Machine-checked mathematical and computer science paper formalizations in Lean 4.",
  },
  {
    slug: "builtin-pb/Lachesis",
    url: "https://github.com/builtin-pb/Lachesis",
    license: "Apache-2.0",
    tag: "PTX + Lean 4",
    kicker: "Formal Lean 4 Model of NVIDIA PTX GPU ISA",
    description:
      "Formal specification and semantics of NVIDIA's PTX ISA written in Lean 4 for machine-checked verification of GPU kernels and parallel witness verifiers.",
  },
  {
    slug: "yamafaktory/formal",
    url: "https://github.com/yamafaktory/formal",
    license: "MIT",
    tag: "Rust + Lean 4",
    kicker: "Agent Spec, Counterexample & Lean 4 Proof-Replay Harness",
    description:
      "Rust specification, counterexample finder, and independent Lean 4 kernel proof-replay harness built for AI coding agents with zero external API key requirements.",
  },
  {
    slug: "openai/math",
    url: "https://github.com/openai/math",
    license: "Apache-2.0",
    tag: "Formal Math",
    kicker: "OpenAI Formal Math & Dec 2026 Lean 4 Batches",
    description:
      "OpenAI formal mathematics and Lean 4 repository (including LinearForms.jointRadicalBound and the Dec 14-15, 2026 Beal's conjecture / consecutive powerful integers drop; raw AI research batch under active community audit).",
  },
  {
    slug: "Javilop/erdos-1020-six-sets",
    url: "https://github.com/Javilop/erdos-1020-six-sets",
    license: "MIT",
    tag: "Erdos #1020",
    kicker: "Erdos Matching Conjecture (r=6, 7; k=4) in Lean 4",
    description:
      "Lean 4.33.1 formalization by Javi Lopez (Dec 15, 2026, v1.0.0; MIT code/Lean, CC BY 4.0 manuscript) proving the r=6 and r=7, k=4 all-n cases of Erdos Problem #1020 against DeepMind FormalConjectures Erdos1020.f, with equality cases and stability. Public GitHub Actions CI run #49543757657 (commit 2191758237a9) built 1,502 modules with standard axioms only (propext, Classical.choice, Quot.sound; zero sorry; external peer review pending, not yet Palomar-attested).",
  },
  {
    slug: "AndrewVSutherland/alpoge-anon-claude",
    url: "https://github.com/AndrewVSutherland/alpoge-anon-claude",
    live_url: "https://math.mit.edu/~drew/alpoge-anon-claude/explorer/",
    license: "Apache-2.0",
    tag: "41 Lean Proofs",
    kicker: "Readable Edition of Alpoge-Anonymous-Claude Proofs",
    description:
      "MIT Prof. Andrew V. Sutherland's readable edition (Dec 16, 2026, commit 91ea0fd91b5f) of 41 Lean v4.34.1 (Mathlib d13f23b) proofs across 15 Lake projects in arithmetic geometry and number theory (Mordell, Faltings, Vojta, Bombieri-Lang, abc, Szpiro, Roth, Schmidt subspace, Serre uniformity, Zilber-Pink, ERH), plus 60 further standalone theorems over Mathlib (including FormalConjectures bridges for Buchi's problem and Erdos-Ulam) and an interactive dependency explorer. Author-reported offline sandbox checks (Dec 16, 2026) pass 448 target checks and 50 whole-closure replays across con-leche, con-ron, nanoda, leanchecker, leanchecker-paranoid, lake comparator, and lean4lean (standard axioms only; statement semantics and external peer review of the release under community audit).",
  },
  {
    slug: "Presencis-com/formal-proofs",
    url: "https://github.com/Presencis-com/formal-proofs",
    live_url: "https://presencis.dev/",
    license: "Apache-2.0",
    tag: "Lean v4.36.0",
    kicker: "FormalConjectures Solutions (Erdos 895, 1032, 62)",
    description:
      "Five standalone Lean v4.36.0 (Mathlib v4.36.0) formalizations targeting DeepMind FormalConjectures (Dec 17, 2026, commit 775e9115d113): arXiv:2608.27697 Conj. 12, Erdos #895 (Hindman variant), Erdos #1032 (5-critical variant), Erdos #62 (disproof of large-girth variant), and arXiv:2605.14229 Problem 7 (zero sorry/axiom/native_decide). Public GitHub Actions run #49945945445 passed all 10 jobs of the pinned PalomarRegistry/PalomarSubmission preflight workflow (371b10270cd8, lake comparator in bubblewrap); external peer review and independent Palomar attestation pending.",
  },
  {
    slug: "Appozai/Graph-Pebbling",
    url: "https://github.com/Appozai/Graph-Pebbling",
    license: "Apache-2.0",
    tag: "Graph Pebbling",
    kicker: "7 Graph-Pebbling Preprints in Core Lean 4.34.1",
    description:
      "Seven graph-pebbling preprints by Sulaiman Appozai (Dec 17, 2026, v1.0.0, commit fed80ee23d44, DOI 10.5281/zenodo.25340584; Apache-2.0 code/Lean, CC BY 4.0 manuscripts) covering Graham's pebbling conjecture counterexamples, t-pebbling growth increments, two-pebbling failures, rooted products, diameter-2 two-target delivery, and K(7,3), backed by 46 zero-Mathlib Core Lean v4.34.1 modules (zero sorry/axiom/native_decide) and a SHA-256-pinned verifier with negative controls. Author-reported local run only (321 axiom reports, 294 distinct names, standard axioms, leanchecker --fresh; no public GitHub Actions CI run); Paper E includes a prose rooted-to-unrooted step; AI-assisted and external peer review pending.",
  },
  {
    slug: "anthropics/rattle",
    url: "https://github.com/anthropics/rattle",
    license: "Apache-2.0",
    tag: "AnTT + x86-model",
    kicker: "Rattle Verified Systems Language, AnTT Proof Assistant & Executable x86-64/Linux Model",
    description:
      "Anthropic research preview (Dec 17, 2026, commit 3237c1496bb7, Apache-2.0; not maintained, not accepting contributions, not security audited). Bundles three artifacts: (1) Rattle, a self-hosted Rust-like systems language with a verified MIR-to-x86-64 Linux O3 backend (no glibc) and verified demos (1-line-theorem exprc compiler, inline-AVX-512 zlib at ~1.5x libdeflate in preliminary benchmark, multi-threaded SIMD ray tracer); (2) AnTT (https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/antt/README.md), a Rust predicative Cartesian cubical proof assistant with declaration-cached parallel checking (preliminary: 230,000+ translated Lean Mathlib theorems cold-checked in ~6 min on 16 cores; 1.4 GB AnTT proof-term check of Levent Alpoge's Claude-assisted Lean GRH proof, not yet peer-reviewed); and (3) x86-model (https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/x86-model/README.md), an executable 4-core x86-64 (AVX-512, x86-TSO) and Linux user-space model in both Lean and AnTT that boots 4-CPU Linux to shell and runs GCC, OpenJDK, Python, nginx, Doom, and Lean. Mandatory caveats (https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/THREAT_MODEL.md): documented soundness holes in Rattle and AnTT; surface Rattle-to-MIR frontend lacks formal semantics (trusted, can miscompile); rattle binary statically links unverified Rust AnTT and musl (4-6 hr, 32 GiB RAM source bootstrap); proofs end at x86-model (hardware/Linux correspondence is fuzz/red-team tested in Lean, not proved, assuming no CPU/kernel bugs, no /proc self-writes, and no stack/heap exhaustion); 10x faster debug builds than Rust and sub-100ms incremental builds are README design goals, not achieved benchmarks.",
  },
];

/**
 * Companion formal proof, physics/science verification, and full-loop research benchmarks.
 */
export const ECOSYSTEM_BENCHMARKS: readonly EcosystemBenchmark[] = [
  {
    id: "lefttosolve",
    name: "lefttosolve.com",
    url: "https://lefttosolve.com",
    secondary_url: "https://lefttosolve.com/physics",
    secondary_label: "Physics Catalogue (lean / certified contracts)",
    badge: "Lean 4 + Physics",
    kicker: "Formal Math Proofs & Verified Physics Catalogue",
    description:
      "Zero-sorry Lean 4 mathematical conjectures plus the Left to Solve Physics Catalogue (/physics), where each open physics problem carries an online verification contract (lean proof or certified computation).",
  },
  {
    id: "unsolvedscience",
    name: "unsolvedscience.org",
    url: "https://unsolvedscience.org",
    badge: "Science",
    kicker: "Open Scientific Research",
    description:
      "Hypotheses, literature syntheses, dead-end maps, and domain milestones across biology, physics, chemistry, and medicine for open-ended scientific discovery.",
  },
  {
    id: "sciences-last-exam",
    name: "sciences-last-exam.org",
    url: "https://sciences-last-exam.org",
    badge: "Benchmark",
    kicker: "Science's Last Exam: End-to-End Discovery Benchmark",
    description:
      "Defines and measures whether an AI agent can carry a research goal around the full loop of scientific discovery across six scientific capabilities and end-to-end real-world assessment.",
  },
  {
    id: "aisle",
    name: "aisle.science",
    url: "https://aisle.science/",
    secondary_url: "https://arxiv.org/abs/2612.09490",
    secondary_label: "arXiv:2612.09490",
    badge: "Wet-Lab Benchmark",
    kicker: "AI Scientists' Last Exam (AISLE)",
    description:
      "Open, distributed network of 12 automated laboratories evaluating 9 language models across 4,303 real physical experiments (49,033 minutes) on closed-loop optimization, safety, adaptive robustness, and multimodal spectral reasoning (Apache-2.0 code at MasterAI-EAM/ai-scientists-last-exam).",
  },
  {
    id: "openphysics-bench",
    name: "OpenPhysics-Bench",
    url: "https://openrsi.foundation/openrsi-physics/#leaderboard",
    secondary_url: "https://arxiv.org/abs/2612.18501",
    secondary_label: "arXiv:2612.18501",
    badge: "Physics + Lean 4",
    kicker: "Autonomous AI Research at the Frontier of Physics",
    description:
      "50 research tasks across 7 physics subdomains (41 open problems) scored by programmatic verifiers and Lean against published baselines (Apache-2.0 harness at OpenRSI-Foundation/openphysics-bench). Across 1,200 6-hour runs, agents advanced beyond references on 30 of 41 open problems, yielding 35 new results.",
  },
];
