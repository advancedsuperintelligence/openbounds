/**
 * Edge-native deterministic TypeScript verifiers for OpenBounds.
 * Zero dependencies, strict input validation, <5ms typical execution, never throws.
 */

export interface VerifyResult {
  ok: boolean;
  score: number;
  message: string;
}

export interface ProblemRef {
  id: string;
  family?: string | null;
}

const MAX_ARRAY_ELEMENTS = 50_000;

function isInt(x: unknown): x is number {
  return typeof x === "number" && Number.isInteger(x) && Number.isSafeInteger(x);
}

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/**
 * Check that no array anywhere in the witness exceeds MAX_ARRAY_ELEMENTS
 * (and total nested items stay bounded) to prevent CPU/memory DoS.
 */
function checkArrayBounds(val: unknown, budget = { remaining: 250_000 }): string | null {
  if (Array.isArray(val)) {
    if (val.length > MAX_ARRAY_ELEMENTS) {
      return `array length ${val.length} exceeds maximum ${MAX_ARRAY_ELEMENTS}`;
    }
    budget.remaining -= val.length;
    if (budget.remaining < 0) {
      return "witness exceeds maximum total element budget";
    }
    for (let i = 0; i < val.length; i++) {
      const item = val[i];
      if (typeof item === "object" && item !== null) {
        const err = checkArrayBounds(item, budget);
        if (err) return err;
      }
    }
  } else if (isPlainObject(val)) {
    const keys = Object.keys(val);
    if (keys.length > 1000) {
      return "witness object has too many keys";
    }
    for (let i = 0; i < keys.length; i++) {
      const err = checkArrayBounds(val[keys[i]], budget);
      if (err) return err;
    }
  }
  return null;
}

/**
 * Canonical JSON serialization matching Python json.dumps(..., sort_keys=True, separators=(",", ":")).
 */
export function canonicalJsonString(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    const parts: string[] = new Array(value.length);
    for (let i = 0; i < value.length; i++) {
      const item = value[i];
      parts[i] = item === undefined ? "null" : canonicalJsonString(item);
    }
    return "[" + parts.join(",") + "]";
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  const parts: string[] = [];
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = obj[k];
    if (v === undefined) continue;
    parts.push(JSON.stringify(k) + ":" + canonicalJsonString(v));
  }
  return "{" + parts.join(",") + "}";
}

function popcount32(x: number): number {
  x = x - ((x >>> 1) & 0x55555555);
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function popcountBigInt(x: bigint): number {
  let count = 0;
  let v = x;
  while (v !== 0n) {
    v &= v - 1n;
    count++;
  }
  return count;
}

function bitLengthBigInt(x: bigint): number {
  let len = 0;
  let v = x;
  while (v > 0n) {
    v >>= 1n;
    len++;
  }
  return len;
}

// 1. Sidon sets in {1..N}
function verifySidon(witness: Record<string, unknown>, nBound: number): VerifyResult {
  if (!isInt(nBound) || nBound < 1 || nBound > 500_000) {
    return { ok: false, score: 0, message: "invalid Sidon parameter N" };
  }
  const elements = witness.elements;
  if (!Array.isArray(elements) || elements.length === 0) {
    return { ok: false, score: 0, message: "elements must be a non-empty list of integers" };
  }
  const m = elements.length;
  if (m > nBound || m > MAX_ARRAY_ELEMENTS) {
    return { ok: false, score: 0, message: `elements length cannot exceed ${nBound}` };
  }
  if ((m * (m + 1)) / 2 > 2 * nBound - 1) {
    return { ok: false, score: 0, message: `too many elements (${m}) for a Sidon set in {1..${nBound}}` };
  }

  const seen = new Uint8Array(nBound + 1);
  const elems = new Int32Array(m);
  for (let i = 0; i < m; i++) {
    const x = elements[i];
    if (!isInt(x) || x < 1 || x > nBound) {
      return { ok: false, score: 0, message: `elements[${i}] out of range [1, ${nBound}]` };
    }
    if (seen[x]) {
      return { ok: false, score: 0, message: `duplicate element ${x}` };
    }
    seen[x] = 1;
    elems[i] = x;
  }

  elems.sort();
  const sums = new Uint8Array(2 * nBound + 1);
  for (let i = 0; i < m; i++) {
    const a = elems[i];
    for (let j = i; j < m; j++) {
      const s = a + elems[j];
      if (sums[s]) {
        return { ok: false, score: 0, message: `duplicate sum ${s}` };
      }
      sums[s] = 1;
    }
  }
  return { ok: true, score: m, message: `valid Sidon set of size ${m} in {1..${nBound}}` };
}

// 2. Golomb rulers (m marks)
function verifyGolomb(witness: Record<string, unknown>, m: number): VerifyResult {
  if (!isInt(m) || m < 2 || m > 5000) {
    return { ok: false, score: 0, message: "invalid Golomb parameter m" };
  }
  const marks = witness.marks;
  if (!Array.isArray(marks) || marks.length !== m) {
    return { ok: false, score: 0, message: `marks must be a list of exactly ${m} integers` };
  }
  for (let i = 0; i < m; i++) {
    const v = marks[i];
    if (!isInt(v) || v < 0) {
      return { ok: false, score: 0, message: `marks[${i}] must be a non-negative integer` };
    }
  }
  if ((marks[0] as number) !== 0) {
    return { ok: false, score: 0, message: "marks[0] must be 0" };
  }
  for (let i = 0; i < m - 1; i++) {
    if ((marks[i] as number) >= (marks[i + 1] as number)) {
      return { ok: false, score: 0, message: `marks must be strictly increasing at index ${i}` };
    }
  }
  const diffs = new Set<number>();
  for (let i = 0; i < m; i++) {
    const mi = marks[i] as number;
    for (let j = i + 1; j < m; j++) {
      const d = (marks[j] as number) - mi;
      if (diffs.has(d)) {
        return { ok: false, score: 0, message: `duplicate difference ${d}` };
      }
      diffs.add(d);
    }
  }
  const length = marks[m - 1] as number;
  return { ok: true, score: length, message: `valid ${m}-mark Golomb ruler of length ${length}` };
}

// 3. LABS
function verifyLabs(witness: Record<string, unknown>, n: number): VerifyResult {
  if (!isInt(n) || n < 2 || n > 10_000) {
    return { ok: false, score: 0, message: "invalid LABS parameter n" };
  }
  const seq = witness.seq;
  if (!Array.isArray(seq) || seq.length !== n) {
    return { ok: false, score: 0, message: `seq must be a list of exactly ${n} integers in {-1, 1}` };
  }
  const arr = new Int8Array(n);
  for (let i = 0; i < n; i++) {
    const v = seq[i];
    if (!isInt(v) || (v !== -1 && v !== 1)) {
      return { ok: false, score: 0, message: `seq[${i}] must be -1 or 1` };
    }
    arr[i] = v;
  }
  let energy = 0;
  for (let k = 1; k < n; k++) {
    let ck = 0;
    const limit = n - k;
    for (let i = 0; i < limit; i++) {
      ck += arr[i] * arr[i + k];
    }
    energy += ck * ck;
  }
  return { ok: true, score: energy, message: `valid LABS(${n}) sequence with sidelobe energy ${energy}` };
}

// 4. Covering Arrays CA(N; t, k, v)
function masksIntersect(a: Uint32Array, b: Uint32Array, words: number): boolean {
  for (let w = 0; w < words; w++) {
    if ((a[w] & b[w]) !== 0) return true;
  }
  return false;
}

function intersectInto(a: Uint32Array, b: Uint32Array, out: Uint32Array, words: number): boolean {
  let nonZero = false;
  for (let w = 0; w < words; w++) {
    const v = a[w] & b[w];
    out[w] = v;
    if (v !== 0) nonZero = true;
  }
  return nonZero;
}

function verifyCoveringArray(witness: Record<string, unknown>, t: number, k: number, v: number): VerifyResult {
  if (!isInt(t) || t < 2 || t > 6 || !isInt(k) || k < t || k > 1000 || !isInt(v) || v < 2 || v > 22) {
    return { ok: false, score: 0, message: "invalid covering array parameters" };
  }
  const rows = witness.rows;
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, score: 0, message: `rows must be a non-empty list of length-${k} rows` };
  }
  const n = rows.length;
  if (n > 5000) {
    return { ok: false, score: 0, message: "rows length cannot exceed 5000" };
  }
  const needed = Math.pow(v, t);
  if (n < needed) {
    return { ok: false, score: 0, message: `at least ${needed} rows are required to cover all ${needed} ${t}-tuples` };
  }

  const words = Math.ceil(n / 32);
  const colMasks: Uint32Array[][] = Array.from({ length: k }, () =>
    Array.from({ length: v }, () => new Uint32Array(words))
  );

  for (let r = 0; r < n; r++) {
    const row = rows[r];
    if (!Array.isArray(row) || row.length !== k) {
      return { ok: false, score: 0, message: `rows[${r}] must be a list of length ${k}` };
    }
    const wordIdx = r >>> 5;
    const bitMask = 1 << (r & 31);
    for (let c = 0; c < k; c++) {
      const val = row[c];
      if (!isInt(val) || val < 0 || val >= v) {
        return { ok: false, score: 0, message: `rows[${r}][${c}] must be an integer in [0, ${v - 1}]` };
      }
      colMasks[c][val][wordIdx] |= bitMask;
    }
  }

  if (t === 2) {
    for (let c1 = 0; c1 < k; c1++) {
      const cm1 = colMasks[c1];
      for (let c2 = c1 + 1; c2 < k; c2++) {
        const cm2 = colMasks[c2];
        for (let a = 0; a < v; a++) {
          for (let b = 0; b < v; b++) {
            if (!masksIntersect(cm1[a], cm2[b], words)) {
              return { ok: false, score: 0, message: `columns (${c1}, ${c2}) do not cover all ${needed} pairs` };
            }
          }
        }
      }
    }
    return { ok: true, score: n, message: `valid CA(${n}; ${t}, ${k}, ${v})` };
  }

  const buf2 = new Uint32Array(words);
  if (t === 3) {
    for (let c1 = 0; c1 < k; c1++) {
      const cm1 = colMasks[c1];
      for (let c2 = c1 + 1; c2 < k; c2++) {
        const cm2 = colMasks[c2];
        for (let a = 0; a < v; a++) {
          for (let b = 0; b < v; b++) {
            if (!intersectInto(cm1[a], cm2[b], buf2, words)) {
              return { ok: false, score: 0, message: `columns (${c1}, ${c2}) do not cover all ${v * v} pairs` };
            }
            for (let c3 = c2 + 1; c3 < k; c3++) {
              const cm3 = colMasks[c3];
              for (let c = 0; c < v; c++) {
                if (!masksIntersect(buf2, cm3[c], words)) {
                  return { ok: false, score: 0, message: `columns (${c1}, ${c2}, ${c3}) do not cover all ${needed} triples` };
                }
              }
            }
          }
        }
      }
    }
    return { ok: true, score: n, message: `valid CA(${n}; ${t}, ${k}, ${v})` };
  }

  // General recursive t >= 4 using one scratch Uint32Array per depth
  const depthBufs: Uint32Array[] = Array.from({ length: t }, () => new Uint32Array(words));
  let failureMsg: string | null = null;

  function dfs(depth: number, startCol: number, prevMask: Uint32Array | null): boolean {
    for (let col = startCol; col <= k - (t - depth); col++) {
      const cm = colMasks[col];
      for (let sym = 0; sym < v; sym++) {
        const mask = cm[sym];
        if (depth === 0) {
          let nonZero = false;
          for (let w = 0; w < words; w++) {
            if (mask[w] !== 0) {
              nonZero = true;
              break;
            }
          }
          if (!nonZero) {
            failureMsg = `column ${col} missing symbol ${sym}`;
            return false;
          }
          if (!dfs(1, col + 1, mask)) return false;
        } else if (depth === t - 1) {
          if (!masksIntersect(prevMask!, mask, words)) {
            failureMsg = `columns do not cover all ${needed} ${t}-tuples`;
            return false;
          }
        } else {
          const nextBuf = depthBufs[depth];
          if (!intersectInto(prevMask!, mask, nextBuf, words)) {
            failureMsg = `columns do not cover all ${t}-tuples`;
            return false;
          }
          if (!dfs(depth + 1, col + 1, nextBuf)) return false;
        }
      }
    }
    return true;
  }

  if (!dfs(0, 0, null)) {
    return { ok: false, score: 0, message: failureMsg ?? `columns do not cover all ${needed} ${t}-tuples` };
  }
  return { ok: true, score: n, message: `valid CA(${n}; ${t}, ${k}, ${v})` };
}

// 5 & 6. Constant-Weight Binary Codes A(n, d, w) & Unrestricted Binary Codes A(n, d)
function verifyBinaryCodeBase(
  witness: Record<string, unknown>,
  n: number,
  d: number,
  expectedWeight: number | null
): VerifyResult {
  if (!isInt(n) || n < 2 || n > 256 || !isInt(d) || d < 1 || d > n) {
    return { ok: false, score: 0, message: "invalid binary code parameters" };
  }
  if (expectedWeight !== null && (d < 2 || !isInt(expectedWeight) || expectedWeight < 1 || expectedWeight > n)) {
    return { ok: false, score: 0, message: "invalid constant-weight parameters (d >= 2, 1 <= w <= n)" };
  }
  const codewords = witness.codewords;
  if (!Array.isArray(codewords) || codewords.length === 0) {
    return { ok: false, score: 0, message: `codewords must be a non-empty list of length-${n} binary lists` };
  }
  const m = codewords.length;
  if (m > 8192) {
    return { ok: false, score: 0, message: "codewords length cannot exceed 8192" };
  }

  const words = Math.ceil(n / 32);
  const packed = new Uint32Array(m * words);
  const seen = new Set<string>();

  for (let idx = 0; idx < m; idx++) {
    const cw = codewords[idx];
    if (!Array.isArray(cw) || cw.length !== n) {
      return { ok: false, score: 0, message: `codewords[${idx}] must be a list of length ${n}` };
    }
    let weight = 0;
    const base = idx * words;
    for (let b = 0; b < n; b++) {
      const bit = cw[b];
      if (!isInt(bit) || (bit !== 0 && bit !== 1)) {
        return { ok: false, score: 0, message: `codewords[${idx}][${b}] must be 0 or 1` };
      }
      if (bit === 1) {
        packed[base + (b >>> 5)] |= 1 << (b & 31);
        weight++;
      }
    }
    if (expectedWeight !== null && weight !== expectedWeight) {
      return { ok: false, score: 0, message: `codewords[${idx}] has weight ${weight}, expected ${expectedWeight}` };
    }
    let key = "";
    for (let w = 0; w < words; w++) {
      key += packed[base + w].toString(16) + ":";
    }
    if (seen.has(key)) {
      return { ok: false, score: 0, message: `duplicate codeword at index ${idx}` };
    }
    seen.add(key);
  }

  for (let i = 0; i < m; i++) {
    const bi = i * words;
    for (let j = i + 1; j < m; j++) {
      const bj = j * words;
      let dist = 0;
      for (let w = 0; w < words; w++) {
        dist += popcount32(packed[bi + w] ^ packed[bj + w]);
      }
      if (dist < d) {
        return {
          ok: false,
          score: 0,
          message: `codewords[${i}] and codewords[${j}] have Hamming distance ${dist} < ${d}`,
        };
      }
    }
  }

  if (expectedWeight !== null) {
    return { ok: true, score: m, message: `valid A(${n}, ${d}, ${expectedWeight}) constant-weight code of size ${m}` };
  }
  return { ok: true, score: m, message: `valid A(${n}, ${d}) binary code of size ${m}` };
}

// 7. 3-AP-free subsets of {1..N}
function verifyApfree(witness: Record<string, unknown>, nBound: number): VerifyResult {
  if (!isInt(nBound) || nBound < 1 || nBound > 500_000) {
    return { ok: false, score: 0, message: "invalid apfree parameter N" };
  }
  const elements = witness.elements;
  if (!Array.isArray(elements) || elements.length === 0) {
    return { ok: false, score: 0, message: "elements must be a non-empty list of integers" };
  }
  const m = elements.length;
  if (m > nBound || m > MAX_ARRAY_ELEMENTS) {
    return { ok: false, score: 0, message: `elements length cannot exceed ${nBound}` };
  }
  if (nBound >= 20 && m > Math.floor(nBound / 20) * 9 + Math.min(9, nBound % 20)) {
    return { ok: false, score: 0, message: `too many elements (${m}) for a 3-AP-free subset of {1..${nBound}}` };
  }

  const seen = new Uint8Array(nBound + 1);
  const elems = new Int32Array(m);
  for (let i = 0; i < m; i++) {
    const x = elements[i];
    if (!isInt(x) || x < 1 || x > nBound) {
      return { ok: false, score: 0, message: `elements[${i}] out of range [1, ${nBound}]` };
    }
    if (seen[x]) {
      return { ok: false, score: 0, message: `duplicate element ${x}` };
    }
    seen[x] = 1;
    elems[i] = x;
  }

  elems.sort();
  for (let i = 0; i < m; i++) {
    const a = elems[i];
    for (let j = i + 1; j < m; j++) {
      const b = elems[j];
      const c = 2 * b - a;
      if (c > nBound) break;
      if (seen[c]) {
        return { ok: false, score: 0, message: `3-term AP found: (${a}, ${b}, ${c})` };
      }
    }
  }
  return { ok: true, score: m, message: `valid 3-AP-free set of size ${m} in {1..${nBound}}` };
}

// 8. B_3 sets in {1..N}
function verifyB3Set(witness: Record<string, unknown>, nBound: number): VerifyResult {
  if (!isInt(nBound) || nBound < 1 || nBound > 500_000) {
    return { ok: false, score: 0, message: "invalid B_3 parameter N" };
  }
  const elements = witness.elements;
  if (!Array.isArray(elements) || elements.length === 0) {
    return { ok: false, score: 0, message: "elements must be a non-empty list of integers" };
  }
  const m = elements.length;
  if (m > nBound || m > MAX_ARRAY_ELEMENTS) {
    return { ok: false, score: 0, message: `elements length cannot exceed ${nBound}` };
  }
  if ((m * (m + 1) * (m + 2)) / 6 > 3 * nBound - 2) {
    return { ok: false, score: 0, message: `too many elements (${m}) for a B_3 set in {1..${nBound}}` };
  }

  const seen = new Uint8Array(nBound + 1);
  const elems = new Int32Array(m);
  for (let i = 0; i < m; i++) {
    const x = elements[i];
    if (!isInt(x) || x < 1 || x > nBound) {
      return { ok: false, score: 0, message: `elements[${i}] out of range [1, ${nBound}]` };
    }
    if (seen[x]) {
      return { ok: false, score: 0, message: `duplicate element ${x}` };
    }
    seen[x] = 1;
    elems[i] = x;
  }

  elems.sort();
  const sums = new Uint8Array(3 * nBound + 1);
  for (let i = 0; i < m; i++) {
    const a = elems[i];
    for (let j = i; j < m; j++) {
      const ab = a + elems[j];
      for (let k = j; k < m; k++) {
        const s = ab + elems[k];
        if (sums[s]) {
          return { ok: false, score: 0, message: `duplicate 3-sum ${s}` };
        }
        sums[s] = 1;
      }
    }
  }
  return { ok: true, score: m, message: `valid B_3 set of size ${m} in {1..${nBound}}` };
}

// 9. Difference Triangle Sets DTS(m, k)
function verifyDts(witness: Record<string, unknown>, m: number, k: number): VerifyResult {
  if (!isInt(m) || m < 1 || m > 500 || !isInt(k) || k < 2 || k > 100) {
    return { ok: false, score: 0, message: "invalid DTS parameters" };
  }
  const rows = witness.rows;
  if (!Array.isArray(rows) || rows.length !== m) {
    return { ok: false, score: 0, message: `rows must be a list of exactly ${m} rows` };
  }
  const diffs = new Set<number>();
  let maxMark = 0;
  for (let r = 0; r < m; r++) {
    const row = rows[r];
    if (!Array.isArray(row) || row.length !== k) {
      return { ok: false, score: 0, message: `rows[${r}] must be a list of exactly ${k} integers` };
    }
    for (let c = 0; c < k; c++) {
      const val = row[c];
      if (!isInt(val) || val < 0) {
        return { ok: false, score: 0, message: `rows[${r}][${c}] must be a non-negative integer` };
      }
    }
    if ((row[0] as number) !== 0) {
      return { ok: false, score: 0, message: `rows[${r}][0] must be 0` };
    }
    for (let j = 0; j < k - 1; j++) {
      if ((row[j] as number) >= (row[j + 1] as number)) {
        return { ok: false, score: 0, message: `rows[${r}] must be strictly increasing at index ${j}` };
      }
    }
    const last = row[k - 1] as number;
    if (last > maxMark) maxMark = last;
    for (let p = 0; p < k; p++) {
      const rp = row[p] as number;
      for (let q = p + 1; q < k; q++) {
        const d = (row[q] as number) - rp;
        if (diffs.has(d)) {
          return { ok: false, score: 0, message: `duplicate difference ${d}` };
        }
        diffs.add(d);
      }
    }
  }
  return { ok: true, score: maxMark, message: `valid DTS(${m}, ${k}) of max mark ${maxMark}` };
}

// 10. Sorting networks via Zero-One Principle
function verifySortingNetwork(witness: Record<string, unknown>, n: number): VerifyResult {
  if (!isInt(n) || n < 2 || n > 16) {
    return { ok: false, score: 0, message: "params.n must be an integer in [2, 16]" };
  }
  const comparators = witness.comparators;
  if (!Array.isArray(comparators)) {
    return { ok: false, score: 0, message: "comparators must be a list of [i, j] pairs" };
  }
  if (comparators.length > 10_000) {
    return { ok: false, score: 0, message: "comparators list exceeds maximum length 10000" };
  }

  const count = comparators.length;
  const parsedI = new Uint8Array(count);
  const parsedJ = new Uint8Array(count);
  for (let idx = 0; idx < count; idx++) {
    const comp = comparators[idx];
    if (!Array.isArray(comp) || comp.length !== 2) {
      return { ok: false, score: 0, message: `comparators[${idx}] must be a 2-element list [i, j]` };
    }
    const i = comp[0];
    const j = comp[1];
    if (!isInt(i) || !isInt(j) || i < 0 || i >= j || j >= n) {
      return { ok: false, score: 0, message: `comparators[${idx}] must satisfy 0 <= i < j < ${n}` };
    }
    parsedI[idx] = i;
    parsedJ[idx] = j;
  }

  const width = 1 << n;
  const words = Math.max(1, width >>> 5);
  const lowMask = width < 32 ? ((1 << width) - 1) >>> 0 : 0xffffffff;
  const wires: Uint32Array[] = Array.from({ length: n }, () => new Uint32Array(words));

  const basePatterns = [0xaaaaaaaa, 0xcccccccc, 0xf0f0f0f0, 0xff00ff00, 0xffff0000];
  for (let k = 0; k < n; k++) {
    const arr = wires[k];
    if (k < 5) {
      const pat = (basePatterns[k] & lowMask) >>> 0;
      arr.fill(pat);
    } else {
      const shift = k - 5;
      for (let w = 0; w < words; w++) {
        arr[w] = ((w >>> shift) & 1) !== 0 ? 0xffffffff : 0;
      }
    }
  }

  for (let idx = 0; idx < count; idx++) {
    const wi = wires[parsedI[idx]];
    const wj = wires[parsedJ[idx]];
    for (let w = 0; w < words; w++) {
      const a = wi[w];
      const b = wj[w];
      wi[w] = (a & b) >>> 0;
      wj[w] = (a | b) >>> 0;
    }
  }

  for (let k = 0; k < n - 1; k++) {
    const wk = wires[k];
    const wn = wires[k + 1];
    for (let w = 0; w < words; w++) {
      if (((wk[w] & ~wn[w]) & lowMask) !== 0) {
        return {
          ok: false,
          score: 0,
          message: `network fails to sort all 2^${n} binary inputs (inversion at wires ${k}, ${k + 1})`,
        };
      }
    }
  }

  return { ok: true, score: count, message: `valid ${n}-wire sorting network with ${count} comparators` };
}

// 11. Matrix multiplication tensor decompositions
function verifyMatmulTensor(
  witness: Record<string, unknown>,
  m: number,
  k: number,
  n: number,
  mod: number
): VerifyResult {
  if (!isInt(m) || !isInt(k) || !isInt(n) || m < 1 || k < 1 || n < 1 || m > 8 || k > 8 || n > 8) {
    return { ok: false, score: 0, message: "params m, k, n must be integers in [1, 8]" };
  }
  if (!isInt(mod) || (mod !== 0 && mod < 2)) {
    return { ok: false, score: 0, message: "params.mod must be 0 (exact Z) or an integer >= 2" };
  }
  const factors = witness.factors;
  if (!Array.isArray(factors)) {
    return { ok: false, score: 0, message: "factors must be a list of [u, v, w] triples" };
  }
  if (factors.length > 1024) {
    return { ok: false, score: 0, message: "factors exceeds maximum rank 1024" };
  }

  const mk = m * k;
  const kn = k * n;
  const mn = m * n;
  const rank = factors.length;

  for (let r = 0; r < rank; r++) {
    const f = factors[r];
    if (!Array.isArray(f) || f.length !== 3) {
      return { ok: false, score: 0, message: `factors[${r}] must be a 3-element list [u, v, w]` };
    }
    const [u, v, w] = f;
    if (!Array.isArray(u) || u.length !== mk) {
      return { ok: false, score: 0, message: `factors[${r}][0] (u) must be a list of length ${mk}` };
    }
    if (!Array.isArray(v) || v.length !== kn) {
      return { ok: false, score: 0, message: `factors[${r}][1] (v) must be a list of length ${kn}` };
    }
    if (!Array.isArray(w) || w.length !== mn) {
      return { ok: false, score: 0, message: `factors[${r}][2] (w) must be a list of length ${mn}` };
    }
    for (let i = 0; i < mk; i++) {
      if (!isInt(u[i])) return { ok: false, score: 0, message: `factors[${r}] u[${i}] must be an integer` };
    }
    for (let i = 0; i < kn; i++) {
      if (!isInt(v[i])) return { ok: false, score: 0, message: `factors[${r}] v[${i}] must be an integer` };
    }
    for (let i = 0; i < mn; i++) {
      if (!isInt(w[i])) return { ok: false, score: 0, message: `factors[${r}] w[${i}] must be an integer` };
    }
  }

  if (mod === 2) {
    // mn <= 64, use BigInt bitmasks
    const accBits = new Array<bigint>(mk * kn).fill(0n);
    for (let r = 0; r < rank; r++) {
      const [u, v, w] = factors[r] as [number[], number[], number[]];
      let wMask = 0n;
      for (let c = 0; c < mn; c++) {
        if ((w[c] & 1) !== 0) wMask |= 1n << BigInt(c);
      }
      if (wMask === 0n) continue;
      const nzU: number[] = [];
      const nzV: number[] = [];
      for (let a = 0; a < mk; a++) if ((u[a] & 1) !== 0) nzU.push(a);
      for (let b = 0; b < kn; b++) if ((v[b] & 1) !== 0) nzV.push(b);
      if (nzU.length === 0 || nzV.length === 0) continue;
      for (const a of nzU) {
        const base = a * kn;
        for (const b of nzV) {
          accBits[base + b] ^= wMask;
        }
      }
    }
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < k; j++) {
        const base = (i * k + j) * kn;
        for (let jp = 0; jp < k; jp++) {
          for (let l = 0; l < n; l++) {
            const got = accBits[base + jp * n + l];
            const exp = j === jp ? 1n << BigInt(i * n + l) : 0n;
            if (got !== exp) {
              return { ok: false, score: 0, message: `F2 tensor mismatch at (i=${i}, j=${j}, j'=${jp}, l=${l})` };
            }
          }
        }
      }
    }
  } else {
    const acc = new Array<bigint>(mk * kn * mn).fill(0n);
    const modBig = BigInt(mod);
    const posMod = (val: bigint) => {
      const r = val % modBig;
      return r < 0n ? r + modBig : r;
    };

    for (let r = 0; r < rank; r++) {
      const [u, v, w] = factors[r] as [number[], number[], number[]];
      const nzU: Array<[number, bigint]> = [];
      const nzV: Array<[number, bigint]> = [];
      const nzW: Array<[number, bigint]> = [];
      for (let a = 0; a < mk; a++) {
        const val = mod > 0 ? posMod(BigInt(u[a])) : BigInt(u[a]);
        if (val !== 0n) nzU.push([a, val]);
      }
      for (let b = 0; b < kn; b++) {
        const val = mod > 0 ? posMod(BigInt(v[b])) : BigInt(v[b]);
        if (val !== 0n) nzV.push([b, val]);
      }
      for (let c = 0; c < mn; c++) {
        const val = mod > 0 ? posMod(BigInt(w[c])) : BigInt(w[c]);
        if (val !== 0n) nzW.push([c, val]);
      }
      if (nzU.length === 0 || nzV.length === 0 || nzW.length === 0) continue;
      for (const [a, ua] of nzU) {
        const baseA = a * kn;
        for (const [b, vb] of nzV) {
          const uv = ua * vb;
          const rowBase = (baseA + b) * mn;
          for (const [c, wc] of nzW) {
            acc[rowBase + c] += uv * wc;
          }
        }
      }
    }

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < k; j++) {
        const base = (i * k + j) * kn;
        for (let jp = 0; jp < k; jp++) {
          for (let l = 0; l < n; l++) {
            const rowBase = (base + jp * n + l) * mn;
            const targetC = j === jp ? i * n + l : -1;
            for (let c = 0; c < mn; c++) {
              const val = mod > 0 ? posMod(acc[rowBase + c]) : acc[rowBase + c];
              const exp = c === targetC ? 1n : 0n;
              if (val !== exp) {
                return {
                  ok: false,
                  score: 0,
                  message: `tensor mismatch at (i=${i}, j=${j}, j'=${jp}, l=${l}, c=${c}): got ${val}, expected ${exp}`,
                };
              }
            }
          }
        }
      }
    }
  }

  const ring = mod === 0 ? "Z" : `F${mod}`;
  return { ok: true, score: rank, message: `valid ${m}x${k}x${n} matmul tensor over ${ring} of rank ${rank}` };
}

// 12. Addition chains
function verifyAdditionChain(witness: Record<string, unknown>, target: number): VerifyResult {
  if (!isInt(target) || target < 1) {
    return { ok: false, score: 0, message: "params.target must be an integer >= 1" };
  }
  const chain = witness.chain;
  if (!Array.isArray(chain) || chain.length === 0) {
    return { ok: false, score: 0, message: "chain must be a non-empty list of integers" };
  }
  if (chain.length > 10_000) {
    return { ok: false, score: 0, message: "chain exceeds maximum length 10000" };
  }
  for (let i = 0; i < chain.length; i++) {
    if (!isInt(chain[i])) {
      return { ok: false, score: 0, message: `chain[${i}] must be an integer` };
    }
  }
  if ((chain[0] as number) !== 1) {
    return { ok: false, score: 0, message: "chain[0] must be 1" };
  }
  if ((chain[chain.length - 1] as number) !== target) {
    return { ok: false, score: 0, message: `chain[-1] must equal target ${target}` };
  }

  for (let r = 1; r < chain.length; r++) {
    const x = chain[r] as number;
    if (x <= (chain[r - 1] as number)) {
      return { ok: false, score: 0, message: `chain must be strictly increasing at index ${r}` };
    }
    let lo = 0;
    let hi = r - 1;
    let found = false;
    while (lo <= hi) {
      const s = (chain[lo] as number) + (chain[hi] as number);
      if (s === x) {
        found = true;
        break;
      }
      if (s < x) lo++;
      else hi--;
    }
    if (!found) {
      return {
        ok: false,
        score: 0,
        message: `chain[${r}]=${x} cannot be formed as chain[i] + chain[j] with 0 <= i <= j < ${r}`,
      };
    }
  }
  const length = chain.length - 1;
  return { ok: true, score: length, message: `valid addition chain for ${target} of length ${length}` };
}

// 13. XOR straight-line circuits over F_2
const MASK64 = 0xffffffffffffffffn;
const LCG_MUL = 6364136223846793005n;
const LCG_INC = 1442695040888963407n;

function isInvertibleF2(rows: bigint[], n: number): boolean {
  const basis = rows.slice();
  for (let col = 0; col < n; col++) {
    const bit = 1n << BigInt(col);
    let pivot = -1;
    for (let r = col; r < n; r++) {
      if ((basis[r] & bit) !== 0n) {
        pivot = r;
        break;
      }
    }
    if (pivot === -1) return false;
    if (pivot !== col) {
      const tmp = basis[col];
      basis[col] = basis[pivot];
      basis[pivot] = tmp;
    }
    const pivRow = basis[col];
    for (let r = 0; r < n; r++) {
      if (r !== col && (basis[r] & bit) !== 0n) {
        basis[r] ^= pivRow;
      }
    }
  }
  return true;
}

function generateXorTargetMatrix(n: number, seed: number): bigint[] {
  let state = (
    (BigInt(n) * 1000003n) ^
    (BigInt(seed) * 2654435761n) ^
    0x9e3779b97f4a7c15n
  ) & MASK64;
  const shift = BigInt(64 - n);
  for (;;) {
    const rows: bigint[] = [];
    for (let i = 0; i < n; i++) {
      state = (state * LCG_MUL + LCG_INC) & MASK64;
      rows.push(state >> shift);
    }
    if (n >= 4) {
      let lowWt = false;
      let wtSum = 0;
      for (let i = 0; i < n; i++) {
        const bc = popcountBigInt(rows[i]);
        if (bc < 2) {
          lowWt = true;
          break;
        }
        wtSum += bc - 1;
      }
      if (lowWt || wtSum <= n) continue;
    } else if (rows.some((r) => r === 0n)) {
      continue;
    }
    if (isInvertibleF2(rows, n)) return rows;
  }
}

function verifyXorCircuit(witness: Record<string, unknown>, n: number, seed: number): VerifyResult {
  if (!isInt(n) || n < 2 || n > 64 || !isInt(seed) || seed < 0) {
    return { ok: false, score: 0, message: "invalid XOR circuit parameters" };
  }
  const gates = witness.gates;
  const outputs = witness.outputs;
  if (!Array.isArray(gates)) {
    return { ok: false, score: 0, message: "gates must be a list of [a, b] wire index pairs" };
  }
  if (gates.length > 10_000) {
    return { ok: false, score: 0, message: "gates exceeds maximum length 10000" };
  }
  if (!Array.isArray(outputs) || outputs.length !== n) {
    return { ok: false, score: 0, message: `outputs must be a list of exactly ${n} wire indices` };
  }

  const wires: bigint[] = new Array(n + gates.length);
  for (let i = 0; i < n; i++) {
    wires[i] = 1n << BigInt(i);
  }
  for (let g = 0; g < gates.length; g++) {
    const gate = gates[g];
    if (!Array.isArray(gate) || gate.length !== 2) {
      return { ok: false, score: 0, message: `gates[${g}] must be a 2-element list [a, b]` };
    }
    const a = gate[0];
    const b = gate[1];
    if (!isInt(a) || !isInt(b)) {
      return { ok: false, score: 0, message: `gates[${g}] wire indices must be integers` };
    }
    const limit = n + g;
    if (a < 0 || a >= limit || b < 0 || b >= limit) {
      return { ok: false, score: 0, message: `gates[${g}] indices must satisfy 0 <= a, b < ${limit}` };
    }
    wires[limit] = wires[a] ^ wires[b];
  }

  const totalWires = n + gates.length;
  const targetRows = generateXorTargetMatrix(n, seed);
  for (let r = 0; r < n; r++) {
    const outIdx = outputs[r];
    if (!isInt(outIdx)) {
      return { ok: false, score: 0, message: `outputs[${r}] must be an integer wire index` };
    }
    if (outIdx < 0 || outIdx >= totalWires) {
      return { ok: false, score: 0, message: `outputs[${r}]=${outIdx} out of range [0, ${totalWires})` };
    }
    if (wires[outIdx] !== targetRows[r]) {
      return {
        ok: false,
        score: 0,
        message: `outputs[${r}] wire ${outIdx} does not match target matrix row ${r}`,
      };
    }
  }
  return { ok: true, score: gates.length, message: `valid ${n}-bit XOR circuit with ${gates.length} gates` };
}

// 14. Permutation flow-shop scheduling (PFSP)
function verifyFlowshop(witness: Record<string, unknown>, jobs: number, machines: number, seed: number): VerifyResult {
  if (!isInt(jobs) || jobs < 2 || jobs > 500 || !isInt(machines) || machines < 2 || machines > 100 || !isInt(seed) || seed < 0) {
    return { ok: false, score: 0, message: "invalid flowshop parameters" };
  }
  const order = witness.order;
  if (!Array.isArray(order) || order.length !== jobs) {
    return { ok: false, score: 0, message: `order must be a permutation list of length ${jobs}` };
  }
  const seen = new Uint8Array(jobs);
  const orderArr = new Int32Array(jobs);
  for (let i = 0; i < jobs; i++) {
    const j = order[i];
    if (!isInt(j) || j < 0 || j >= jobs) {
      return { ok: false, score: 0, message: `order[${i}] must be an integer in [0, ${jobs})` };
    }
    if (seen[j]) {
      return { ok: false, score: 0, message: `order contains duplicate job ${j}` };
    }
    seen[j] = 1;
    orderArr[i] = j;
  }

  let state = (
    (BigInt(jobs) * 1000003n) ^
    (BigInt(machines) * 1000033n) ^
    (BigInt(seed) * 2654435761n) ^
    0x9e3779b97f4a7c15n
  ) & MASK64;

  const ptimes = new Int32Array(jobs * machines);
  for (let j = 0; j < jobs; j++) {
    const base = j * machines;
    for (let m = 0; m < machines; m++) {
      state = (state * LCG_MUL + LCG_INC) & MASK64;
      ptimes[base + m] = 1 + Number((state >> 32n) % 99n);
    }
  }

  const completion = new Int32Array(machines);
  for (let idx = 0; idx < jobs; idx++) {
    const base = orderArr[idx] * machines;
    completion[0] += ptimes[base];
    for (let m = 1; m < machines; m++) {
      const prev = completion[m - 1];
      const cur = completion[m];
      completion[m] = (cur > prev ? cur : prev) + ptimes[base + m];
    }
  }

  const makespan = completion[machines - 1];
  return { ok: true, score: makespan, message: `valid ${jobs}x${machines} flowshop schedule with makespan ${makespan}` };
}

// 15. Bounded-degree low-latency datacenter graph topologies
function verifyDatacenterGraph(witness: Record<string, unknown>, n: number, d: number): VerifyResult {
  if (!isInt(n) || n < 3 || n > 256 || !isInt(d) || d < 2 || d >= n) {
    return { ok: false, score: 0, message: "invalid datacenter graph parameters" };
  }
  const edges = witness.edges;
  if (!Array.isArray(edges)) {
    return { ok: false, score: 0, message: "edges must be a list of [u, v] pairs" };
  }
  const maxEdges = Math.floor((n * d) / 2);
  if (edges.length > maxEdges) {
    return { ok: false, score: 0, message: `edges count ${edges.length} exceeds degree bound ${maxEdges}` };
  }
  if (edges.length < n - 1) {
    return { ok: false, score: 0, message: `graph with ${edges.length} edges cannot connect ${n} vertices` };
  }

  const adj: number[][] = Array.from({ length: n }, () => []);
  const deg = new Int32Array(n);
  const seenEdges = new Set<number>();

  for (let idx = 0; idx < edges.length; idx++) {
    const edge = edges[idx];
    if (!Array.isArray(edge) || edge.length !== 2) {
      return { ok: false, score: 0, message: `edges[${idx}] must be a 2-element list [u, v]` };
    }
    const u = edge[0];
    const v = edge[1];
    if (!isInt(u) || !isInt(v)) {
      return { ok: false, score: 0, message: `edges[${idx}] endpoints must be integers` };
    }
    if (u < 0 || u >= n || v < 0 || v >= n) {
      return { ok: false, score: 0, message: `edges[${idx}] vertices must be in [0, ${n})` };
    }
    if (u === v) {
      return { ok: false, score: 0, message: `edges[${idx}] self-loops are not allowed` };
    }
    const a = u < v ? u : v;
    const b = u < v ? v : u;
    const key = a * n + b;
    if (seenEdges.has(key)) {
      return { ok: false, score: 0, message: `edges[${idx}] is a duplicate edge` };
    }
    seenEdges.add(key);
    deg[u]++;
    deg[v]++;
    if (deg[u] > d || deg[v] > d) {
      const over = deg[u] > d ? u : v;
      return { ok: false, score: 0, message: `vertex ${over} exceeds max degree ${d}` };
    }
    adj[u].push(v);
    adj[v].push(u);
  }

  let totalDistance = 0;
  const dist = new Int32Array(n);
  const queue = new Int32Array(n);
  for (let s = 0; s < n; s++) {
    dist.fill(-1);
    dist[s] = 0;
    let head = 0;
    let tail = 0;
    queue[tail++] = s;
    let visited = 1;
    let sSum = 0;
    while (head < tail) {
      const u = queue[head++];
      const du1 = dist[u] + 1;
      const neighbors = adj[u];
      for (let i = 0; i < neighbors.length; i++) {
        const v = neighbors[i];
        if (dist[v] === -1) {
          dist[v] = du1;
          visited++;
          sSum += du1;
          queue[tail++] = v;
        }
      }
    }
    if (visited !== n) {
      return { ok: false, score: 0, message: `graph is disconnected (${visited}/${n} vertices reachable from ${s})` };
    }
    totalDistance += sSum;
  }

  const halfDist = totalDistance / 2;
  return {
    ok: true,
    score: halfDist,
    message: `valid connected ${n}-node graph (max degree <= ${d}) with all-pairs distance sum ${halfDist}`,
  };
}

// 16. Ternary Peak Sidelobe Level (PSL) sequences
function verifyTernaryPsl(witness: Record<string, unknown>, n: number, minWeight: number): VerifyResult {
  if (!isInt(n) || n < 2 || n > 1000 || !isInt(minWeight) || minWeight < 1 || minWeight > n) {
    return { ok: false, score: 0, message: "invalid ternary PSL parameters" };
  }
  const seq = witness.seq;
  if (!Array.isArray(seq) || seq.length !== n) {
    return { ok: false, score: 0, message: `seq must be a list of exactly ${n} integers in {-1, 0, 1}` };
  }
  const arr = new Int8Array(n);
  let weight = 0;
  for (let i = 0; i < n; i++) {
    const val = seq[i];
    if (!isInt(val) || (val !== -1 && val !== 0 && val !== 1)) {
      return { ok: false, score: 0, message: `seq[${i}] must be -1, 0, or 1` };
    }
    arr[i] = val;
    if (val !== 0) weight++;
  }
  if (weight < minWeight) {
    return { ok: false, score: 0, message: `sequence has ${weight} non-zero entries, need at least ${minWeight}` };
  }

  let psl = 0;
  for (let k = 1; k < n; k++) {
    let ck = 0;
    const limit = n - k;
    for (let i = 0; i < limit; i++) {
      ck += arr[i] * arr[i + k];
    }
    const absCk = ck < 0 ? -ck : ck;
    if (absCk > psl) psl = absCk;
  }
  return { ok: true, score: psl, message: `valid ternary sequence (n=${n}, weight=${weight}) with PSL ${psl}` };
}

// 17. Schur numbers S(s)
function verifySchur(witness: Record<string, unknown>, s: number): VerifyResult {
  if (!isInt(s) || s < 2 || s > 20) {
    return { ok: false, score: 0, message: "invalid Schur parameter s" };
  }
  const colors = witness.colors;
  if (!Array.isArray(colors) || colors.length < 1 || colors.length > 10_000) {
    return { ok: false, score: 0, message: "colors must be a list of length in [1, 10000]" };
  }
  const n = colors.length;
  const arr = new Uint8Array(n + 1);
  const buckets: number[][] = Array.from({ length: s }, () => []);
  for (let idx = 0; idx < n; idx++) {
    const c = colors[idx];
    if (!isInt(c) || c < 0 || c >= s) {
      return { ok: false, score: 0, message: `colors[${idx}] must be an integer in 0..${s - 1}` };
    }
    const val = idx + 1;
    arr[val] = c + 1;
    buckets[c].push(val);
  }

  for (let c = 0; c < s; c++) {
    const bucket = buckets[c];
    const marker = c + 1;
    for (let i = 0; i < bucket.length; i++) {
      const x = bucket[i];
      for (let j = i; j < bucket.length; j++) {
        const y = bucket[j];
        const z = x + y;
        if (z > n) break;
        if (arr[z] === marker) {
          return { ok: false, score: 0, message: `monochromatic ${x} + ${y} = ${z} in color ${c}` };
        }
      }
    }
  }
  return { ok: true, score: n, message: `valid ${s}-coloring of {1..${n}} with no monochromatic x + y = z` };
}

// 18. Cap sets in F_3^n
function verifyCapset(witness: Record<string, unknown>, n: number): VerifyResult {
  if (!isInt(n) || n < 1 || n > 10) {
    return { ok: false, score: 0, message: "invalid capset dimension n" };
  }
  const points = witness.points;
  const maxPoints = Math.pow(3, n);
  if (!Array.isArray(points) || points.length === 0) {
    return { ok: false, score: 0, message: "points must be a non-empty list" };
  }
  if (points.length > maxPoints || points.length > MAX_ARRAY_ELEMENTS) {
    return { ok: false, score: 0, message: `points length cannot exceed ${maxPoints}` };
  }

  const pow3 = new Int32Array(n);
  let p3 = 1;
  for (let k = 0; k < n; k++) {
    pow3[k] = p3;
    p3 *= 3;
  }

  const m = points.length;
  const seen = new Uint8Array(maxPoints);
  const codes = new Int32Array(m);
  const coords = new Uint8Array(m * n);

  for (let idx = 0; idx < m; idx++) {
    const p = points[idx];
    if (!Array.isArray(p) || p.length !== n) {
      return { ok: false, score: 0, message: `point[${idx}] must be a length-${n} list` };
    }
    let code = 0;
    const base = idx * n;
    for (let k = 0; k < n; k++) {
      const c = p[k];
      if (!isInt(c) || (c !== 0 && c !== 1 && c !== 2)) {
        return { ok: false, score: 0, message: `point[${idx}] coordinates must be in {0, 1, 2}` };
      }
      coords[base + k] = c;
      code += c * pow3[k];
    }
    if (seen[code]) {
      return { ok: false, score: 0, message: `duplicate point at index ${idx}` };
    }
    seen[code] = 1;
    codes[idx] = code;
  }

  for (let i = 0; i < m; i++) {
    const bi = i * n;
    for (let j = i + 1; j < m; j++) {
      const bj = j * n;
      let zCode = 0;
      for (let k = 0; k < n; k++) {
        const zc = (6 - coords[bi + k] - coords[bj + k]) % 3;
        zCode += zc * pow3[k];
      }
      if (seen[zCode]) {
        return { ok: false, score: 0, message: `3-term AP found involving points[${i}] and points[${j}]` };
      }
    }
  }
  return { ok: true, score: m, message: `valid cap set of size ${m} in F_3^${n}` };
}

// 19. Ramsey lower bounds R(s, t)
function canColorLt(adj: bigint[], cands: bigint, limit: number): boolean {
  let rem = cands;
  let colors = 0;
  while (rem !== 0n) {
    colors++;
    if (colors >= limit) return false;
    let avail = rem;
    while (avail !== 0n) {
      const lsb = avail & -avail;
      const v = bitLengthBigInt(lsb) - 1;
      rem ^= lsb;
      avail &= ~adj[v] & ~lsb;
    }
  }
  return true;
}

function findClique(adj: bigint[], n: number, k: number): number[] | "budget" | null {
  let steps = 0;
  const MAX_STEPS = 2_000_000;
  const chosen: number[] = [];

  function dfs(cands: bigint, need: number): number[] | "budget" | null {
    if (++steps > MAX_STEPS) return "budget";
    if (need === 0) return chosen.slice();
    if (popcountBigInt(cands) < need) return null;
    if (need >= 3 && canColorLt(adj, cands, need)) return null;

    let m = cands;
    while (popcountBigInt(m) >= need) {
      const lsb = m & -m;
      const v = bitLengthBigInt(lsb) - 1;
      m ^= lsb;
      chosen.push(v);
      const hit = dfs(m & adj[v], need - 1);
      if (hit !== null) return hit;
      chosen.pop();
    }
    return null;
  }

  return dfs((1n << BigInt(n)) - 1n, k);
}

function verifyRamsey(witness: Record<string, unknown>, s: number, t: number): VerifyResult {
  if (!isInt(s) || s < 3 || !isInt(t) || t < 3) {
    return { ok: false, score: 0, message: "params must specify valid integers s >= 3, t >= 3" };
  }
  const n = witness.n;
  const edges = witness.edges;
  const minN = Math.max(s, t);
  const maxN = 300;
  if (!isInt(n) || n < minN || n > maxN) {
    return { ok: false, score: 0, message: `n must be an integer in [${minN}, ${maxN}]` };
  }
  if (!Array.isArray(edges) || edges.length !== n) {
    return { ok: false, score: 0, message: `edges must be an ${n}x${n} matrix` };
  }

  const mat = new Uint8Array(n * n);
  for (let i = 0; i < n; i++) {
    const row = edges[i];
    if (!Array.isArray(row) || row.length !== n) {
      return { ok: false, score: 0, message: `row ${i} must have length ${n}` };
    }
    const base = i * n;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const val = row[j];
      if (!isInt(val) || (val !== 0 && val !== 1)) {
        return { ok: false, score: 0, message: `edges[${i}][${j}] must be 0 or 1` };
      }
      mat[base + j] = val;
    }
  }

  const red = new Array<bigint>(n).fill(0n);
  const blue = new Array<bigint>(n).fill(0n);
  for (let i = 0; i < n; i++) {
    const bi = 1n << BigInt(i);
    for (let j = i + 1; j < n; j++) {
      const a = mat[i * n + j];
      const b = mat[j * n + i];
      if (a !== b) {
        return { ok: false, score: 0, message: `matrix must be symmetric at (${i}, ${j})` };
      }
      const bj = 1n << BigInt(j);
      if (a === 0) {
        red[i] |= bj;
        red[j] |= bi;
      } else {
        blue[i] |= bj;
        blue[j] |= bi;
      }
    }
  }

  const redHit = findClique(red, n, s);
  if (redHit === "budget") {
    return { ok: false, score: 0, message: "Ramsey clique verification exceeded edge compute budget; submit via GitHub PR" };
  }
  if (redHit !== null) {
    return { ok: false, score: 0, message: `red K_${s} found: [${redHit.join(", ")}]` };
  }
  const blueHit = findClique(blue, n, t);
  if (blueHit === "budget") {
    return { ok: false, score: 0, message: "Ramsey clique verification exceeded edge compute budget; submit via GitHub PR" };
  }
  if (blueHit !== null) {
    return { ok: false, score: 0, message: `blue K_${t} found: [${blueHit.join(", ")}]` };
  }

  return { ok: true, score: n, message: `valid 2-coloring of K_${n} with no red K_${s} and no blue K_${t}` };
}

// 20. Hardware Logic, Crypto S-Boxes & Arithmetic Circuits (gate-circuit)
const GATE_MAX_GATES = 2500;
const GATE_ALLOWED_OPS = new Set(["XOR", "XNOR", "AND", "OR", "NAND", "NOR", "NOT"]);

interface GateTargetSpec {
  n: number;
  m: number;
  table: number[];
}

interface GateTargetCompiled {
  n: number;
  m: number;
  words: number;
  wordMask: number;
  inputWires: Uint32Array;
  targetSlices: Uint32Array;
}

function buildAesSboxTable(): number[] {
  function gfMul(a: number, b: number): number {
    let res = 0;
    let aa = a & 0xff;
    let bb = b & 0xff;
    for (let i = 0; i < 8; i++) {
      if ((bb & 1) !== 0) res ^= aa;
      const hi = aa & 0x80;
      aa = (aa << 1) & 0xff;
      if (hi !== 0) aa ^= 0x1b;
      bb >>>= 1;
    }
    return res;
  }
  function gfInv(x: number): number {
    if (x === 0) return 0;
    let res = 1;
    let base = x;
    let exp = 254;
    while (exp > 0) {
      if ((exp & 1) !== 0) res = gfMul(res, base);
      base = gfMul(base, base);
      exp >>>= 1;
    }
    return res;
  }
  const table = new Array<number>(256);
  for (let x = 0; x < 256; x++) {
    const s = gfInv(x);
    table[x] =
      s ^
      (((s << 1) | (s >>> 7)) & 0xff) ^
      (((s << 2) | (s >>> 6)) & 0xff) ^
      (((s << 3) | (s >>> 5)) & 0xff) ^
      (((s << 4) | (s >>> 4)) & 0xff) ^
      0x63;
  }
  return table;
}

function buildKeccakChi5Table(): number[] {
  const table = new Array<number>(32);
  for (let x = 0; x < 32; x++) {
    let y = 0;
    for (let i = 0; i < 5; i++) {
      const xi = (x >>> i) & 1;
      const x1 = (x >>> ((i + 1) % 5)) & 1;
      const x2 = (x >>> ((i + 2) % 5)) & 1;
      const yi = xi ^ ((1 ^ x1) & x2);
      y |= yi << i;
    }
    table[x] = y;
  }
  return table;
}

function buildMulTable(bits: number): number[] {
  const mask = (1 << bits) - 1;
  const total = 1 << (2 * bits);
  const table = new Array<number>(total);
  for (let x = 0; x < total; x++) {
    table[x] = (x & mask) * ((x >>> bits) & mask);
  }
  return table;
}

const GATE_TARGET_SPECS: Record<string, () => GateTargetSpec> = {
  "gate-present-sbox4-upper": () => ({
    n: 4,
    m: 4,
    table: [12, 5, 6, 11, 9, 0, 10, 13, 3, 14, 15, 8, 4, 7, 1, 2],
  }),
  "gate-gift-sbox4-upper": () => ({
    n: 4,
    m: 4,
    table: [1, 10, 4, 12, 6, 15, 3, 9, 2, 13, 11, 7, 5, 0, 8, 14],
  }),
  "gate-prince-sbox4-upper": () => ({
    n: 4,
    m: 4,
    table: [11, 15, 3, 2, 10, 12, 9, 1, 6, 7, 8, 0, 14, 5, 13, 4],
  }),
  "gate-ascon-sbox5-upper": () => ({
    n: 5,
    m: 5,
    table: [
      4, 11, 31, 20, 26, 21, 9, 2, 27, 5, 8, 18, 29, 3, 6, 28,
      30, 19, 7, 14, 0, 13, 17, 24, 16, 12, 1, 25, 22, 10, 15, 23,
    ],
  }),
  "gate-keccak-chi5-upper": () => ({
    n: 5,
    m: 5,
    table: buildKeccakChi5Table(),
  }),
  "gate-mul3x3-upper": () => ({
    n: 6,
    m: 6,
    table: buildMulTable(3),
  }),
  "gate-mul4x4-upper": () => ({
    n: 8,
    m: 8,
    table: buildMulTable(4),
  }),
  "gate-aes-sbox8-upper": () => ({
    n: 8,
    m: 8,
    table: buildAesSboxTable(),
  }),
};

const COMPILED_GATE_TARGETS = new Map<string, GateTargetCompiled>();

function getCompiledGateTarget(problemId: string): GateTargetCompiled | null {
  const cached = COMPILED_GATE_TARGETS.get(problemId);
  if (cached) return cached;
  const specFn = GATE_TARGET_SPECS[problemId];
  if (!specFn) return null;
  const { n, m, table } = specFn();
  const totalInputs = 1 << n;
  const words = Math.max(1, totalInputs >>> 5);
  const wordMask = n < 5 ? (((1 << totalInputs) - 1) >>> 0) : 0xffffffff;
  const inputWires = new Uint32Array(n * words);
  const targetSlices = new Uint32Array(m * words);

  for (let x = 0; x < totalInputs; x++) {
    const wIdx = x >>> 5;
    const bit = (1 << (x & 31)) >>> 0;
    for (let i = 0; i < n; i++) {
      if (((x >>> i) & 1) !== 0) {
        inputWires[i * words + wIdx] |= bit;
      }
    }
    const y = table[x];
    for (let j = 0; j < m; j++) {
      if (((y >>> j) & 1) !== 0) {
        targetSlices[j * words + wIdx] |= bit;
      }
    }
  }

  const compiled: GateTargetCompiled = { n, m, words, wordMask, inputWires, targetSlices };
  COMPILED_GATE_TARGETS.set(problemId, compiled);
  return compiled;
}

function verifyGateCircuit(witness: Record<string, unknown>, problemId: string): VerifyResult {
  const target = getCompiledGateTarget(problemId);
  if (!target) {
    return { ok: false, score: 0, message: `unknown gate-circuit target "${problemId}"` };
  }
  const { n, m, words, wordMask, inputWires, targetSlices } = target;
  const gates = witness.gates;
  const outputs = witness.outputs;
  if (!Array.isArray(gates)) {
    return { ok: false, score: 0, message: "gates must be a list of gate tuples" };
  }
  if (gates.length > GATE_MAX_GATES) {
    return { ok: false, score: 0, message: `gates exceeds maximum length ${GATE_MAX_GATES}` };
  }
  if (!Array.isArray(outputs) || outputs.length !== m) {
    return { ok: false, score: 0, message: `outputs must be a list of exactly ${m} wire indices` };
  }

  const totalWires = n + gates.length;
  const wires = new Uint32Array(totalWires * words);
  wires.set(inputWires);

  for (let g = 0; g < gates.length; g++) {
    const gate = gates[g];
    if (!Array.isArray(gate) || gate.length === 0) {
      return { ok: false, score: 0, message: `gates[${g}] must be a non-empty gate list` };
    }
    const op = gate[0];
    if (typeof op !== "string" || !GATE_ALLOWED_OPS.has(op)) {
      return { ok: false, score: 0, message: `gates[${g}] unsupported op ${JSON.stringify(op)}` };
    }
    const limit = n + g;
    const dstBase = limit * words;

    if (op === "NOT") {
      if (gate.length !== 2) {
        return { ok: false, score: 0, message: `gates[${g}] NOT gate must have length 2: ["NOT", a]` };
      }
      const a = gate[1];
      if (!isInt(a)) {
        return { ok: false, score: 0, message: `gates[${g}] wire index must be an integer` };
      }
      if (a < 0 || a >= limit) {
        return { ok: false, score: 0, message: `gates[${g}] wire index ${a} must satisfy 0 <= a < ${limit}` };
      }
      const aBase = a * words;
      for (let w = 0; w < words; w++) {
        wires[dstBase + w] = (~wires[aBase + w]) & wordMask;
      }
    } else {
      if (gate.length !== 3) {
        return { ok: false, score: 0, message: `gates[${g}] ${op} gate must have length 3: ["${op}", a, b]` };
      }
      const a = gate[1];
      const b = gate[2];
      if (!isInt(a) || !isInt(b)) {
        return { ok: false, score: 0, message: `gates[${g}] wire indices must be integers` };
      }
      if (a < 0 || a >= limit || b < 0 || b >= limit) {
        return { ok: false, score: 0, message: `gates[${g}] wire indices must satisfy 0 <= a, b < ${limit}` };
      }
      const aBase = a * words;
      const bBase = b * words;
      if (op === "XOR") {
        for (let w = 0; w < words; w++) wires[dstBase + w] = wires[aBase + w] ^ wires[bBase + w];
      } else if (op === "XNOR") {
        for (let w = 0; w < words; w++) wires[dstBase + w] = (~(wires[aBase + w] ^ wires[bBase + w])) & wordMask;
      } else if (op === "AND") {
        for (let w = 0; w < words; w++) wires[dstBase + w] = wires[aBase + w] & wires[bBase + w];
      } else if (op === "OR") {
        for (let w = 0; w < words; w++) wires[dstBase + w] = wires[aBase + w] | wires[bBase + w];
      } else if (op === "NAND") {
        for (let w = 0; w < words; w++) wires[dstBase + w] = (~(wires[aBase + w] & wires[bBase + w])) & wordMask;
      } else {
        for (let w = 0; w < words; w++) wires[dstBase + w] = (~(wires[aBase + w] | wires[bBase + w])) & wordMask;
      }
    }
  }

  for (let j = 0; j < m; j++) {
    const outIdx = outputs[j];
    if (!isInt(outIdx)) {
      return { ok: false, score: 0, message: `outputs[${j}] must be an integer wire index` };
    }
    if (outIdx < 0 || outIdx >= totalWires) {
      return { ok: false, score: 0, message: `outputs[${j}]=${outIdx} out of range [0, ${totalWires})` };
    }
  }

  for (let j = 0; j < m; j++) {
    const outIdx = outputs[j] as number;
    const outBase = outIdx * words;
    const tgtBase = j * words;
    for (let w = 0; w < words; w++) {
      if (wires[outBase + w] !== targetSlices[tgtBase + w]) {
        return {
          ok: false,
          score: 0,
          message: `outputs[${j}] wire ${outIdx} does not match target truth table for bit ${j}`,
        };
      }
    }
  }

  return { ok: true, score: gates.length, message: `valid ${n}-in ${m}-out gate circuit with ${gates.length} gates` };
}

/**
 * Dispatch deterministic edge verification by problem.id (with problem.family hint if needed).
 * Guarantees no uncaught exceptions and strict input validation.
 */
export function verifyWitnessEdge(problem: ProblemRef, witness: unknown): VerifyResult {
  try {
    if (!problem || typeof problem.id !== "string" || !problem.id.trim()) {
      return { ok: false, score: 0, message: "missing problem id" };
    }
    if (!isPlainObject(witness)) {
      return { ok: false, score: 0, message: "witness must be a JSON object" };
    }
    const boundsErr = checkArrayBounds(witness);
    if (boundsErr) {
      return { ok: false, score: 0, message: boundsErr };
    }

    const id = problem.id.trim();
    let m: RegExpMatchArray | null;

    if ((m = id.match(/^sidon-(\d+)-lower$/))) {
      return verifySidon(witness, Number(m[1]));
    }
    if ((m = id.match(/^golomb-g?(\d+)-upper$/))) {
      return verifyGolomb(witness, Number(m[1]));
    }
    if ((m = id.match(/^labs-n(\d+)-upper$/))) {
      return verifyLabs(witness, Number(m[1]));
    }
    if ((m = id.match(/^ca-t(\d+)-k(\d+)-v(\d+)-upper$/))) {
      return verifyCoveringArray(witness, Number(m[1]), Number(m[2]), Number(m[3]));
    }
    if ((m = id.match(/^cwcode-n(\d+)-d(\d+)-w(\d+)-lower$/))) {
      return verifyBinaryCodeBase(witness, Number(m[1]), Number(m[2]), Number(m[3]));
    }
    if ((m = id.match(/^(?:binarycode|bincode)-n(\d+)-d(\d+)-lower$/))) {
      return verifyBinaryCodeBase(witness, Number(m[1]), Number(m[2]), null);
    }
    if ((m = id.match(/^apfree-(\d+)-lower$/))) {
      return verifyApfree(witness, Number(m[1]));
    }
    if ((m = id.match(/^b3-(\d+)-lower$/))) {
      return verifyB3Set(witness, Number(m[1]));
    }
    if ((m = id.match(/^dts-m(\d+)-k(\d+)-upper$/))) {
      return verifyDts(witness, Number(m[1]), Number(m[2]));
    }
    if ((m = id.match(/^sorting(?:-network)?-n(\d+)-upper$/))) {
      return verifySortingNetwork(witness, Number(m[1]));
    }
    if ((m = id.match(/^matmul-(\d+)x(\d+)x(\d+)-(z|f(\d+))-upper$/))) {
      const mod = m[4] === "z" ? 0 : Number(m[5]);
      return verifyMatmulTensor(witness, Number(m[1]), Number(m[2]), Number(m[3]), mod);
    }
    if ((m = id.match(/^(?:addition-chain-|addchain-n?)(\d+)-upper$/))) {
      return verifyAdditionChain(witness, Number(m[1]));
    }
    if ((m = id.match(/^xor-circuit-n(\d+)-s(\d+)-upper$/))) {
      return verifyXorCircuit(witness, Number(m[1]), Number(m[2]));
    }
    if ((m = id.match(/^flowshop-j(\d+)-m(\d+)-s(\d+)-upper$/))) {
      return verifyFlowshop(witness, Number(m[1]), Number(m[2]), Number(m[3]));
    }
    if ((m = id.match(/^datacenter(?:-graph)?-n(\d+)-d(\d+)-upper$/))) {
      return verifyDatacenterGraph(witness, Number(m[1]), Number(m[2]));
    }
    if ((m = id.match(/^ternary-psl-n(\d+)-w(\d+)-upper$/))) {
      return verifyTernaryPsl(witness, Number(m[1]), Number(m[2]));
    }
    if ((m = id.match(/^schur-s(\d+)-lower$/))) {
      return verifySchur(witness, Number(m[1]));
    }
    if ((m = id.match(/^capset-n(\d+)-lower$/))) {
      return verifyCapset(witness, Number(m[1]));
    }
    if ((m = id.match(/^ramsey-r(\d+)-(\d+)-lower$/)) || (m = id.match(/^ramsey-r(\d)(\d)-lower$/))) {
      return verifyRamsey(witness, Number(m[1]), Number(m[2]));
    }
    if (Object.prototype.hasOwnProperty.call(GATE_TARGET_SPECS, id)) {
      return verifyGateCircuit(witness, id);
    }

    return {
      ok: false,
      score: 0,
      message: `No edge-native verifier registered for problem "${id}" (family: ${problem.family ?? "unknown"}). Submit via GitHub PR.`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "verification error";
    return { ok: false, score: 0, message: `verification error: ${msg}` };
  }
}
