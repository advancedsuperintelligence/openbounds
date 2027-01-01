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
  {
    slug: "lsernau/abc-lean",
    url: "https://github.com/lsernau/abc-lean",
    license: "Apache-2.0",
    tag: "abc + RH (Lean)",
    kicker: "Readable Mathlib Lean 4 Rewriting of Alpoge et al. Proofs",
    description:
      "Shorter, readable Lean v4.36.0 + Mathlib rewriting by Luke Sernau with Claude (Dec 18, 2026, commit 6b1a33c1a329, 2,515 Lean files; research artifact, not maintained) of the Alpoge et al. proofs of abc, Riemann, Vojta, and Artin in one Mathlib tree using standard axioms only (propext, Classical.choice, Quot.sound; zero sorry/axiom/native_decide outside Palomar statement-only Challenge.lean; no public GitHub Actions CI run; statement semantics and external peer review under community audit).",
  },
  {
    slug: "dlubarov/lean-matrix-multiplication",
    url: "https://github.com/dlubarov/lean-matrix-multiplication",
    license: "Apache-2.0",
    tag: "MatMul Bounds",
    kicker: "Optimal Commutative m x 2 by 2 x n Matrix Multiplication in Lean 4",
    description:
      "Lean v4.37.0 + Mathlib v4.37.0 formalization (Dec 18, 2026, commit b60d3df336a9, 14 Lean files; AI-assisted) proving that multiplying an m x 2 by 2 x n matrix takes exactly mn + m + n - 1 products of linear forms over any nonzero commutative ring with identity (e.g. 14 for 3x2x3, 18 for 3x2x4), plus general inner-dimension lower bounds. Zero sorry/axiom/native_decide; public GitHub Actions CI run #50385153287 passed lake build, Audit.lean, and leanchecker -v Minors.",
  },
  {
    slug: "Arnav123-s/noisy-boolean-circuit-bounds",
    url: "https://github.com/Arnav123-s/noisy-boolean-circuit-bounds",
    license: "Apache-2.0",
    tag: "Circuit Bounds",
    kicker: "Strict Noisy Boolean Circuit Upper Bounds in Lean 4",
    description:
      "Lean v4.19.0 formalization (Dec 19, 2026, commit f8810b10218a, 327 Lean files) proving strict upper bounds improving the Evans-Schulman noise threshold for noisy Boolean circuits at every fan-in k >= 2 (e.g. delta_3 = 0.205305 vs Evans-Schulman ~0.211325) plus thresholds for designed fault laws with limited independence. Zero sorry/axiom/native_decide; no public GitHub Actions CI run; external peer review pending.",
  },
  {
    slug: "shaivsaga/formal-math-shelf",
    url: "https://github.com/shaivsaga/formal-math-shelf",
    license: "Apache-2.0",
    tag: "pp.all Ledger",
    kicker: "Standalone Lean 4.34.1 Formalizations & pp.all Receipt Ledger",
    description:
      "Standalone Lean v4.34.1 (Mathlib d13f23b723b8) formalizations and SHA-256 pp.all receipt ledger (Dec 19, 2026, commit 60781f43a1a3, 20 Lean files, Zenodo DOI 10.5281/zenodo.25416057) covering Erdos #256 distinct-exponent bound log f*(n) = O(sqrt(n log n)), Chung's central binomial GCD partial bound, and Written on the Wall II graph counterexamples (WOWII 422a, 58, 181, 327, 103). Zero sorry/axiom/native_decide; standard axioms only; author-reported single-kernel verification (no public CI run), unrefereed, Palomar registration pending.",
  },
  {
    slug: "truth-mines/moser-worm-direct-cover",
    url: "https://github.com/truth-mines/moser-worm-direct-cover",
    live_url: "https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-12-000007",
    license: "MIT",
    tag: "PALOMAR-000007",
    kicker: "Moser's Worm Problem SE(2) Universal Cover (Area < 0.25780535)",
    description:
      "Lean v4.35.0 + Mathlib formalization (commit 8c9f6fe9a80e, 18 Lean files, MIT) proving a convex mirror-symmetric kite SE(2) universal cover for Moser's worm problem with exact area 6586486847528767067 / 25548294529600000000 (~0.257805343519) plus a chirality obstruction for Keller's E(2) quadrilateral. Zero sorry/axiom/native_decide outside Palomar statement-only Challenge.lean; public CI preflight #48610760985 passed; independently attested in Palomar Registry (PALOMAR-2026-12-12-000007 v1, run #48665656356 via con-ron + nanoda) and linked in merged google-deepmind/formal-conjectures PR #10789 (Dec 18, 2026).",
  },
  {
    slug: "lanyonai/MaxwellEquations",
    url: "https://github.com/lanyonai/MaxwellEquations",
    license: "MIT",
    tag: "Lean 4 + Rocq",
    kicker: "Formally Verified C Numerical PDE Solvers (Lanyon Flagship)",
    description:
      "Representative flagship of Lanyon's 7 public verified C PDE/physics solver repos (MIT siblings: GeneralRelativisticMaxwell, IdealMHD, BurgersEquation, ElectrostaticVlasov, CompressibleEuler; plus AdvectionDiffusion without a license file). Commit 37061ddff1b2 (Dec 19, 2026) ships 14 C implementations (28,141 LOC) for 1D/2D/3D Maxwell and perfectly hyperbolic Maxwell solvers (2nd-order finite volume, p=1/p=2 DG) paired with 14 transpiled Lean 4 files (46,674 LOC, zero sorry/axiom) and 14 Rocq .v files (51,717 LOC). Caveats: no public GitHub Actions CI run or standalone Lake/Rocq manifest; transpiled from Lanyon's internal IEEE-754 symbolic prover; independent kernel replay and peer review pending.",
  },
  {
    slug: "1337isnot1337/bsd-further",
    url: "https://github.com/1337isnot1337/bsd-further",
    license: "Apache-2.0",
    tag: "Weak BSD (Lean)",
    kicker: "Ongoing Simplification of Weak BSD over Q in Lean 4",
    description:
      "Ongoing Lean v4.34.1 effort (commit 21bbbb48bbe0, Dec 20, 2026, Apache-2.0) shortening and clarifying WeierstrassCurve.Affine.Rat.weakBSD from OpenAI Math result 386 (down from 14,694 modules / 2,088,968 lines to 13,749 modules / 1,844,771 lines at 4c809987: 6.43% fewer modules, 11.69% fewer lines). Public GitHub Actions run #50665788213 checked all 13,753 modules and weakBSD at d28fc4c4 with standard axioms only (propext, Classical.choice, Quot.sound); latest independent comparator check covers fd534782; subsequent PRs through HEAD pass lint/import CI while full Lean rebuild and external peer review remain ongoing.",
  },
  {
    slug: "RattleSQL/RattleSQL",
    url: "https://github.com/RattleSQL/RattleSQL",
    live_url: "https://rattlesql.dev",
    license: "MIT",
    tag: "Rattle + AnTT",
    kicker: "From-Scratch SQLite Rebuild in Anthropic's Rattle Language",
    description:
      "From-scratch SQLite rebuild in Anthropic's Rattle verification language (commit 10055da1fd6a, Dec 20, 2026, MIT, rattlesql.dev) spanning 38 Rattle (.rt) source files and 5 AnTT (.antt) spec/proof files covering wire varint decoding, B-tree reader, experimental writer, and crash-recovery transactions. Public GitHub Actions CI (Reader #50688980479, Pages #50688980429) passes on HEAD; v0.1.0 read-only CLI matches SQLite across 13 tables (102,197 rows) and 36 queries on main. Caveats: experimental writer and full SQLite parity remain in progress, and formal guarantees inherit Rattle/AnTT's research-preview threat model.",
  },
  {
    slug: "LckyLke/wilf-six",
    url: "https://github.com/LckyLke/wilf-six",
    license: "Apache-2.0",
    tag: "Wilf e <= 6",
    kicker: "Kernel-Checked Lean 4 Proof of Wilf's Inequality for e <= 6",
    description:
      "Lean v4.36.0 + Mathlib formalization by Luke Friedrichs (commit 35dcfbb89973, Dec 20, 2026, 220 Lean files, Apache-2.0) proving Wilf.wilf_six_plain (Wilf's inequality c <= e|L| for every numerical semigroup of embedding dimension e <= 6) via 4,544 decide +kernel reductions with no external solver. Zero sorry and zero native_decide across the repo (4 axiom declarations appear only in scratch research/ files outside Wilf/). Public GitHub Actions CI (#50619448338) and Palomar mechanical preflight (#50621942767) passed; independent Palomar registry attestation and external peer review pending.",
  },
  {
    slug: "josephbebel/lean-pcp-ug",
    url: "https://github.com/josephbebel/lean-pcp-ug",
    license: "Apache-2.0",
    tag: "PCP & UG Libs",
    kicker: "Lean 4 PCP, Unique Games & Fourier/Grassmann/Expander Libraries",
    description:
      "Lean v4.37.0 + Mathlib formalization suite (commit 0b5a1ad593fb, Dec 20, 2026, 9,933 Lean files, Apache-2.0) covering PCP, Unique Games, and hardness-of-approximation results (including corrected 251-query ABSSW binary PCP, BGHSV05 Theorem 2.5, and Rich Games hypercontractivity/long-code test) plus reusable Boolean/slice Fourier, Grassmann geometry, Gaussian analysis, error-correcting code, and expander libraries. Caveats: no public GitHub Actions CI run; repo contains sorry (46 matches across withdrawn/WIP modules), custom axiom declarations (56 matches), and native_decide (14 matches for finite checks); README instructs checking #print axioms per target theorem; external peer review pending.",
  },
  {
    slug: "gaato/math",
    url: "https://github.com/gaato/math",
    live_url: "https://palomar-registry.org/?repo=gaato/math",
    license: "Apache-2.0",
    tag: "Palomar Suite",
    kicker: "Palomar-Registered Arithmetic Derivatives & Number Theory in Lean 4",
    description:
      "Lean v4.37.1 formalization suite by Gakuto Furuya (commit a628b9cb0020, Dec 20, 2026, 978 Lean files across 12 projects and 63 comparison targets; Apache-2.0 code/Lean, CC BY 4.0 paper) focusing on arithmetic derivatives and number theory, including elementary proofs of Ufnarovski-Ahlander Conjectures 15-16 (Hexagon 2612.04826v1). Zero native_decide; sorry appears only in the 12 Palomar statement-only Challenge.lean files; public GitHub Actions Lean builds (#50625356996) and Palomar preflight (#50624024016) passed (LaTeX Paper checks #50625357080 failed on HEAD); 3 projects independently attested in Palomar Registry (PALOMAR-2026-12-20-000015, 000016, 000017); external peer review pending.",
  },
  {
    slug: "feixukeji/restricted-burnside-4-5",
    url: "https://github.com/feixukeji/restricted-burnside-4-5",
    license: "Apache-2.0",
    tag: "|R(4,5)| = 5^85380",
    kicker: "Lean 4.28 & C++ Verification of Restricted Burnside Group R(4,5)",
    description:
      "Paper and formal Lean v4.28.0 + C++/Python verification suite by Xulei Sun and Ruiyang Hu (commit 298c679a0c05, Dec 20, 2026, 167 Lean files; Apache-2.0 code/data/Lean, CC BY 4.0 paper) proving |R(4,5)| = 5^85380 and nilpotency class 20 via R45.exact_R45 : R45.Exact (Theorem 2's Lie-ring identification is outside Lean). Zero sorry in Lean source; author-reported offline replay logs (~8.6 h summed Lean build, 66.17 GiB peak RAM) in anc/reference/lean/axioms.txt show propext, Classical.choice, Quot.sound plus Lean.ofReduceBool and Lean.trustCompiler (compiled evaluation for large finite checks); no public GitHub Actions CI run; independent replay and external peer review pending.",
  },
  {
    slug: "b-mehta/OpenAIproofs",
    url: "https://github.com/b-mehta/OpenAIproofs",
    license: "Apache-2.0",
    tag: "Lean v4.36.0",
    kicker: "Trimmed Lean 4.36 Port of Selected OpenAI Math Proofs",
    description:
      "Bhavik Mehta's trimmed Lean v4.36.0 + Mathlib-only port (commit 12648d56eae5, Dec 21, 2026, 2,825 Lean files total; 2,817 modules / 588,268 lines under OAI/, carved from 211,584 upstream modules in openai/math) covering 7 comparator targets across 5 families (EffectiveABC, ExtendedRiemannHypothesis, HeckeArtin, EffectiveVojta, Schanuel, Beal, FermatLastTheorem; ComparatorChallenges/*.json included). Not affiliated with or endorsed by OpenAI; author-reported scratch build completes all six targets together in 471s wall / 17.8 GiB peak RAM; no public GitHub Actions CI run; statement semantics and external peer review remain under community audit.",
  },
  {
    slug: "pae-labs/Refuto",
    url: "https://github.com/pae-labs/Refuto",
    live_url: "https://arxiv.org/abs/2612.29792",
    license: "MIT",
    tag: "arXiv:2612.29792",
    kicker: "Specification-Bug Refutation for Kernel-Checked Lean 4 Proofs",
    description:
      "Formal-specification testing framework (commit 7fa4b50aceee, Dec 21, 2026, MIT, arXiv:2612.29792, 153 Python files, 71 Lean files) that checks whether kernel-checked Lean 4 theorems capture their intended mathematical claims by hunting contradictory/vacuous hypotheses, definition disagreements, and statement-vs-manuscript discrepancies inside a Linux bubblewrap/elan sandbox. Public GitHub Actions CI (ci #50757784642) passes on HEAD. Caveats: human review is still required to confirm tests ask the right question, and bounded searches can exhaust budget without finding a discrepancy.",
  },
  {
    slug: "evale-notes/sl4-square-css-codes",
    url: "https://github.com/evale-notes/sl4-square-css-codes",
    license: "MIT",
    tag: "CSS Codes (Lean)",
    kicker: "Sharp Theta(N log N) CSS Distance-Product Bound in Lean 4.16",
    description:
      "Technical report and verification suite by E. Vale (commit 09ab3f978cff, Dec 21, 2026, MIT, Zenodo DOI 10.5281/zenodo.25484394) establishing a sharp Theta(N log N) distance-product bound for one-qubit CSS codes from all squares of bounded-degree graphs via 49-regular twisted Cayley graphs on SL_4(Z/(3*5^l)Z), a mod-15 filling certificate, and an F_4 reflection boundary. Backed by 3 standalone zero-Mathlib Core Lean v4.16.0 files and a zero-dependency Python verifier (repro/run.py). Caveats: author-reported offline verification only (no public GitHub Actions CI run); external peer review pending.",
  },
  {
    slug: "evale-notes/transversal-ccz-rigidity",
    url: "https://github.com/evale-notes/transversal-ccz-rigidity",
    license: "MIT",
    tag: "CCZ Rigidity",
    kicker: "Zero-Axiom Lean 4.16 Proofs of Transversal CCZ Matching Rigidity",
    description:
      "Technical report and offline verification suite by E. Vale (commit bf62bc2710dd, Dec 21, 2026, MIT, Zenodo DOI 10.5281/zenodo.25490851) proving rigidity of low-weight transversal CCZ matchings on three binary CSS blocks (for w_X <= 8: d_Z = 3, k/n <= 1/15, kd^2/n <= 3/5), backed by 2 zero-Mathlib Core Lean v4.16.0 files (Extension.lean, Matching.lean; 26 named zero-axiom declarations), 15 SHA-256-manifested JSON tables, and a zero-dependency Python harness (repro/run.py). Caveats: author-reported offline runs only (no public GitHub Actions CI run); global extension at w_X = 10, 12 remains open; external peer review pending.",
  },
  {
    slug: "AlexxRussell/erdos-436-parts-ii-palomar",
    url: "https://github.com/AlexxRussell/erdos-436-parts-ii-palomar",
    license: "Apache-2.0",
    tag: "Erdos #436 (ii)",
    kicker: "Palomar Lean 4.37.0 Package for Erdos Problem #436 Part (ii)",
    description:
      "Palomar Registry Lean v4.37.0 module-mode package by Alexander J. D. Russell (commit 390af4092413, Dec 21, 2026, Apache-2.0, Zenodo DOI 10.5281/zenodo.25476716) unconditionally proving Erdos436.erdos_436.parts.ii (Lambda(k, 3) < infinity for all odd k >= 3) and strict positive natural density against DeepMind FormalConjectures/ErdosProblems/436.lean (Erdos436Challenge.lean, Erdos436Core.lean, Erdos436Solution.lean; comparator.json permits only propext, Quot.sound, Classical.choice). Caveats: relies on pinned upstream Vulkin-prog/affine-elliott and GRH ports; no public GitHub Actions CI run; independent Palomar Registry attestation and external peer review pending.",
  },
  {
    slug: "tunaovul/erdos857-sunflower-m8",
    url: "https://github.com/tunaovul/erdos857-sunflower-m8",
    license: "Apache-2.0",
    tag: "M(8) = 45",
    kicker: "Lean 4 Proof & Independent Searches for Sunflower Bound M(8) = 45",
    description:
      "Lean v4.33.1 + Mathlib formalization (commit 0c625b57b779, Dec 21, 2026, Apache-2.0, 72 Lean files) paired with an explicit 45-set construction (programs/search/construct.py) and two independent C++ exhaustive searches establishing M(8) = 45 (m(8,3) = 46, largest sunflower-free family on 8 points, Erdos #857 exact value). Caveats: author-reported ~20 min single-core local Lean build and Check.lean axiom inspection only (no public GitHub Actions CI run); independent replay and external peer review pending.",
  },
  {
    slug: "Sinity/odd-upper-counts",
    url: "https://github.com/Sinity/odd-upper-counts",
    live_url: "https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-21-000034&version=1",
    license: "Apache-2.0",
    tag: "PALOMAR-000034",
    kicker: "Lean 4.37.1 Proof of Odd Upper-Count Set Family Asymptotic (MO #420184)",
    description:
      "Lean v4.37.1 formalization (commit 42979445afd6, Dec 21, 2026, Apache-2.0, Hexagon 2612.05298) proving lim_{n->infinity} (log_2 F_n) / 2^n = log_2(3/2) for families of subsets where every member is contained in an odd number of members, answering MathOverflow #420184. Registered in Palomar Registry (PALOMAR-2026-12-21-000034 v1). Caveats: no public GitHub Actions CI run in repo; external peer review pending.",
  },
  {
    slug: "UnknownHacker1/unbeatable",
    url: "https://github.com/UnknownHacker1/unbeatable",
    live_url: "https://unknownhacker1.github.io/unbeatable/",
    license: "Apache-2.0",
    tag: "Rattle x86",
    kicker: "Connect Four Solver Proved Down to x86-64 Bytes in Rattle",
    description:
      "Connect Four first-player solver written in Anthropic's Rattle (commit 1acfb6a119d6, Dec 21, 2026, Apache-2.0, 3 .rt files, 145 .antt proof files) proved under x86-model down to x86-64 machine code to never lose or draw and to finish by move 21, verifying an untrusted-search 135,585-entry opening table via Tree.antt, with a live playable web demo. Public GitHub Pages CI (#50855063920) passes for the site; no public Rattle/AnTT build CI run; formal guarantees inherit Rattle/AnTT's research-preview threat model.",
  },
  {
    slug: "krukah/nlhe",
    url: "https://github.com/krukah/nlhe",
    license: "Apache-2.0",
    tag: "Exact CFR (Lean)",
    kicker: "Exact Rational CFR, Cast Proofs & No-Limit Hold'em in Lean 4",
    description:
      "Lean v4.36.0 + Mathlib formalization (commit 1e4015631663, Dec 21, 2026, Apache-2.0, 280 Lean files) built on krukah/mccfr implementing exact vanilla Counterfactual Regret Minimization over Q (Kuhn, Leduc, RPS), real-cast equivalence proofs (Compute.casts_cfrVanilla), and No-Limit Hold'em game logic, with #guard_msgs-pinned standard axioms (propext, Classical.choice, Quot.sound) in src/Axioms.lean. Public GitHub Actions CI (Lean Action CI #50745621210, Format & Lint #50745621265) passes on HEAD; external peer review pending.",
  },
  {
    slug: "vepharix/MathGalaxy",
    url: "https://github.com/vepharix/MathGalaxy",
    live_url: "https://vepharix.github.io/MathGalaxy/",
    license: "Apache-2.0",
    tag: "3D Mathlib Map",
    kicker: "Interactive 3D Lean 4 & Mathlib Dependency Explorer",
    description:
      "Interactive 3D WebGL explorer for Lean 4 / Mathlib concept and proof dependencies (commit 58582d0e8ed4, Dec 21, 2026, Apache-2.0, v1.1; 37 Python files, 6 Lean extractor files) mapping 7,316 nodes (6,970 declarations, 346 Mathlib directories), 609,855 dependency edges, and 31 step-by-step proof routes. Public GitHub Pages CI (#50728357832) passes. Caveat: README explicitly notes Chinese labels, explanations, and proof prose are LLM-generated and not expert-reviewed.",
  },
  {
    slug: "notrabbits/rattle-couplet",
    url: "https://github.com/notrabbits/rattle-couplet",
    license: "Apache-2.0",
    tag: "Rattle Specs",
    kicker: "Contract Determinism & Ambiguity Checker for Rattle",
    description:
      "Unofficial Rattle specification-completeness checker (commit ddc2f5a80bde, Dec 21, 2026, Apache-2.0, 138 .rt files, 106 .antt proof files) that checks whether a Rattle function's ensures contract uniquely pins down its output: either AnTT checks a uniqueness proof, or Couplet exhibits a concrete input with two Rattle-verified implementations returning distinct outputs. Caveats: unofficial research tool; no public GitHub Actions CI run; inherits Rattle/AnTT's research-preview threat model.",
  },
  {
    slug: "maxjski/rattle-utf8",
    url: "https://github.com/maxjski/rattle-utf8",
    license: "Apache-2.0",
    tag: "AVX2 + AnTT",
    kicker: "Formally Verified AVX2 UTF-8 Validator in Rattle",
    description:
      "AVX2 UTF-8 validator for x86-64 Linux written in Anthropic's Rattle (commit f103a5fe9162, Dec 21, 2026, Apache-2.0, 2 .rt files, 21 .antt proof files) with machine-checked AnTT proofs establishing both directions of (result = true) <-> IsUtf8 bytes.now down to AVX2 assembly. Author-reported KVM guest benchmarks vs simdutf 9.6.0 (Haswell AVX2, 64 KiB warm aligned buffers) report 1.01x on ASCII and 1.51x on 2-byte/3-byte text. Caveats: no bare-metal benchmarks yet; no public GitHub Actions CI run; inherits Rattle/AnTT's research-preview threat model.",
  },
  {
    slug: "anthropics/crypto-notes",
    url: "https://github.com/anthropics/crypto-notes",
    license: "CC0-1.0",
    tag: "222 Crypto Notes",
    kicker: "Anthropic Open-Source Cryptography Notes & Lean 4 Proofs",
    description:
      "Anthropic's public archive of 222 numbered cryptography research notes (notes/000001-threshold-ml-dsa through 000222-security-games-against-vcvio; commit a9d52cd52f43, Dec 22, 2026; dual-licensed CC0-1.0 or MIT) spanning 33,089+ Lean 4 files (sampled notes pin Lean v4.34.1), 5,004+ Rust files, and 4,104+ Python files across post-quantum signatures, KEMs, VOPRFs, ZK/MPC, and quantum security games. Caveats: presented as-is without warranty (PRs/issues disabled); no public Lean build CI (only dependency graph updates); repo-wide code search shows sorry (49 matches across controls/challenges), axiom (4,272 matches), and native_decide (26 matches), so each note requires individual axiom inspection and peer review.",
  },
  {
    slug: "leanprover-community/riemann-hypothesis",
    url: "https://github.com/leanprover-community/riemann-hypothesis",
    license: "Apache-2.0",
    tag: "RH + GRH (Lean)",
    kicker: "Community Lean 4 Cleanup of 2026 Alpoge RH & GRH Proofs",
    description:
      "Community-led Lean v4.38.0-rc2 cleanup and maintenance of the 2026 Alpoge proofs of the Riemann Hypothesis and GRH for Dirichlet L-functions (commit cd1812347050, Dec 21, 2026, Apache-2.0, 826 Lean files / ~306k LOC; based on lsernau/grh-lean 72fead102f66). src/Main.lean targets Mathlib's RiemannHypothesis plus four Dirichlet L-function zero theorems with Comparator setups against Challenge.lean and DeepMind FormalConjectures. Zero native_decide; sorry appears only in the 2 statement-only challenge files; public CI (batch building #52179534797, inbox #52180761506) passes on HEAD. Caveats: ongoing community refactoring; mathematical peer review and statement-semantics audit remain in progress.",
  },
  {
    slug: "formal-math-library/quantum-topology",
    url: "https://github.com/formal-math-library/quantum-topology",
    license: "Apache-2.0",
    tag: "1,819 Results",
    kicker: "Lean 4 Quantum Topology & Geometric Langlands Library",
    description:
      "Lean v4.33.1 library of quantum topology maintained by David Jordan and Shayne Longpre (commit 4934c65b02a1, Dec 23, 2026; Apache-2.0 code/Lean, CC-BY-4.0 English prose; not an officially supported Anthropic product) covering knots, braids, 3- and 4-manifolds, quantum groups, tensor categories, TFTs, knot homologies, and topological phases. Author-reported totals: 356,343 Lean files / 77M lines, 1,819 proved results across 421 pinnacles (380 fully proved including a characteristic-zero geometric Langlands formulation, 34 containing unproved conjectures, 5 where Lean contradicts the authors' reading of a listed source claim, 1 open, 1 unproved published result) plus 62 definition-agreement proofs. Caveats: author-reported pinnacles/axioms.csv lists standard axioms only with no custom axioms or native_decide (sorry only in *Statements.lean by design), but this exact copy has not been built in one run (built in shares across machines), no public Lean CI run exists, AI-judged definition audits can miss faults, and 4 pinnacles remain unfinished.",
  },
  {
    slug: "rattle-foundation/rattle",
    url: "https://github.com/rattle-foundation/rattle",
    live_url: "https://rattlefoundation.org",
    license: "Apache-2.0",
    tag: "Rattle + AnTT",
    kicker: "Community Continuation of Rattle Verified Systems Language",
    description:
      "Independent volunteer continuation of Anthropic's Rattle Rust-like verified systems language and AnTT cubical proof assistant (commit 75ab64c4d6e4, Dec 27, 2026, Apache-2.0, rattlefoundation.org; carrying on work from Open Rattle; not affiliated with Anthropic or Open Rattle). Ships Linux and Windows downloads, arm64-model and ptx-model directories alongside 5,381+ .rt, 36,660+ .antt, and 1,788+ .rs files. Caveats: active volunteer development; inherits Rattle/AnTT's documented threat model (rattle/docs/THREAT_MODEL.md: surface Rattle-to-MIR frontend is trusted, MIR-to-machine-code is proved, machine-code-to-CPU/OS is tested rather than proved).",
  },
  {
    slug: "leanprover/doppio",
    url: "https://github.com/leanprover/doppio",
    license: "Apache-2.0",
    tag: "Verified x86 Checker",
    kicker: "Neurocompiled x86-64 Lean Proof Checker with Binary Soundness Proof",
    description:
      "Official leanprover experimental research preview (commit 519cff12133e, Dec 24, 2026, Apache-2.0, Lean v4.37.0, 10,205 Lean files): con-leche Lean proof checker neurocompiled directly to x86-64 assembly (checker/bin/doppio) with a Lean soundness theorem (Doppio.sound) over the finished binary's SHA-256 bytes against the Kraken x86-64 model (exit 0 implies con-leche acceptance, set-theoretic model existence, and no proof of False/Empty). Author-reported Mathlib benchmark (Lean 4.38.0-rc1 export, 1 vCPU EC2 r7a.2xlarge): 99.1B instructions, 55.76s, 10.65 GiB peak RSS. Public Checker CI (#51612348104) passes on HEAD against archived Dec 2026 Lean Kernel Arena inputs. Caveats: unsupported research preview; full proof replay (check.sh / Verify release proofs) is manual on a large runner rather than automatic on every push; trusts the Kraken x86-64 model, Linux syscall behavior, and Lean's standard axioms.",
  },
  {
    slug: "google-deepmind/formal-papers-2023",
    url: "https://github.com/google-deepmind/formal-papers-2023",
    live_url: "https://google-deepmind.github.io/formal-papers/",
    license: "Apache-2.0",
    tag: "PaperLib 2023",
    kicker: "DeepMind PaperLib Lean 4 Formalizations of 2023 Papers",
    description:
      "Standalone Lean 4 formalizations of 2023 mathematics and computer science papers (commit b88130070ffb, Dec 23, 2026, Apache-2.0, 30,732 Lean files under arxiv/ and other/), built on Google DeepMind's shared PaperLib library. Public GitHub Actions Formal Papers CI (#51375681417) passes on HEAD. Not an officially supported Google product.",
  },
  {
    slug: "Krshs90/rattle-guard",
    url: "https://github.com/Krshs90/rattle-guard",
    live_url: "https://krshs90.github.io/rattle-guard/",
    license: "MIT",
    tag: "37 Audit Rules",
    kicker: "Static Contract Auditor & Cheat Synthesizer for Rattle",
    description:
      "Static contract auditor and counterexample/cheat synthesizer for Anthropic's Rattle (commit 12ae17f805b1, Dec 27, 2026, MIT; 76 Rust, 28 Python, 24 .rt, 16 .antt files; CLI, MCP, LSP, VS Code, GitHub Action) implementing 37 rules to catch weak or cheatable ensures contracts and skipped proofs (author-reported 227/232 weak PRs caught at 0.5% false-alarm rate). Public GitHub Actions CI (#52162379516) and Pages (#52162379580) pass on HEAD. Caveats: static rules and cheat synthesis are bounded heuristics; optional --run/--prove modes inherit Rattle/AnTT's research-preview threat model.",
  },
  {
    slug: "nouar-nour-eddine/sums-of-fractions-lean4",
    url: "https://github.com/nouar-nour-eddine/sums-of-fractions-lean4",
    license: "Apache-2.0",
    tag: "Lean v4.37.0-rc1",
    kicker: "Lean 4 Formalization of Non-Degenerate Sums of Fractions",
    description:
      "Lean v4.37.0-rc1 + Mathlib formalization by Nour Eddine Nouar (commit 0d28a9b082dc, Dec 23, 2026, Apache-2.0, 9 Lean files, Zenodo DOI 10.5281/zenodo.25564677, paper 10.5281/zenodo.25550487) proving SumsFractions.thm_fractions and thm_fractions_equal unconditionally, and assembly_thm_equation / assembly_cor_equation as explicit implications on Bloom-Kuperberg (BKHypothesis) and Heath-Brown (HBHypothesis) with no custom axioms. AxiomCheck.lean enforces standard axioms only (propext, Classical.choice, Quot.sound); public GitHub Actions Lean build (#51326005673) passes on HEAD. Caveats: Remarks 4.6 and 5.3 are not formalized; external peer review pending.",
  },
  {
    slug: "nouar-nour-eddine/fourth-moment-lean4",
    url: "https://github.com/nouar-nour-eddine/fourth-moment-lean4",
    license: "Apache-2.0",
    tag: "Fourth Moment",
    kicker: "Lean 4 Formalization of Fourth Moment of Reduced Residues",
    description:
      "Palomar-ready Lean v4.37.0-rc1 + Mathlib formalization by Nour Eddine Nouar (commit 98e1be19106d, Dec 26, 2026, Apache-2.0, 13 Lean files, Zenodo DOI 10.5281/zenodo.25427025, paper 10.5281/zenodo.25109588) proving the exact fourth-moment identity and Gaussian error bounds for reduced residues in short intervals (FourthMomentZ.thm_main, cor_moments, cor_R4, prop_P3, prop_sharph, rem_prime*) with explicit hypothesis arguments (HeathBrownBound, MS04R2Asymptotic) and zero sorry outside statement-only Challenge.lean. Public GitHub Actions Lean build (#51870102536) passes on HEAD; author-reported local unsandboxed lake comparator passed (nanoda + Lean kernel). Caveats: sandboxed Palomar Registry attestation and external peer review pending.",
  },
  {
    slug: "marikgoldstein/qed3-mass-gap",
    url: "https://github.com/marikgoldstein/qed3-mass-gap",
    license: "Apache-2.0",
    tag: "Scalar QED3",
    kicker: "Lean 4 Proof of Mass Gap in 3D Villain Abelian Higgs Model",
    description:
      "Paper and Lean v4.35.0-rc2 + Mathlib formalization by M. Goldstein and A. Guevara (commit ae798153b56c, Dec 22, 2026, Apache-2.0, 396 Lean files / ~194,300 lines, incorporating 28 files from Scott Armstrong's balaban-lean; AI-assisted) proving a mass gap mu > 0, reflection positivity, non-triviality, and non-Gaussianity for subsequential continuum limits of a family of 3D Villain lattice abelian Higgs (scalar QED3) models deep in the Higgs phase (RK.mainThmK, RK.mainThmK_couplings; author-reported zero sorry, standard axioms propext, Classical.choice, Quot.sound only). Caveats: no public GitHub Actions CI run; does not prove continuum-limit uniqueness, quantitative gap size, scattering interaction, strong-coupling/phase-transition behavior, or identification with the standard continuum abelian Higgs action; independent kernel replay and external peer review pending.",
  },
  {
    slug: "langify-org/weblib",
    url: "https://github.com/langify-org/weblib",
    license: "Apache-2.0",
    tag: "Web Standards",
    kicker: "Mathlib for the Web: Formalizing Web & IETF Standards in Lean 4",
    description:
      "Lean v4.37.1 library (commit 501706936078, Dec 23, 2026, Apache-2.0, 265 Lean files) formalizing Web and IETF specifications with parse/encode round-trip proofs, currently covering ABNF grammars, UTF-8 (RFC 3629), RFC 3339 dates, URI reference resolution, SSE parsing, JSON (RFC 8259), JSON Pointer (RFC 6901), JSON Schema 2020-12, and JSON-RPC 2.0. Public GitHub Actions Weblib CI (#51213492374) passes on HEAD. Caveats: early-stage library; broader HTTP, QUIC, HTML, OAuth, and W3C targets remain long-term roadmap items.",
  },
  {
    slug: "VeloGH/wavemuon",
    url: "https://github.com/VeloGH/wavemuon",
    license: "MIT",
    tag: "185 Lean Theorems",
    kicker: "WaveMuon v5.1.0 Fused Triton Kernels & Standalone Lean 4 Proofs",
    description:
      "WaveMuon v5.1.0 spectral matrix optimizer (commit 0d9eeda0853a, Dec 23, 2026, MIT; 30 Python/Triton files) combining fused bf16 X-Space and int8/log2-uint8 Triton kernels with a standalone zero-dependency Lean v4.37.1 proof file (lean/WaveMuon.lean, 3,255 lines, 185 theorems, verified zero sorry, zero custom axiom, zero native_decide, 60 #print axioms checks) covering scalar algebraic, polynomial cascade, and variational lemmas over OrderedCommRing / OrderedField. Caveats: no public GitHub Actions CI run; Lean proofs cover scalar algebraic/polynomial lemmas rather than the Triton GPU kernel implementations or author-reported A100 benchmarks; external peer review pending.",
  },
  {
    slug: "vjeux/slean",
    url: "https://github.com/vjeux/slean",
    live_url: "https://vjeux.github.io/slean/",
    license: "Apache-2.0",
    tag: "Fast Lean 4 CLI",
    kicker: "Drop-In Rust Lean 4 Toolchain Manager & Runner",
    description:
      "Drop-in Rust Lean 4 toolchain manager and runner (commit 341977048225, Dec 29, 2026, Apache-2.0, vjeux.github.io/slean) designed for fast cross-version Lean 4 execution and workspace caching. Public GitHub Actions Pages (#52443340517) and verify (#52426520342) runs pass. Caveats: third-party drop-in runner rather than official leanprover/elan; verify pinned toolchain compatibility per project.",
  },
  {
    slug: "pengzhang91/lean-ir-tool",
    url: "https://github.com/pengzhang91/lean-ir-tool",
    license: "Apache-2.0",
    tag: "Lean -> English",
    kicker: "Kernel-Verified Lean 4 Theorem-to-English Translator",
    description:
      "Lean 4 theorem-to-English translator (commit b68fea92f91e, Dec 29, 2026, Apache-2.0) pairing readable natural-language rendering of Lean 4 theorem statements with Lean kernel verification of the underlying definitions and statements. Public GitHub Actions Pages CI (#52561044938) passes. Caveats: prose translations still require human mathematical review for subtle specification semantics.",
  },
  {
    slug: "Halley-Lab/hee",
    url: "https://github.com/Halley-Lab/hee",
    live_url: "https://halley-lab.github.io/hee/",
    license: "MIT",
    tag: "Open Benchmark",
    kicker: "Humanity's Endless Exam: Co-Evolving Lean & Python Open-Problem Benchmark",
    description:
      "Co-evolving open-problem benchmark (commit 2661746789ab, Dec 29, 2026, MIT, halley-lab.github.io/hee) where humans and AI agents propose and solve problems in Lean 4 or Python; original problems still open after five days qualify for review, enter the active benchmark, and graduate to the solved dataset once resolved. Public GitHub Actions Triage CI (#52558063980) passes. Caveats: rolling community-curated benchmark; problem novelty and grading depend on ongoing triage review.",
  },
  {
    slug: "shergin/inlean",
    url: "https://github.com/shergin/inlean",
    license: "Apache-2.0",
    tag: "Inline Lean in Rust",
    kicker: "Embed Inline Lean 4 Directly Inside Rust Checked by the Lean Kernel",
    description:
      "Rust toolchain integration (commit d5d0aa2e9cc3, Dec 28, 2026, Apache-2.0) allowing inline Lean 4 code and proofs directly inside Rust source files, type-checked by the Lean 4 kernel and compiled to Rust. Public GitHub Actions CI (#52218419994) passes on HEAD. Caveats: early-stage compiler/macro bridge; verify FFI boundary and Rust-to-Lean semantic assumptions for safety-critical code.",
  },
  {
    slug: "kitproj/go2lean",
    url: "https://github.com/kitproj/go2lean",
    license: "MIT",
    tag: "Go -> Lean 4",
    kicker: "Translate Go Programs into Lean 4 for Formal Verification",
    description:
      "Go-to-Lean 4 translator (commit a60b32d866cc, Dec 29, 2026, MIT) that converts Go source programs into Lean 4 models for formal verification. Public GitHub Actions CI (#52561649306) passes on HEAD. Caveats: translation fidelity depends on the supported Go language subset and runtime/concurrency model.",
  },
  {
    slug: "ProofMesh-org/ProofMesh",
    url: "https://github.com/ProofMesh-org/ProofMesh",
    license: "MIT",
    tag: "MCP Sub-Lemma DAG",
    kicker: "Rust & Lean 4 Multi-Agent MCP Theorem-Proving Cluster",
    description:
      "Microservice-style Rust and Lean 4 multi-agent theorem-proving cluster (commit af623366b7ad, Dec 29, 2026, MIT) coordinating collaborative Lean 4 proof search over MCP with a closed sub-lemma DAG and cross-repo workbench workflows. Caveats: active multi-service architecture under rapid development; verify final Lean kernel builds independently.",
  },
  {
    slug: "HMarcusWH/Riemann-Encabulator-2",
    url: "https://github.com/HMarcusWH/Riemann-Encabulator-2",
    live_url: "https://allfatherbi.com/research/riemann-encabulator/",
    license: "Apache-2.0",
    tag: "Proof Certificates",
    kicker: "Dependency-Free Rust Exact Math & Portable Proof Certificate Verifier",
    description:
      "Exact mathematical computation and proof verification engine (commit 4dddfd116173, Dec 29, 2026, Apache-2.0, allfatherbi.com/research/riemann-encabulator/) with a dependency-free Rust core, extensible domains, portable proof certificates, MCP server, and Lean-formalized soundness results. Public GitHub Actions CI (Staged optional Rust profiles #52446402965, Encabulator MCP #52446402943, Research integration #52446402909) passes. Caveats: domain certificates and research modules remain under active development and external review.",
  },
  {
    slug: "matrujillo10/siv",
    url: "https://github.com/matrujillo10/siv",
    live_url: "https://sivlang.com",
    license: "Apache-2.0",
    tag: "Rust + Z3",
    kicker: "Static Rule & Invariant Conflict Checker for AI Agents",
    description:
      "Rust and Z3 static architectural rule and invariant conflict checker (commit ff6bf3738a8e, Dec 27, 2026, Apache-2.0, sivlang.com) that checks code, schemas, and infrastructure against explicit rules and uses Z3 to detect contradictions between rules for AI coding agents. Public GitHub Actions CI (#52143633608) and Site CI (#52143633632) pass on HEAD. Caveats: guarantees are bounded by the encoded architectural rule set and Z3 solver timeouts.",
  },
  {
    slug: "ersinkoc/proofonce",
    url: "https://github.com/ersinkoc/proofonce",
    license: "MIT",
    tag: "TS Contracts",
    kicker: "Rust & TypeScript Inline Contract Prover for TypeScript Functions",
    description:
      "Rust and TypeScript formal inline contract prover (commit 4cee4c3f7557, Dec 29, 2026, MIT) that verifies TypeScript functions against inline code contracts once rather than relying solely on repeated test runs. Public GitHub Actions CI (#52552899182), Binaries (#52552899152), and Website (#52552899221) pass on HEAD. Caveats: covers the supported TypeScript contract subset; external runtime and library boundaries remain unverified.",
  },
  {
    slug: "gosuda/verificable",
    url: "https://github.com/gosuda/verificable",
    license: "Apache-2.0",
    tag: "Rust + Lean + DST",
    kicker: "Rust Lean 4, Property-Based & Deterministic Simulation Testing with Replay",
    description:
      "Zero-configuration verification suite for Rust (commit f1d1bcbf9319, Dec 29, 2026, Apache-2.0) combining Lean 4 proofs, property-based testing, and deterministic simulation testing with exact replay of inputs, thread schedules, and network faults. Public GitHub Actions Verify (#52537586056), Platforms (#52537586160), and Windows amd64 (#52537586127) pass on HEAD. Caveats: simulation and property checks are bounded by explored schedules and test budgets.",
  },
  {
    slug: "MilesCranmer/julia2lean",
    url: "https://github.com/MilesCranmer/julia2lean",
    license: "Apache-2.0",
    tag: "Julia -> Lean 4",
    kicker: "Julia Lowered IR to Lean 4 Translator for Scientific Verification",
    description:
      "Research prototype by Miles Cranmer (commit fbfb6b847a0b, Dec 29, 2026, Apache-2.0) translating Julia's lowered IR into Lean 4 for formal verification of scientific computing routines. Caveats: explicitly flagged as an early research prototype; no public GitHub Actions CI run; semantics of translated Julia IR require careful manual audit.",
  },
  {
    slug: "zianyan233/lean-proof-audit",
    url: "https://github.com/zianyan233/lean-proof-audit",
    license: "Apache-2.0",
    tag: "Axiom Diff Guard",
    kicker: "Structural Compatibility & Axiom/Declaration Diff Guard for Lean 4",
    description:
      "Structural compatibility guard for built Lean 4 modules (commit b47980bcfae1, Dec 29, 2026, Apache-2.0) providing declaration and axiom diffs alongside explicit source-import impact planning to catch silent theorem-signature or axiom regressions. Public GitHub Actions CI (#52445610814) passes on HEAD. Caveats: inspects trusted built module metadata rather than replaying proofs from scratch.",
  },
  {
    slug: "Litenova-Solutions/LiteVerify",
    url: "https://github.com/Litenova-Solutions/LiteVerify",
    live_url: "https://www.litenova.solutions/LiteVerify",
    license: "MIT",
    tag: ".NET SMT + DST",
    kicker: "NativeAOT Verification Framework, Deterministic Sim Runner & SMT Prover",
    description:
      "Zero-reflection, NativeAOT verification framework for .NET 11 (commit a87e8a289725, Dec 28, 2026, MIT, litenova.solutions/LiteVerify) bundling a deterministic simulation runner and SMT theorem prover. Public GitHub Actions CI (#52370805587) and Release (#52363885002) pass on HEAD. Caveats: targets .NET 11 preview/NativeAOT ecosystems; verify SMT encoding fidelity for domain-specific invariants.",
  },
  {
    slug: "loading-R/lean-proof-assistant",
    url: "https://github.com/loading-R/lean-proof-assistant",
    license: "Apache-2.0",
    tag: "VS Code + Mathlib",
    kicker: "VS Code Lean 4 & Mathlib Proof Assistant",
    description:
      "VS Code extension for Lean 4 and Mathlib proof authoring (commit 91290eacaf13, Dec 28, 2026, Apache-2.0) supporting mechanical proof step completion, selected Lean error explanation, and Mathlib theorem lookup with bilingual zh/en UI and multi-provider/Codex backends. Caveats: no public GitHub Actions CI run; generated proof steps still require Lean 4 kernel checking.",
  },
  {
    slug: "verus-lang/verus",
    url: "https://github.com/verus-lang/verus",
    license: "MIT",
    tag: "Rust + SMT",
    kicker: "SMT-Backed Formal Verification for Low-Level Rust Systems Code",
    description:
      "SMT-backed formal verification tool for low-level Rust systems code (MIT, 4.5k+ stars) enabling engineers to write specifications and proofs directly in Rust and discharge proof obligations via Z3 without sacrificing systems-level performance or ownership checking.",
  },
  {
    slug: "constantterm/gln",
    url: "https://github.com/constantterm/gln",
    license: "Apache-2.0",
    tag: "Under Audit",
    kicker: "18.2M-Line Lean 4 & Mathlib Formalization Targeting Langlands & GRH",
    description:
      "Dec 29, 2026 18.2M-line Lean 4 / Mathlib formalization targeting Langlands functoriality and the Generalized Riemann Hypothesis (Apache-2.0, 2.3k+ stars). Caveats: under independent community audit; independent mathematician audit of the formal definitions, statement semantics, and proof closure is still ongoing, and neither GRH nor Langlands is peer-reviewed proved.",
  },
  {
    slug: "SRI-CSL/yices2",
    url: "https://github.com/SRI-CSL/yices2",
    license: "BSD-3-Clause",
    tag: "SMT Solver",
    kicker: "SRI Yices 2 High-Performance SMT Solver",
    description:
      "High-performance SMT solver developed by SRI Computer Science Laboratory (BSD-3-Clause) deciding formulas across linear/nonlinear arithmetic, bitvectors, uninterpreted functions, and arrays, widely used as a backend for formal verification and proof discharge.",
  },
  {
    slug: "leanprover-community/batteries",
    url: "https://github.com/leanprover-community/batteries",
    license: "Apache-2.0",
    tag: "Lean 4 Stdlib+",
    kicker: "Official Extended Standard Library for Lean 4",
    description:
      "Official community-maintained extended standard library for Lean 4 (Apache-2.0) providing foundational data structures, algorithms, tactics, and core lemmas shared beneath Mathlib and standalone Lean 4 verification projects.",
  },
  {
    slug: "Verified-zkEVM/ArkLib",
    url: "https://github.com/Verified-zkEVM/ArkLib",
    license: "Apache-2.0",
    tag: "ZK + Lean 4",
    kicker: "Formally Verified Arguments of Knowledge & IOPs in Lean 4",
    description:
      "Lean 4 library for formally verified Arguments of Knowledge, Interactive Oracle Proofs (IOPs), and cryptographic proof-system primitives (Apache-2.0) supporting machine-checked soundness and completeness proofs for zkEVM and SNARK protocols.",
  },
  {
    slug: "midspiral/LemmaScript",
    url: "https://github.com/midspiral/LemmaScript",
    license: "MIT",
    tag: "TS Prover",
    kicker: "Formal Verification Toolchain & Contract Prover for TypeScript",
    description:
      "Formal verification toolchain and contract prover for TypeScript (MIT) checking preconditions, postconditions, and invariants statically over TypeScript codebases. Caveats: covers the supported TypeScript language and contract subset; runtime FFI boundaries remain outside the static model.",
  },
  {
    slug: "lean-dojo/TorchLean",
    url: "https://github.com/lean-dojo/TorchLean",
    license: "MIT",
    tag: "Neural Net Verification",
    kicker: "Lean 4 Framework for Neural-Network Specification & Formal Verification",
    description:
      "Lean 4 framework from LeanDojo (MIT) for specifying and formally verifying neural-network architectures, numerical properties, and robustness bounds inside the Lean 4 proof assistant.",
  },
  {
    slug: "1337isnot1337/solved-conjectures",
    url: "https://github.com/1337isnot1337/solved-conjectures",
    license: "MIT",
    tag: "Lean 4 Conjectures",
    kicker: "Lean 4 Formalizations of Solved Mathematical Conjectures",
    description:
      "Collection of Lean 4 formalizations of solved mathematical conjectures (MIT). Caveats: inspect per-theorem axiom dependencies and independent statement-semantics audits before relying on individual formalizations.",
  },
  {
    slug: "theorem-labs/oss-verify-proofs",
    url: "https://github.com/theorem-labs/oss-verify-proofs",
    license: "MIT",
    tag: "Rocq + RISC-V",
    kicker: "Machine-Checked Rocq Proofs for OSS-Fuzz Targets on RISC-V",
    description:
      "Machine-checked Rocq proofs verifying open-source OSS-Fuzz targets compiled to RISC-V (MIT), providing end-to-end binary-level safety and functional correctness guarantees for real-world C/C++ libraries.",
  },
  {
    slug: "theorem-labs/oss-verify",
    url: "https://github.com/theorem-labs/oss-verify",
    license: "Apache-2.0",
    tag: "OSS-Fuzz + Rocq",
    kicker: "Enrollment & Verification Harness for Formally Verifying OSS-Fuzz Targets in Rocq",
    description:
      "Enrollment, build, and verification harness (Apache-2.0) for onboarding OSS-Fuzz projects into machine-checked Rocq formal verification pipelines targeting RISC-V binaries.",
  },
  {
    slug: "keplertech/kepler-formal",
    url: "https://github.com/keplertech/kepler-formal",
    license: "Apache-2.0",
    tag: "RTL Verification",
    kicker: "Open-Source Formal Property Verification & Equivalence Checking for Chip/RTL",
    description:
      "Open-source formal property verification and equivalence checking suite for chip and RTL hardware design (Apache-2.0), enabling automated checking of hardware invariants and synthesis equivalence.",
  },
  {
    slug: "plclub/hs-to-rocq",
    url: "https://github.com/plclub/hs-to-rocq",
    license: "MIT",
    tag: "Haskell -> Rocq",
    kicker: "Translate Haskell Source into Rocq for Machine-Checked Proofs",
    description:
      "Translator from Penn PLClub (MIT) converting real-world Haskell source code into Rocq (formerly Coq) definitions so developers can prove machine-checked functional correctness properties over existing Haskell libraries.",
  },
  {
    slug: "formalsec/smtml",
    url: "https://github.com/formalsec/smtml",
    license: "MIT",
    tag: "OCaml + SMT",
    kicker: "Multi-Backend SMT Solver Frontend for OCaml",
    description:
      "Multi-backend SMT solver frontend for OCaml (MIT) providing a unified typed AST, simplification pass, and solver interface across Z3, Bitwuzla, Colibri2, and other SMT backends for symbolic execution and formal analysis.",
  },
  {
    slug: "theorem-labs/rocq-linux-process-semantics",
    url: "https://github.com/theorem-labs/rocq-linux-process-semantics",
    license: "MIT",
    tag: "Linux + RISC-V",
    kicker: "Machine-Checked Rocq Semantics of a Linux Process Executing RISC-V",
    description:
      "Machine-checked Rocq formal semantics of a Linux user-space process executing RISC-V machine code (MIT), modeling memory, ELF loading, and system-call boundaries for binary-level verification.",
  },
  {
    slug: "MetaRocq/Rocq4All",
    url: "https://github.com/MetaRocq/Rocq4All",
    license: "MIT",
    tag: "Verified Type Checker",
    kicker: "Sound & Complete Type Checker for Lean & Rocq Verified Inside Rocq",
    description:
      "Sound and complete type checker for both Lean and Rocq formally verified inside Rocq (MIT) by the MetaRocq ecosystem, strengthening cross-prover kernel trust and independent proof checking.",
  },
  {
    slug: "google-deepmind/formal-papers-2024",
    url: "https://github.com/google-deepmind/formal-papers-2024",
    live_url: "https://google-deepmind.github.io/formal-papers/",
    license: "Apache-2.0",
    tag: "PaperLib 2024",
    kicker: "DeepMind PaperLib Lean 4 Formalizations of 2024 Papers",
    description:
      "Standalone Lean 4 formalizations of 2024 mathematics and computer science papers (Apache-2.0) built on Google DeepMind's shared PaperLib library. Not an officially supported Google product.",
  },
  {
    slug: "google-deepmind/formal-papers-2025",
    url: "https://github.com/google-deepmind/formal-papers-2025",
    live_url: "https://google-deepmind.github.io/formal-papers/",
    license: "Apache-2.0",
    tag: "PaperLib 2025",
    kicker: "DeepMind PaperLib Lean 4 Formalizations of 2025 Papers",
    description:
      "Standalone Lean 4 formalizations of 2025 mathematics and computer science papers (Apache-2.0) built on Google DeepMind's shared PaperLib library. Not an officially supported Google product.",
  },
  {
    slug: "ANRGUSC/proof-rosetta",
    url: "https://github.com/ANRGUSC/proof-rosetta",
    license: "BSD-3-Clause",
    tag: "Proof Explorer Skill",
    kicker: "Agent Skill for Source-Linked Lean Proof Explorers & Dashboards",
    description:
      "Agent skill from USC ANRG (BSD-3-Clause) for generating source-linked Lean proof explorers and verification progress dashboards that map mathematical prose directly to Lean declarations.",
  },
  {
    slug: "TensorLean/TensorLean",
    url: "https://github.com/TensorLean/TensorLean",
    live_url: "https://tensorlean.ai",
    license: "Apache-2.0",
    tag: "PTX + Lean 4",
    kicker: "Lean 4 Formal Verification for PTX GPU Kernels",
    description:
      "Lean 4 formal verification framework for NVIDIA PTX GPU kernels (Apache-2.0, tensorlean.ai), enabling machine-checked correctness proofs for high-performance tensor and GPU compute kernels.",
  },
  {
    slug: "nocompiler-dev/NoCompiler",
    url: "https://github.com/nocompiler-dev/NoCompiler",
    live_url: "https://nocompiler.dev",
    license: "Apache-2.0",
    tag: "Binary Proofs",
    kicker: "AI Binary Optimization with Lean 4 Equivalence Proofs",
    description:
      "AI-driven binary optimization toolchain (Apache-2.0, nocompiler.dev) that pairs aggressive low-level code optimization with machine-checked Lean 4 semantic equivalence proofs.",
  },
  {
    slug: "Verified-zkEVM/VCVio",
    url: "https://github.com/Verified-zkEVM/VCVio",
    license: "Apache-2.0",
    tag: "Crypto + Lean 4",
    kicker: "Lean 4 Cryptographic Proofs & Probabilistic Computation Bounds",
    description:
      "Lean 4 library for game-based cryptographic security proofs and probabilistic oracle computation bounds (Apache-2.0), providing reusable abstractions for verifying concrete security reductions.",
  },
  {
    slug: "chasenorman/CanonicalLean",
    url: "https://github.com/chasenorman/CanonicalLean",
    live_url: "https://chasenorman.com",
    license: "MIT",
    tag: "Term Search Tactic",
    kicker: "Lean 4 Tactic for Canonical Automated Term Search",
    description:
      "Lean 4 tactic integrating the Canonical automated type-inhabitation and term-search prover (MIT, chasenorman.com) to discharge dependent-type proof obligations automatically inside Lean.",
  },
  {
    slug: "pmocz/noether",
    url: "https://github.com/pmocz/noether",
    license: "Apache-2.0",
    tag: "Python/JAX -> Lean",
    kicker: "Prove Mathematical Statements About Python/JAX Code in Lean 4",
    description:
      "Formal verification bridge (Apache-2.0) that translates scientific Python and JAX code into Lean 4 so researchers can prove mathematical properties and invariants directly over numerical routines.",
  },
  {
    slug: "awslabs/AutoCorrode",
    url: "https://github.com/awslabs/AutoCorrode",
    license: "MIT",
    tag: "Isabelle/HOL",
    kicker: "AWS Labs Formal Verification Infrastructure for Isabelle/HOL",
    description:
      "Formal verification infrastructure from AWS Labs (MIT) supporting automated proof engineering and systems verification workflows in Isabelle/HOL.",
  },
  {
    slug: "lisresearchgroup/math-rsi",
    url: "https://github.com/lisresearchgroup/math-rsi",
    live_url: "https://lisresearchgroup.github.io/math-rsi/",
    license: "MIT",
    tag: "Lean 4 + DRAT",
    kicker: "Self-Improving Mathematical Discovery Harness with Lean 4 & DRAT Proofs",
    description:
      "Self-improving mathematical discovery harness (MIT, lisresearchgroup.github.io/math-rsi/) combining automated conjecture/proof iteration with machine-checked Lean 4 and SAT DRAT proof verification.",
  },
  {
    slug: "conao3/lean-leanfran",
    url: "https://github.com/conao3/lean-leanfran",
    license: "Apache-2.0",
    tag: "Multi-Lang FFI",
    kicker: "Embed Lean 4 Proofs Across Rust, Python, TS, Go, C, Zig & C++ FFI",
    description:
      "Multi-language verification bridge (Apache-2.0) embedding Lean 4 specifications and proofs across Rust, Python, TypeScript, Go, C, Zig, and C++ codebases and FFI boundaries.",
  },
  {
    slug: "lfglabs-dev/turbo-lean",
    url: "https://github.com/lfglabs-dev/turbo-lean",
    live_url: "https://veritylabs.dev/tools",
    license: "MIT",
    tag: "Fast Lake + MCP",
    kicker: "Content-Addressed Incremental Verifier, Parallel Lake & Zygote MCP Daemon",
    description:
      "High-throughput Lean 4 build and verification accelerator (MIT, veritylabs.dev/tools) combining a content-addressed incremental verifier, parallel Lake orchestrator, and Zygote MCP daemon.",
  },
  {
    slug: "cool-japan/oxiz",
    url: "https://github.com/cool-japan/oxiz",
    license: "Apache-2.0",
    tag: "Pure-Rust SMT",
    kicker: "Pure-Rust SMT Solver Reimplementing Z3 with Zero C/C++ FFI",
    description:
      "Pure-Rust SMT solver (Apache-2.0) reimplementing core Z3 decision procedures with zero C/C++ FFI for memory-safe, portable integration into Rust verification tools and proof assistants.",
  },
  {
    slug: "agenticsnz/unsorry",
    url: "https://github.com/agenticsnz/unsorry",
    live_url: "https://unsorry.agentics.org.nz/",
    license: "Apache-2.0",
    tag: "Zero-Sorry Agents",
    kicker: "Distributed Autonomous LLM Theorem Proving in Lean 4 with Kernel Gate",
    description:
      "Distributed autonomous LLM theorem-proving orchestrator for Lean 4 (Apache-2.0, unsorry.agentics.org.nz/) enforcing a strict Lean kernel gate and zero-sorry acceptance across proof search workers.",
  },
  {
    slug: "k3nfalt/longtails",
    url: "https://github.com/k3nfalt/longtails",
    license: "Apache-2.0",
    tag: "Optimization Bounds",
    kicker: "Lean 4 Automated Optimization Research with Verified Convergence Bounds",
    description:
      "Lean 4 formalization and automated optimization research repository (Apache-2.0) establishing machine-checked convergence rates and oracle complexity bounds.",
  },
  {
    slug: "lfglabs-dev/lean-native",
    url: "https://github.com/lfglabs-dev/lean-native",
    live_url: "https://veritylabs.dev/tools",
    license: "MIT",
    tag: "Verified Backend",
    kicker: "Formally Verified Optimizing Compiler Backend for Lean 4",
    description:
      "Formally verified optimizing compiler backend for Lean 4 (MIT, veritylabs.dev/tools) targeting native code generation with machine-checked compilation correctness.",
  },
  {
    slug: "Robby955/FormalSLT",
    url: "https://github.com/Robby955/FormalSLT",
    live_url: "https://robby955.github.io/FormalSLT/",
    license: "MIT",
    tag: "SLT Bounds (Lean)",
    kicker: "Machine-Checked Statistical Learning Theory Bounds in Lean 4",
    description:
      "Lean 4 formalization of statistical learning theory (MIT, robby955.github.io/FormalSLT/) providing machine-checked generalization, concentration, and sample-complexity bounds.",
  },
  {
    slug: "facebookresearch/lean_kernel_verify",
    url: "https://github.com/facebookresearch/lean_kernel_verify",
    license: "MIT",
    tag: "Meta FAIR PTX",
    kicker: "Meta FAIR Mechanical Lean 4 Verifier for GPU PTX Kernels",
    description:
      "Meta FAIR mechanical Lean 4 verification harness for GPU PTX kernels (MIT), checking functional equivalence and low-level kernel invariants inside Lean 4.",
  },
  {
    slug: "leansolving/SqueezeBench",
    url: "https://github.com/leansolving/SqueezeBench",
    license: "Apache-2.0",
    tag: "Combinatorics Bounds",
    kicker: "Lean 4-Verified Bounds Benchmark for Extremal Combinatorics",
    description:
      "Lean 4-verified bounds benchmark for extremal combinatorics (Apache-2.0) evaluating AI provers and formalization pipelines on tightening machine-checked combinatorial inequalities.",
  },
  {
    slug: "model-checking/kani",
    url: "https://github.com/model-checking/kani",
    license: "Apache-2.0",
    tag: "Rust Model Checker",
    kicker: "Bit-Precise Bounded Model Checker for Rust Programs",
    description:
      "Bit-precise bounded model checker for Rust programs (Apache-2.0) verifying memory safety, assertion contracts, and arithmetic invariants over real-world Rust crates.",
  },
  {
    slug: "FStarLang/FStar",
    url: "https://github.com/FStarLang/FStar",
    license: "Apache-2.0",
    tag: "Dependent Types + SMT",
    kicker: "Proof-Oriented Language Combining Dependent Types & SMT Verification",
    description:
      "Proof-oriented programming language (Apache-2.0) combining dependent types, monadic effects, and SMT-backed verification for building machine-checked cryptographic and systems code.",
  },
  {
    slug: "ImperialCollegeLondon/FLT",
    url: "https://github.com/ImperialCollegeLondon/FLT",
    license: "Apache-2.0",
    tag: "Lean 4 Blueprint",
    kicker: "Collaborative Lean 4 Formalization of Fermat's Last Theorem",
    description:
      "Collaborative Lean 4 formalization of Fermat's Last Theorem (Apache-2.0) led by Imperial College London, driving large-scale blueprint-coordinated formalization workflows over Mathlib.",
  },
  {
    slug: "egraphs-good/egglog",
    url: "https://github.com/egraphs-good/egglog",
    license: "MIT",
    tag: "E-Graphs + Datalog",
    kicker: "Unifies E-Graphs & Datalog for Equality Saturation & Proof-Producing Optimization",
    description:
      "Equality saturation and Datalog engine (MIT) unifying e-graphs with relational fixed-point reasoning for program optimization, term rewriting, and proof-producing algebraic simplification.",
  },
  {
    slug: "leanprover-community/aesop",
    url: "https://github.com/leanprover-community/aesop",
    license: "Apache-2.0",
    tag: "Lean 4 Proof Search",
    kicker: "Extensible White-Box Best-First Proof Search Tactic for Lean 4",
    description:
      "Extensible white-box best-first proof search tactic for Lean 4 (Apache-2.0) supporting rule sets, safe/unsafe priorities, and automated proof-script generation across Mathlib.",
  },
  {
    slug: "FormalizedFormalLogic/Foundation",
    url: "https://github.com/FormalizedFormalLogic/Foundation",
    license: "Apache-2.0",
    tag: "Logic (Lean 4)",
    kicker: "Lean 4 Formalization of Mathematical Logic & Provability Logic",
    description:
      "Lean 4 formalization of mathematical logic, first-order arithmetic, and modal/provability logic (Apache-2.0), providing machine-checked foundations for metamathematics.",
  },
  {
    slug: "dwrensha/compfiles",
    url: "https://github.com/dwrensha/compfiles",
    license: "Apache-2.0",
    tag: "Olympiad Lean 4",
    kicker: "Curated Lean 4 Catalog of Competition & Olympiad Math Problems",
    description:
      "Curated Lean 4 catalog of competition and Olympiad mathematics problems with kernel-verified solutions (Apache-2.0), serving as a clean benchmark for automated theorem provers.",
  },
  {
    slug: "Verilean/sparkle",
    url: "https://github.com/Verilean/sparkle",
    license: "Apache-2.0",
    tag: "HDL + Lean 4",
    kicker: "Type-Safe Formally Verifiable HDL Compiler Written in Lean 4",
    description:
      "Type-safe, formally verifiable hardware description language compiler written in Lean 4 (Apache-2.0) for designing and proving correctness of digital hardware circuits.",
  },
  {
    slug: "philzook58/knuckledragger",
    url: "https://github.com/philzook58/knuckledragger",
    license: "MIT",
    tag: "Python + Z3/SMT",
    kicker: "Low-Ceremony Python Proof Assistant Backed by Z3/SMT",
    description:
      "Low-ceremony Python proof assistant backed by Z3 and SMT solvers (MIT), enabling rapid semi-automated mathematical proofs and verification workflows directly inside Python.",
  },
  {
    slug: "argumentcomputer/ix",
    url: "https://github.com/argumentcomputer/ix",
    license: "Apache-2.0",
    tag: "Lean 4 + zkSTARK",
    kicker: "Certified Lean 4 Compiler, Kernel & zkSTARK VM for Proof Attestation",
    description:
      "Certified Lean 4 compiler, kernel, and zkSTARK virtual machine (Apache-2.0) enabling succinct cryptographic attestation of Lean 4 proof-checking runs.",
  },
  {
    slug: "vihdzp/combinatorial-games",
    url: "https://github.com/vihdzp/combinatorial-games",
    license: "Apache-2.0",
    tag: "CGT (Lean 4)",
    kicker: "Machine-Checked Lean 4 Library for Combinatorial Game Theory",
    description:
      "Machine-checked Lean 4 library for combinatorial game theory and extremal structures (Apache-2.0), formalizing Conway games, surreal constructions, and game-value algebra.",
  },
  {
    slug: "fatihuzuntas/rattle-anything",
    url: "https://github.com/fatihuzuntas/rattle-anything",
    license: "MIT",
    tag: "Rattle Porting",
    kicker: "Ports Existing Code to Rattle, Differential-Tests Equivalence & Proves Contracts",
    description:
      "Automated porting workflow (MIT) that translates existing code into Anthropic's Rattle language, differential-tests behavioral equivalence, and proves formal contracts.",
  },
  {
    slug: "NousResearch/proof-finder",
    url: "https://github.com/NousResearch/proof-finder",
    license: "MIT",
    tag: "Autonomous Prover",
    kicker: "Autonomous Lean 4 Theorem Proving, Counterexample Disproof & Multi-Kernel Verification",
    description:
      "Autonomous Lean 4 theorem-proving and counterexample-disproof framework from Nous Research (MIT) combining proof search with multi-kernel verification checks.",
  },
  {
    slug: "cool-japan/oxilean",
    url: "https://github.com/cool-japan/oxilean",
    license: "Apache-2.0",
    tag: "Rust ITP",
    kicker: "High-Performance Interactive Theorem Prover Natively Integrated in Rust",
    description:
      "High-performance interactive theorem prover natively integrated in Rust (Apache-2.0) for fast proof checking and tight verification ergonomics in Rust ecosystems.",
  },
  {
    slug: "paiml/aprender-lean",
    url: "https://github.com/paiml/aprender-lean",
    license: "MIT",
    tag: "ML Proofs (Lean 4)",
    kicker: "Reusable Kernel-Checked Lean 4 Proof Library for ML & Numerical Kernels",
    description:
      "Reusable kernel-checked Lean 4 proof library (MIT) targeting machine learning algorithms, numerical kernels, and systems verification invariants.",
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
  {
    id: "openbind",
    name: "openbind.uk",
    url: "https://openbind.uk/",
    secondary_url: "https://huggingface.co/spaces/openadmet/openbind-blind-challenge-1",
    secondary_label: "Zika NS2B-NS3 Blind Challenge Leaderboard",
    badge: "Protein-Ligand",
    kicker: "OpenBind Blind Challenge: Structure-Based Protein-Ligand Benchmark",
    description:
      "Open-access protein-ligand structure and affinity benchmark run by the OpenBind Consortium (Diamond Light Source, Oxford, Washington, Columbia, EMBL-EBI, OMSF) with OpenADMET. First blind challenge (concluded Dec 18, 2026) evaluated 51 teams with methods reports plus 5 baselines across 400 unseen X-ray crystallography Zika NS2B-NS3 protease complexes (200 live, 200 held-out) on stereochemistry-checked success rate, BiSyRMSD, and lDDT-PLI (top entry 83.25% vs OpenBind-0 60.25% and AlphaFold3 50.00%).",
  },
];
