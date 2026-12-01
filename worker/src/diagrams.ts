/**
 * Standalone pure-TypeScript Engineering Blueprint Diagram Renderer for OpenBounds.
 * Zero dependencies, strict input validation, XSS-safe SVG output, never throws.
 */

export interface BlueprintDiagram {
  title: string;
  subtitle: string;
  svg: string;
}

const SVG_WIDTH = 760;

const PALETTE = {
  bg: "#070b14",
  panel: "#0c1322",
  panelAlt: "#10192d",
  grid: "#162033",
  border: "#1e293b",
  borderBright: "#2d3d59",
  text: "#f8fafc",
  textMuted: "#94a3b8",
  textDim: "#64748b",
  emerald: "#34d399",
  cyan: "#38bdf8",
  gold: "#fbbf24",
  violet: "#a855f7",
  coral: "#fb7185",
  teal: "#2dd4bf",
  orange: "#f97316",
  indigo: "#818cf8",
  lime: "#a3e635",
  fuchsia: "#e879f9",
} as const;

const SYMBOL_PALETTE = [
  PALETTE.cyan,
  PALETTE.emerald,
  PALETTE.gold,
  PALETTE.violet,
  PALETTE.coral,
  PALETTE.teal,
  PALETTE.orange,
  PALETTE.indigo,
  PALETTE.lime,
  PALETTE.fuchsia,
];

const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
const FONT_SANS = "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

function isInt(x: unknown): x is number {
  return typeof x === "number" && Number.isInteger(x) && Number.isSafeInteger(x);
}

function escXml(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtNum(n: number): string {
  return Number.isFinite(n) ? n.toLocaleString("en-US") : "0";
}

function f1(n: number): string {
  return Number.isFinite(n) ? n.toFixed(1) : "0.0";
}

function symbolColor(sym: number): string {
  if (sym >= 0 && sym < SYMBOL_PALETTE.length) {
    return SYMBOL_PALETTE[sym];
  }
  const hue = Math.round(((sym * 137.508) % 360 + 360) % 360);
  return `hsl(${hue}, 74%, 58%)`;
}

function resolveFamily(family: string, problemId: string): string {
  const f = typeof family === "string" ? family.trim().toLowerCase() : "";
  if (f === "sorting" || f === "sorting_network" || f === "sorting-network") return "sorting-network";
  if (f === "labs") return "labs";
  if (f === "ternary-psl" || f === "ternary_psl") return "ternary-psl";
  if (f === "flowshop") return "flowshop";
  if (f === "datacenter-graph" || f === "datacenter_graph" || f === "datacenter") return "datacenter-graph";
  if (f === "covering-array" || f === "covering_array") return "covering-array";
  if (f === "golomb") return "golomb";
  if (f === "sidon") return "sidon";
  if (f) return f;

  const id = typeof problemId === "string" ? problemId.trim().toLowerCase() : "";
  if (id.startsWith("sorting")) return "sorting-network";
  if (id.startsWith("labs")) return "labs";
  if (id.startsWith("ternary-psl")) return "ternary-psl";
  if (id.startsWith("flowshop")) return "flowshop";
  if (id.startsWith("datacenter")) return "datacenter-graph";
  if (id.startsWith("ca-")) return "covering-array";
  if (id.startsWith("golomb")) return "golomb";
  if (id.startsWith("sidon")) return "sidon";
  return "";
}

function sanitizeUid(raw: string): string {
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return cleaned.slice(0, 32) || "blueprint";
}

function wrapBlueprintSvg(opts: {
  height: number;
  tag: string;
  accent: string;
  problemId: string;
  score: number;
  ariaLabel: string;
  uid: string;
  defs?: string;
  body: string;
  footerLeft?: string;
  footerRight?: string;
}): string {
  const h = Math.max(160, Math.round(opts.height));
  const gridId = `ob-grid-${opts.uid}`;
  const glowId = `ob-glow-${opts.uid}`;
  const scoreLabel = Number.isFinite(opts.score) ? fmtNum(opts.score) : "—";
  const pid = opts.problemId ? escXml(opts.problemId) : "witness";

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_WIDTH} ${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="${escXml(opts.ariaLabel)}">`
  );
  parts.push(`<defs>`);
  parts.push(
    `<pattern id="${gridId}" width="24" height="24" patternUnits="userSpaceOnUse">` +
      `<path d="M 24 0 L 0 0 0 24" fill="none" stroke="${PALETTE.grid}" stroke-width="0.6" stroke-opacity="0.7"/>` +
      `</pattern>`
  );
  parts.push(
    `<filter id="${glowId}" x="-30%" y="-30%" width="160%" height="160%">` +
      `<feGaussianBlur stdDeviation="2.2" result="blur"/>` +
      `<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>` +
      `</filter>`
  );
  if (opts.defs) parts.push(opts.defs);
  parts.push(`</defs>`);

  // Obsidian canvas + subtle blueprint grid + outer frame
  parts.push(`<rect x="0" y="0" width="${SVG_WIDTH}" height="${h}" rx="12" fill="${PALETTE.bg}"/>`);
  parts.push(`<rect x="0" y="0" width="${SVG_WIDTH}" height="${h}" rx="12" fill="url(#${gridId})"/>`);
  parts.push(
    `<rect x="0.75" y="0.75" width="${SVG_WIDTH - 1.5}" height="${h - 1.5}" rx="11.25" fill="none" stroke="${PALETTE.borderBright}" stroke-width="1"/>`
  );

  // Corner registration ticks
  parts.push(
    `<path d="M12 18 V12 H18 M${SVG_WIDTH - 18} 12 H${SVG_WIDTH - 12} V18 M12 ${h - 18} V${h - 12} H18 M${SVG_WIDTH - 18} ${h - 12} H${SVG_WIDTH - 12} V${h - 18}" fill="none" stroke="${opts.accent}" stroke-width="1.1" stroke-opacity="0.55"/>`
  );

  const scoreText = `SCORE ${scoreLabel}`;
  const scoreBoxW = Math.max(92, scoreText.length * 7 + 20);
  const scoreBoxX = SVG_WIDTH - 20 - scoreBoxW;

  // Header telemetry strip
  parts.push(`<circle cx="28" cy="28" r="4" fill="${opts.accent}" filter="url(#${glowId})"/>`);
  parts.push(
    `<text x="40" y="32" fill="${PALETTE.text}" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" letter-spacing="1.2">${escXml(opts.tag)}</text>`
  );
  // Generous clearance (24px+) after bold uppercase 11.5px title with 1.2px letter-spacing
  const estimatedTagEndX = 40 + opts.tag.length * 9.8 + 6;
  const pidX = Math.min(
    Math.max(180, Math.round(estimatedTagEndX + 24)),
    Math.max(180, scoreBoxX - 110)
  );
  const maxPidW = Math.max(84, scoreBoxX - pidX - 14);
  const pidW = Math.min(260, maxPidW, Math.round(pid.length * 6.8 + 20));
  parts.push(
    `<rect x="${pidX}" y="18" width="${pidW}" height="20" rx="5" fill="${PALETTE.panelAlt}" stroke="${PALETTE.borderBright}" stroke-width="0.9"/>`
  );
  parts.push(
    `<text x="${pidX + 9}" y="31.5" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="10.5">${pid}</text>`
  );
  parts.push(
    `<rect x="${scoreBoxX}" y="18" width="${scoreBoxW}" height="20" rx="5" fill="${PALETTE.panel}" stroke="${opts.accent}" stroke-opacity="0.45" stroke-width="0.9"/>`
  );
  parts.push(
    `<text x="${scoreBoxX + scoreBoxW / 2}" y="31.5" text-anchor="middle" fill="${opts.accent}" font-family="${FONT_MONO}" font-size="10.5" font-weight="600">${escXml(scoreText)}</text>`
  );
  parts.push(`<line x1="20" y1="48" x2="${SVG_WIDTH - 20}" y2="48" stroke="${PALETTE.border}" stroke-width="1"/>`);

  // Main body
  parts.push(opts.body);

  // Footer strip
  if (opts.footerLeft || opts.footerRight) {
    parts.push(`<line x1="20" y1="${h - 30}" x2="${SVG_WIDTH - 20}" y2="${h - 30}" stroke="${PALETTE.border}" stroke-width="0.9"/>`);
    if (opts.footerLeft) {
      parts.push(
        `<text x="24" y="${h - 12}" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="10">${escXml(opts.footerLeft)}</text>`
      );
    }
    if (opts.footerRight) {
      parts.push(
        `<text x="${SVG_WIDTH - 24}" y="${h - 12}" text-anchor="end" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="10">${escXml(opts.footerRight)}</text>`
      );
    }
  }

  parts.push(`</svg>`);
  return parts.join("");
}

// ---------------------------------------------------------------------------
// 1. Sorting Network (Knuth wire-and-comparator schematic)
// ---------------------------------------------------------------------------
function renderSortingNetwork(
  problemId: string,
  witness: Record<string, unknown>,
  score: number
): BlueprintDiagram | null {
  const comparators = witness.comparators;
  if (!Array.isArray(comparators) || comparators.length === 0 || comparators.length > 10_000) {
    return null;
  }

  const m = problemId.match(/^sorting(?:-network)?-n(\d+)/i);
  const parsedN = m ? Number(m[1]) : null;
  if (parsedN !== null && (!isInt(parsedN) || parsedN < 2 || parsedN > 64)) {
    return null;
  }

  let maxWire = -1;
  const pairs: Array<[number, number]> = new Array(comparators.length);
  for (let idx = 0; idx < comparators.length; idx++) {
    const c = comparators[idx];
    if (!Array.isArray(c) || c.length !== 2) return null;
    const i = c[0];
    const j = c[1];
    if (!isInt(i) || !isInt(j) || i < 0 || i >= j) return null;
    if (parsedN !== null && j >= parsedN) return null;
    if (j > maxWire) maxWire = j;
    pairs[idx] = [i, j];
  }

  const n = parsedN ?? maxWire + 1;
  if (n < 2 || n > 64) return null;

  // Greedy parallel layer packing
  const wireNextLayer = new Int32Array(n);
  const compLayers = new Int32Array(pairs.length);
  let maxLayer = 0;
  for (let idx = 0; idx < pairs.length; idx++) {
    const [a, b] = pairs[idx];
    const layer = wireNextLayer[a] > wireNextLayer[b] ? wireNextLayer[a] : wireNextLayer[b];
    compLayers[idx] = layer;
    wireNextLayer[a] = layer + 1;
    wireNextLayer[b] = layer + 1;
    if (layer > maxLayer) maxLayer = layer;
  }
  const depth = maxLayer + 1;

  const MAX_SHOWN_LAYERS = 44;
  const shownLayers = Math.min(depth, MAX_SHOWN_LAYERS);
  const layersByIdx: Array<Array<[number, number]>> = Array.from({ length: shownLayers }, () => []);
  for (let idx = 0; idx < pairs.length; idx++) {
    const l = compLayers[idx];
    if (l < shownLayers) {
      layersByIdx[l].push(pairs[idx]);
    }
  }

  const wireStep = n <= 8 ? 28 : n <= 16 ? 20 : n <= 32 ? 14 : 10;
  const topY = 74;
  const bottomY = topY + (n - 1) * wireStep;
  const height = bottomY + 54;
  const leftX = 62;
  const rightX = SVG_WIDTH - 48;
  const plotW = rightX - leftX;
  const colW = plotW / Math.max(1, shownLayers);
  const dotR = n <= 12 ? 4.2 : n <= 24 ? 3.2 : 2.3;
  const uid = sanitizeUid(`sn-${problemId}`);

  const body: string[] = [];

  // Layer alternating stage shading
  for (let l = 0; l < shownLayers; l++) {
    const cx = leftX + l * colW;
    if (l % 2 === 1) {
      body.push(
        `<rect x="${f1(cx)}" y="${topY - 12}" width="${f1(colW)}" height="${bottomY - topY + 24}" fill="${PALETTE.panelAlt}" fill-opacity="0.45"/>`
      );
    }
    if (shownLayers <= 24 || l % 2 === 0) {
      body.push(
        `<text x="${f1(cx + colW / 2)}" y="${topY - 16}" text-anchor="middle" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="8.5">L${l + 1}</text>`
      );
    }
  }

  // Horizontal wires + left labels
  const labelStep = n <= 20 ? 1 : n <= 40 ? 2 : 4;
  for (let w = 0; w < n; w++) {
    const y = topY + w * wireStep;
    body.push(
      `<line x1="${leftX - 8}" y1="${y}" x2="${rightX + 8}" y2="${y}" stroke="${PALETTE.borderBright}" stroke-width="1.25"/>`
    );
    if (w % labelStep === 0 || w === n - 1) {
      body.push(
        `<text x="${leftX - 14}" y="${y + 3.5}" text-anchor="end" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="10">w${w}</text>`
      );
    }
  }

  // Right-side min -> max output annotation
  body.push(
    `<text x="${rightX + 14}" y="${topY + 3.5}" fill="${PALETTE.emerald}" font-family="${FONT_MONO}" font-size="9">min</text>`
  );
  body.push(
    `<text x="${rightX + 14}" y="${bottomY + 3.5}" fill="${PALETTE.cyan}" font-family="${FONT_MONO}" font-size="9">max</text>`
  );

  // Comparators packed per layer with sub-column interval-overlap avoidance
  for (let l = 0; l < shownLayers; l++) {
    const comps = layersByIdx[l].slice().sort((u, v) => u[0] - v[0] || u[1] - v[1]);
    const subSlots: Array<Array<[number, number]>> = [];
    const compSlot = new Int32Array(comps.length);
    for (let i = 0; i < comps.length; i++) {
      const [a, b] = comps[i];
      let placed = -1;
      for (let s = 0; s < subSlots.length; s++) {
        let overlaps = false;
        for (const [sa, sb] of subSlots[s]) {
          if (!(b < sa || a > sb)) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          subSlots[s].push([a, b]);
          placed = s;
          break;
        }
      }
      if (placed === -1) {
        subSlots.push([[a, b]]);
        placed = subSlots.length - 1;
      }
      compSlot[i] = placed;
    }

    const numSlots = Math.max(1, subSlots.length);
    const colCenter = leftX + (l + 0.5) * colW;
    const spread = Math.min(colW * 0.72, (numSlots - 1) * 7.5);
    const color = l % 2 === 0 ? PALETTE.cyan : PALETTE.emerald;

    for (let i = 0; i < comps.length; i++) {
      const [a, b] = comps[i];
      const slot = compSlot[i];
      const offset = numSlots === 1 ? 0 : -spread / 2 + (slot * spread) / (numSlots - 1);
      const x = colCenter + offset;
      const y1 = topY + a * wireStep;
      const y2 = topY + b * wireStep;

      body.push(
        `<line x1="${f1(x)}" y1="${y1}" x2="${f1(x)}" y2="${y2}" stroke="${color}" stroke-width="1.9" stroke-opacity="0.92"/>`
      );
      body.push(
        `<circle cx="${f1(x)}" cy="${y1}" r="${dotR}" fill="${color}" stroke="${PALETTE.bg}" stroke-width="1"/>`
      );
      body.push(
        `<circle cx="${f1(x)}" cy="${y2}" r="${dotR}" fill="${color}" stroke="${PALETTE.bg}" stroke-width="1"/>`
      );
    }
  }

  const title = `${n}-Wire Sorting Network`;
  const subtitle = `${fmtNum(pairs.length)} comparators · parallel depth ${depth}`;
  const footerLeft =
    depth > shownLayers
      ? `Showing layers 1..${shownLayers} of ${depth} (+${depth - shownLayers} layers capped)`
      : `Knuth wire schematic · ${n} channels · ${depth} parallel stages`;

  const svg = wrapBlueprintSvg({
    height,
    tag: "SORTING NETWORK",
    accent: PALETTE.cyan,
    problemId,
    score,
    ariaLabel: `${title}: ${subtitle}`,
    uid,
    body: body.join(""),
    footerLeft,
    footerRight: "Zero-One Verified Topology",
  });

  return { title, subtitle, svg };
}

// ---------------------------------------------------------------------------
// 2. LABS & Ternary PSL (Autocorrelation sidelobe profile + polarity strip)
// ---------------------------------------------------------------------------
function renderAutocorrelation(
  family: "labs" | "ternary-psl",
  problemId: string,
  witness: Record<string, unknown>,
  score: number
): BlueprintDiagram | null {
  const seq = witness.seq;
  if (!Array.isArray(seq) || seq.length < 2 || seq.length > 10_000) {
    return null;
  }

  const n = seq.length;
  const arr = new Int8Array(n);
  let weight = 0;
  for (let i = 0; i < n; i++) {
    const v = seq[i];
    if (!isInt(v)) return null;
    if (family === "labs") {
      if (v !== -1 && v !== 1) return null;
    } else {
      if (v !== -1 && v !== 0 && v !== 1) return null;
    }
    arr[i] = v;
    if (v !== 0) weight++;
  }

  const lags = n - 1;
  const corr = new Int32Array(lags);
  let psl = 0;
  let energy = 0;
  for (let k = 1; k < n; k++) {
    let ck = 0;
    const limit = n - k;
    for (let i = 0; i < limit; i++) {
      ck += arr[i] * arr[i + k];
    }
    corr[k - 1] = ck;
    energy += ck * ck;
    const absCk = ck < 0 ? -ck : ck;
    if (absCk > psl) psl = absCk;
  }

  // Sample cleanly if n > 120 (preserve peak signed sidelobe per bin)
  const MAX_BINS = 120;
  const isSampled = lags > MAX_BINS;
  const binCount = isSampled ? MAX_BINS : lags;
  const binnedValues = new Int32Array(binCount);
  if (isSampled) {
    for (let b = 0; b < binCount; b++) {
      const start = Math.floor((b * lags) / binCount);
      const end = Math.max(start + 1, Math.floor(((b + 1) * lags) / binCount));
      let best = corr[start];
      let bestAbs = Math.abs(best);
      for (let idx = start + 1; idx < end; idx++) {
        const val = corr[idx];
        const absVal = Math.abs(val);
        if (absVal > bestAbs) {
          best = val;
          bestAbs = absVal;
        }
      }
      binnedValues[b] = best;
    }
  } else {
    for (let i = 0; i < lags; i++) binnedValues[i] = corr[i];
  }

  const height = 340;
  const chartLeft = 64;
  const chartRight = SVG_WIDTH - 28;
  const chartW = chartRight - chartLeft;
  const chartTop = 76;
  const chartBottom = 224;
  const zeroY = (chartTop + chartBottom) / 2;
  const halfH = (chartBottom - chartTop) / 2 - 6;
  const maxScale = Math.max(1, psl);
  const uid = sanitizeUid(`${family}-${problemId}`);

  const body: string[] = [];

  // Chart frame
  body.push(
    `<rect x="${chartLeft}" y="${chartTop}" width="${chartW}" height="${chartBottom - chartTop}" rx="6" fill="${PALETTE.panel}" fill-opacity="0.75" stroke="${PALETTE.border}" stroke-width="1"/>`
  );

  // PSL upper/lower envelope guides
  const pslOffset = (psl / maxScale) * halfH;
  if (psl > 0) {
    body.push(
      `<line x1="${chartLeft}" y1="${f1(zeroY - pslOffset)}" x2="${chartRight}" y2="${f1(zeroY - pslOffset)}" stroke="${PALETTE.gold}" stroke-opacity="0.35" stroke-dasharray="4 4" stroke-width="1"/>`
    );
    body.push(
      `<line x1="${chartLeft}" y1="${f1(zeroY + pslOffset)}" x2="${chartRight}" y2="${f1(zeroY + pslOffset)}" stroke="${PALETTE.gold}" stroke-opacity="0.35" stroke-dasharray="4 4" stroke-width="1"/>`
    );
  }

  // Zero baseline
  body.push(
    `<line x1="${chartLeft}" y1="${zeroY}" x2="${chartRight}" y2="${zeroY}" stroke="${PALETTE.borderBright}" stroke-width="1.2"/>`
  );

  // Y-axis ticks
  body.push(
    `<text x="${chartLeft - 8}" y="${f1(zeroY - halfH + 3)}" text-anchor="end" fill="${PALETTE.gold}" font-family="${FONT_MONO}" font-size="9.5">+${maxScale}</text>`
  );
  body.push(
    `<text x="${chartLeft - 8}" y="${f1(zeroY + 3.5)}" text-anchor="end" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="9.5">0</text>`
  );
  body.push(
    `<text x="${chartLeft - 8}" y="${f1(zeroY + halfH + 3)}" text-anchor="end" fill="${PALETTE.gold}" font-family="${FONT_MONO}" font-size="9.5">-${maxScale}</text>`
  );
  body.push(
    `<text x="18" y="${zeroY}" text-anchor="middle" transform="rotate(-90 18 ${zeroY})" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9.5">C_k</text>`
  );

  // Sidelobe bars / stems
  const slotW = chartW / binCount;
  const barW = Math.max(1.8, Math.min(10, slotW * 0.68));
  for (let b = 0; b < binCount; b++) {
    const val = binnedValues[b];
    const absVal = Math.abs(val);
    const isPeak = psl > 0 && absVal === psl;
    const barColor = isPeak ? PALETTE.gold : val >= 0 ? PALETTE.cyan : PALETTE.emerald;
    const cx = chartLeft + (b + 0.5) * slotW;
    const barH = (absVal / maxScale) * halfH;

    if (val === 0) {
      body.push(`<circle cx="${f1(cx)}" cy="${zeroY}" r="1.3" fill="${PALETTE.textDim}"/>`);
    } else if (val > 0) {
      const y = zeroY - barH;
      body.push(
        `<rect x="${f1(cx - barW / 2)}" y="${f1(y)}" width="${f1(barW)}" height="${f1(Math.max(1.5, barH))}" rx="1" fill="${barColor}" fill-opacity="${isPeak ? "0.95" : "0.82"}"/>`
      );
      if (isPeak) {
        body.push(`<circle cx="${f1(cx)}" cy="${f1(y)}" r="2.6" fill="${PALETTE.gold}"/>`);
      }
    } else {
      body.push(
        `<rect x="${f1(cx - barW / 2)}" y="${zeroY}" width="${f1(barW)}" height="${f1(Math.max(1.5, barH))}" rx="1" fill="${barColor}" fill-opacity="${isPeak ? "0.95" : "0.82"}"/>`
      );
      if (isPeak) {
        body.push(`<circle cx="${f1(cx)}" cy="${f1(zeroY + barH)}" r="2.6" fill="${PALETTE.gold}"/>`);
      }
    }
  }

  // Lag axis labels
  body.push(
    `<text x="${chartLeft + 4}" y="${chartBottom + 13}" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9">k=1</text>`
  );
  body.push(
    `<text x="${(chartLeft + chartRight) / 2}" y="${chartBottom + 13}" text-anchor="middle" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9">k=${Math.round(lags / 2)}</text>`
  );
  body.push(
    `<text x="${chartRight - 4}" y="${chartBottom + 13}" text-anchor="end" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9">k=${lags}</text>`
  );

  // Sequence polarity strip at bottom
  const stripY = 258;
  const stripH = 22;
  const maxCells = 240;
  const stripBins = Math.min(n, maxCells);
  const cellW = chartW / stripBins;

  body.push(
    `<text x="${chartLeft}" y="${stripY - 6}" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="9.5">SEQUENCE POLARITY (${n} chips${n > maxCells ? ", binned" : ""})</text>`
  );
  body.push(
    `<text x="${chartRight}" y="${stripY - 6}" text-anchor="end" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9">` +
      `<tspan fill="${PALETTE.emerald}">■ +1</tspan>` +
      (family === "ternary-psl" ? `  <tspan fill="${PALETTE.textDim}">■ 0</tspan>` : "") +
      `  <tspan fill="${PALETTE.violet}">■ -1</tspan></text>`
  );

  for (let b = 0; b < stripBins; b++) {
    const start = Math.floor((b * n) / stripBins);
    const end = Math.max(start + 1, Math.floor(((b + 1) * n) / stripBins));
    let sum = 0;
    for (let idx = start; idx < end; idx++) sum += arr[idx];
    const avg = sum / (end - start);
    let fill: string = PALETTE.panelAlt;
    let opacity = 0.9;
    if (avg > 0.15) {
      fill = PALETTE.emerald;
      opacity = 0.55 + 0.4 * Math.min(1, avg);
    } else if (avg < -0.15) {
      fill = PALETTE.violet;
      opacity = 0.55 + 0.4 * Math.min(1, -avg);
    }
    const x = chartLeft + b * cellW;
    const w = Math.max(1, cellW - (cellW > 3 ? 0.8 : 0));
    body.push(
      `<rect x="${f1(x)}" y="${stripY}" width="${f1(w)}" height="${stripH}" rx="${cellW > 5 ? 1.5 : 0}" fill="${fill}" fill-opacity="${opacity.toFixed(2)}"/>`
    );
  }
  body.push(
    `<rect x="${chartLeft}" y="${stripY}" width="${chartW}" height="${stripH}" rx="3" fill="none" stroke="${PALETTE.borderBright}" stroke-width="0.9"/>`
  );

  const merit = energy > 0 ? (n * n) / (2 * energy) : 0;
  const title = family === "labs" ? "LABS Autocorrelation Profile" : "Ternary PSL Autocorrelation Profile";
  const subtitle =
    family === "labs"
      ? `n=${n} · PSL=${psl} · energy=${fmtNum(energy)} · F=${merit.toFixed(2)}`
      : `n=${n} · weight=${weight}/${n} · PSL=${psl} · energy=${fmtNum(energy)}`;

  const svg = wrapBlueprintSvg({
    height,
    tag: family === "labs" ? "LABS SIDELOBE PROFILE" : "TERNARY PSL PROFILE",
    accent: PALETTE.gold,
    problemId,
    score,
    ariaLabel: `${title}: ${subtitle}`,
    uid,
    body: body.join(""),
    footerLeft: isSampled
      ? `Peak-preserving max-|C_k| binning (${binCount} bins across ${lags} lags)`
      : `Exact aperiodic autocorrelation across k=1..${lags}`,
    footerRight: `Peak |C_k| = ${psl}`,
  });

  return { title, subtitle, svg };
}

// ---------------------------------------------------------------------------
// 3. Flowshop (Multi-machine Gantt schedule chart)
// ---------------------------------------------------------------------------
const LCG_MASK64 = 0xffffffffffffffffn;
const LCG_MUL = 6364136223846793005n;
const LCG_INC = 1442695040888963407n;

function renderFlowshop(
  problemId: string,
  witness: Record<string, unknown>,
  score: number
): BlueprintDiagram | null {
  const m = problemId.match(/^flowshop-j(\d+)-m(\d+)-s(\d+)(?:-upper)?$/i);
  if (!m) return null;

  const jobs = Number(m[1]);
  const machines = Number(m[2]);
  const seed = Number(m[3]);
  if (
    !isInt(jobs) ||
    jobs < 2 ||
    jobs > 500 ||
    !isInt(machines) ||
    machines < 2 ||
    machines > 100 ||
    !isInt(seed) ||
    seed < 0
  ) {
    return null;
  }

  const order = witness.order;
  if (!Array.isArray(order) || order.length !== jobs) return null;
  const seen = new Uint8Array(jobs);
  const orderArr = new Int32Array(jobs);
  for (let i = 0; i < jobs; i++) {
    const j = order[i];
    if (!isInt(j) || j < 0 || j >= jobs || seen[j]) return null;
    seen[j] = 1;
    orderArr[i] = j;
  }

  // Deterministic LCG matrix matching verifiers/flowshop.py & worker/src/verifiers.ts
  let state =
    ((BigInt(jobs) * 1000003n) ^
      (BigInt(machines) * 1000033n) ^
      (BigInt(seed) * 2654435761n) ^
      0x9e3779b97f4a7c15n) &
    LCG_MASK64;

  const ptimes = new Int32Array(jobs * machines);
  for (let j = 0; j < jobs; j++) {
    const base = j * machines;
    for (let mach = 0; mach < machines; mach++) {
      state = (state * LCG_MUL + LCG_INC) & LCG_MASK64;
      ptimes[base + mach] = 1 + Number((state >> 32n) % 99n);
    }
  }

  // Exact start/end schedule computation
  const completion = new Int32Array(machines);
  const starts = new Int32Array(jobs * machines);
  const ends = new Int32Array(jobs * machines);
  for (let idx = 0; idx < jobs; idx++) {
    const job = orderArr[idx];
    const pBase = job * machines;
    const sBase = idx * machines;
    const s0 = completion[0];
    const e0 = s0 + ptimes[pBase];
    starts[sBase] = s0;
    ends[sBase] = e0;
    completion[0] = e0;
    for (let mach = 1; mach < machines; mach++) {
      const prev = completion[mach - 1];
      const cur = completion[mach];
      const st = cur > prev ? cur : prev;
      const en = st + ptimes[pBase + mach];
      starts[sBase + mach] = st;
      ends[sBase + mach] = en;
      completion[mach] = en;
    }
  }
  const makespan = Math.max(1, completion[machines - 1]);

  const MAX_JOBS = 40;
  const MAX_MACHINES = 12;
  const shownJobs = Math.min(jobs, MAX_JOBS);
  const shownMachines = Math.min(machines, MAX_MACHINES);

  const rowH = shownMachines <= 6 ? 28 : shownMachines <= 9 ? 22 : 18;
  const rowGap = 5;
  const chartTop = 72;
  const chartLeft = 58;
  const chartRight = SVG_WIDTH - 68;
  const chartW = chartRight - chartLeft;
  const chartBottom = chartTop + shownMachines * (rowH + rowGap) - rowGap;
  const height = chartBottom + 60;
  const uid = sanitizeUid(`fs-${problemId}`);

  const body: string[] = [];

  // Vertical time gridlines
  const tickCount = 5;
  for (let t = 0; t <= tickCount; t++) {
    const ratio = t / tickCount;
    const gx = chartLeft + ratio * chartW;
    const timeVal = Math.round(ratio * makespan);
    body.push(
      `<line x1="${f1(gx)}" y1="${chartTop - 4}" x2="${f1(gx)}" y2="${chartBottom + 4}" stroke="${PALETTE.grid}" stroke-width="1"/>`
    );
    body.push(
      `<text x="${f1(gx)}" y="${chartBottom + 18}" text-anchor="middle" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9">${fmtNum(timeVal)}</text>`
    );
  }

  // Machine rows + Gantt job blocks
  for (let mach = 0; mach < shownMachines; mach++) {
    const ry = chartTop + mach * (rowH + rowGap);
    body.push(
      `<rect x="${chartLeft}" y="${ry}" width="${chartW}" height="${rowH}" rx="4" fill="${PALETTE.panel}" stroke="${PALETTE.border}" stroke-width="0.8"/>`
    );
    body.push(
      `<text x="${chartLeft - 8}" y="${f1(ry + rowH / 2 + 3.5)}" text-anchor="end" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="10">M${mach + 1}</text>`
    );

    for (let idx = 0; idx < shownJobs; idx++) {
      const sBase = idx * machines;
      const st = starts[sBase + mach];
      const en = ends[sBase + mach];
      const bx = chartLeft + (st / makespan) * chartW;
      const bw = Math.max(1.2, ((en - st) / makespan) * chartW);
      const job = orderArr[idx];
      const color = symbolColor(job);
      body.push(
        `<rect x="${f1(bx)}" y="${ry + 1.5}" width="${f1(bw)}" height="${rowH - 3}" rx="2.5" fill="${color}" fill-opacity="0.84" stroke="${PALETTE.bg}" stroke-width="0.7"/>`
      );
      if (bw >= 20 && rowH >= 16) {
        body.push(
          `<text x="${f1(bx + bw / 2)}" y="${f1(ry + rowH / 2 + 3.2)}" text-anchor="middle" fill="${PALETTE.bg}" font-family="${FONT_MONO}" font-size="8.5" font-weight="700">J${job}</text>`
        );
      }
    }
  }

  // C_max right marker
  body.push(
    `<line x1="${chartRight}" y1="${chartTop - 8}" x2="${chartRight}" y2="${chartBottom + 6}" stroke="${PALETTE.gold}" stroke-width="1.6" stroke-dasharray="4 3"/>`
  );
  body.push(
    `<rect x="${chartRight + 6}" y="${f1((chartTop + chartBottom) / 2 - 14)}" width="54" height="28" rx="5" fill="${PALETTE.panelAlt}" stroke="${PALETTE.gold}" stroke-opacity="0.7" stroke-width="1"/>`
  );
  body.push(
    `<text x="${chartRight + 33}" y="${f1((chartTop + chartBottom) / 2 - 2)}" text-anchor="middle" fill="${PALETTE.gold}" font-family="${FONT_MONO}" font-size="8.5" font-weight="700">C_max</text>`
  );
  body.push(
    `<text x="${chartRight + 33}" y="${f1((chartTop + chartBottom) / 2 + 10)}" text-anchor="middle" fill="${PALETTE.text}" font-family="${FONT_MONO}" font-size="9.5" font-weight="700">${fmtNum(makespan)}</text>`
  );

  const caps: string[] = [];
  if (jobs > shownJobs) caps.push(`${shownJobs}/${jobs} jobs`);
  if (machines > shownMachines) caps.push(`${shownMachines}/${machines} machines`);

  const title = "Flow-Shop Gantt Schedule";
  const subtitle = `${jobs} jobs × ${machines} machines (seed ${seed}) · C_max = ${fmtNum(makespan)}`;

  const svg = wrapBlueprintSvg({
    height,
    tag: "FLOWSHOP GANTT",
    accent: PALETTE.emerald,
    problemId,
    score,
    ariaLabel: `${title}: ${subtitle}`,
    uid,
    body: body.join(""),
    footerLeft:
      caps.length > 0
        ? `Capped preview (${caps.join(", ")}) · exact C_max=${fmtNum(makespan)}`
        : `Permutation order: [${orderArr.slice(0, 12).join(", ")}${jobs > 12 ? ", …" : ""}]`,
    footerRight: `Makespan ${fmtNum(makespan)}`,
  });

  return { title, subtitle, svg };
}

// ---------------------------------------------------------------------------
// 4. Datacenter Graph (Ring topology for n <= 48, degree histogram for n > 48)
// ---------------------------------------------------------------------------
function renderDatacenterGraph(
  problemId: string,
  witness: Record<string, unknown>,
  score: number
): BlueprintDiagram | null {
  const edges = witness.edges;
  if (!Array.isArray(edges) || edges.length === 0 || edges.length > 20_000) {
    return null;
  }

  const m = problemId.match(/^datacenter(?:-graph)?-n(\d+)-d(\d+)/i);
  const parsedN = m ? Number(m[1]) : null;
  const parsedD = m ? Number(m[2]) : null;
  if (parsedN !== null && (!isInt(parsedN) || parsedN < 3 || parsedN > 512)) {
    return null;
  }

  let maxV = -1;
  const rawPairs: Array<[number, number]> = [];
  const seen = new Set<number>();
  const stride = parsedN ?? 1024;

  for (let idx = 0; idx < edges.length; idx++) {
    const e = edges[idx];
    if (!Array.isArray(e) || e.length !== 2) return null;
    const u = e[0];
    const v = e[1];
    if (!isInt(u) || !isInt(v) || u < 0 || v < 0 || u === v) return null;
    if (parsedN !== null && (u >= parsedN || v >= parsedN)) return null;
    if (u > maxV) maxV = u;
    if (v > maxV) maxV = v;
    const a = u < v ? u : v;
    const b = u < v ? v : u;
    const key = a * stride + b;
    if (!seen.has(key)) {
      seen.add(key);
      rawPairs.push([a, b]);
    }
  }

  const n = parsedN ?? maxV + 1;
  if (n < 3 || n > 512) return null;

  const deg = new Int32Array(n);
  for (const [u, v] of rawPairs) {
    deg[u]++;
    deg[v]++;
  }

  let minDeg = deg[0];
  let maxDeg = deg[0];
  let degSum = 0;
  for (let i = 0; i < n; i++) {
    if (deg[i] < minDeg) minDeg = deg[i];
    if (deg[i] > maxDeg) maxDeg = deg[i];
    degSum += deg[i];
  }
  const avgDeg = degSum / n;
  const uid = sanitizeUid(`dc-${problemId}`);

  if (n <= 48) {
    const height = 470;
    const cx = SVG_WIDTH / 2;
    const cy = 248;
    const ringR = 158;
    const labelR = ringR + 20;
    const nodeR = n <= 16 ? 10 : n <= 32 ? 7 : 5;
    const edgeOpacity = Math.max(0.18, Math.min(0.68, 22 / Math.max(1, rawPairs.length)));

    const nx = new Float64Array(n);
    const ny = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      nx[i] = cx + ringR * Math.cos(angle);
      ny[i] = cy + ringR * Math.sin(angle);
    }

    const body: string[] = [];

    // Subtle concentric guide rings
    body.push(
      `<circle cx="${cx}" cy="${cy}" r="${ringR}" fill="none" stroke="${PALETTE.border}" stroke-width="1" stroke-dasharray="3 4"/>`
    );
    body.push(
      `<circle cx="${cx}" cy="${cy}" r="${Math.round(ringR * 0.55)}" fill="none" stroke="${PALETTE.grid}" stroke-width="0.9"/>`
    );

    // Link chords (perimeter/adjacent in emerald, shortcut chords in cyan)
    for (const [u, v] of rawPairs) {
      const dist = Math.min(v - u, n - (v - u));
      const isLocal = dist <= 2;
      const stroke = isLocal ? PALETTE.emerald : PALETTE.cyan;
      const op = isLocal ? Math.min(0.8, edgeOpacity + 0.14) : edgeOpacity;
      body.push(
        `<line x1="${f1(nx[u])}" y1="${f1(ny[u])}" x2="${f1(nx[v])}" y2="${f1(ny[v])}" stroke="${stroke}" stroke-opacity="${op.toFixed(2)}" stroke-width="${rawPairs.length > 140 ? "1.0" : "1.35"}"/>`
      );
    }

    // Switch nodes + radial labels
    for (let i = 0; i < n; i++) {
      const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
      const x = nx[i];
      const y = ny[i];
      const lx = cx + labelR * Math.cos(angle);
      const ly = cy + labelR * Math.sin(angle);
      const strokeColor = deg[i] === maxDeg ? PALETTE.gold : PALETTE.cyan;

      body.push(
        `<circle cx="${f1(x)}" cy="${f1(y)}" r="${nodeR}" fill="${PALETTE.panel}" stroke="${strokeColor}" stroke-width="1.6"/>`
      );
      if (n <= 18) {
        body.push(
          `<text x="${f1(x)}" y="${f1(y + 3.2)}" text-anchor="middle" fill="${PALETTE.text}" font-family="${FONT_MONO}" font-size="8.5" font-weight="600">${i}</text>`
        );
      } else {
        body.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="${strokeColor}"/>`);
      }

      if (n > 18 && (n <= 36 || i % 2 === 0)) {
        body.push(
          `<text x="${f1(lx)}" y="${f1(ly + 3)}" text-anchor="middle" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="8.5">${i}</text>`
        );
      }
    }

    const title = "Datacenter Switch Ring Topology";
    const subtitle = `${n} switches · ${rawPairs.length} links · deg ${minDeg}–${maxDeg} (avg ${avgDeg.toFixed(1)})`;

    const svg = wrapBlueprintSvg({
      height,
      tag: "DATACENTER TOPOLOGY",
      accent: PALETTE.cyan,
      problemId,
      score,
      ariaLabel: `${title}: ${subtitle}`,
      uid,
      body: body.join(""),
      footerLeft: `Cyan = shortcut chords · Emerald = local links${parsedD !== null ? ` · cap d<=${parsedD}` : ""}`,
      footerRight: `${n} nodes / ${rawPairs.length} edges`,
    });

    return { title, subtitle, svg };
  }

  // n > 48: Degree-distribution histogram
  const counts = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    counts.set(deg[i], (counts.get(deg[i]) ?? 0) + 1);
  }
  const bins: Array<{ label: string; count: number; isPeak: boolean }> = [];
  const span = maxDeg - minDeg + 1;
  if (span <= 28) {
    for (let dVal = minDeg; dVal <= maxDeg; dVal++) {
      bins.push({ label: String(dVal), count: counts.get(dVal) ?? 0, isPeak: false });
    }
  } else {
    const targetBins = 24;
    const step = Math.ceil(span / targetBins);
    for (let lo = minDeg; lo <= maxDeg; lo += step) {
      const hi = Math.min(maxDeg, lo + step - 1);
      let sum = 0;
      for (let dVal = lo; dVal <= hi; dVal++) sum += counts.get(dVal) ?? 0;
      bins.push({ label: lo === hi ? String(lo) : `${lo}-${hi}`, count: sum, isPeak: false });
    }
  }

  let maxCount = 1;
  for (const b of bins) {
    if (b.count > maxCount) maxCount = b.count;
  }
  for (const b of bins) {
    if (b.count === maxCount) b.isPeak = true;
  }

  const height = 310;
  const chartLeft = 64;
  const chartRight = SVG_WIDTH - 28;
  const chartTop = 78;
  const chartBottom = 236;
  const chartW = chartRight - chartLeft;
  const chartH = chartBottom - chartTop;
  const slotW = chartW / Math.max(1, bins.length);
  const barW = Math.max(8, Math.min(36, slotW * 0.68));

  const body: string[] = [];
  body.push(
    `<rect x="${chartLeft}" y="${chartTop}" width="${chartW}" height="${chartH}" rx="6" fill="${PALETTE.panel}" fill-opacity="0.75" stroke="${PALETTE.border}" stroke-width="1"/>`
  );
  body.push(
    `<text x="${chartLeft - 8}" y="${chartTop + 8}" text-anchor="end" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="9.5">${maxCount}</text>`
  );
  body.push(
    `<text x="${chartLeft - 8}" y="${chartBottom}" text-anchor="end" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9.5">0</text>`
  );
  body.push(
    `<text x="18" y="${(chartTop + chartBottom) / 2}" text-anchor="middle" transform="rotate(-90 18 ${(chartTop + chartBottom) / 2})" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9.5">SWITCHES</text>`
  );

  for (let i = 0; i < bins.length; i++) {
    const b = bins[i];
    const cx = chartLeft + (i + 0.5) * slotW;
    const bh = (b.count / maxCount) * (chartH - 22);
    const by = chartBottom - bh;
    const fill = b.isPeak ? PALETTE.emerald : PALETTE.cyan;
    if (b.count > 0) {
      body.push(
        `<rect x="${f1(cx - barW / 2)}" y="${f1(by)}" width="${f1(barW)}" height="${f1(Math.max(2, bh))}" rx="3" fill="${fill}" fill-opacity="0.86"/>`
      );
      body.push(
        `<text x="${f1(cx)}" y="${f1(by - 5)}" text-anchor="middle" fill="${PALETTE.text}" font-family="${FONT_MONO}" font-size="9">${b.count}</text>`
      );
    }
    body.push(
      `<text x="${f1(cx)}" y="${chartBottom + 14}" text-anchor="middle" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="9">${escXml(b.label)}</text>`
    );
  }
  body.push(
    `<text x="${(chartLeft + chartRight) / 2}" y="${chartBottom + 30}" text-anchor="middle" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9.5">SWITCH DEGREE</text>`
  );

  const title = "Datacenter Degree Distribution";
  const subtitle = `${n} switches · ${rawPairs.length} links · deg ${minDeg}–${maxDeg} (avg ${avgDeg.toFixed(1)})`;

  const svg = wrapBlueprintSvg({
    height,
    tag: "DATACENTER DEGREE HISTOGRAM",
    accent: PALETTE.emerald,
    problemId,
    score,
    ariaLabel: `${title}: ${subtitle}`,
    uid,
    body: body.join(""),
    footerLeft: `Large topology (n=${n} > 48): degree histogram view${parsedD !== null ? ` · cap d<=${parsedD}` : ""}`,
    footerRight: `${rawPairs.length} bidirectional links`,
  });

  return { title, subtitle, svg };
}

// ---------------------------------------------------------------------------
// 5. Covering Array (Color-coded test-matrix heatmap grid)
// ---------------------------------------------------------------------------
function renderCoveringArray(
  problemId: string,
  witness: Record<string, unknown>,
  score: number
): BlueprintDiagram | null {
  const rows = witness.rows;
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 5000) return null;
  const firstRow = rows[0];
  if (!Array.isArray(firstRow) || firstRow.length === 0 || firstRow.length > 500) return null;

  const m = problemId.match(/^ca-t(\d+)-k(\d+)-v(\d+)/i);
  const parsedT = m ? Number(m[1]) : null;
  const parsedK = m ? Number(m[2]) : null;
  const parsedV = m ? Number(m[3]) : null;

  const totalRows = rows.length;
  const totalCols = firstRow.length;
  if (parsedK !== null && totalCols !== parsedK) return null;

  let maxSym = 0;
  for (let r = 0; r < totalRows; r++) {
    const row = rows[r];
    if (!Array.isArray(row) || row.length !== totalCols) return null;
    for (let c = 0; c < totalCols; c++) {
      const val = row[c];
      if (!isInt(val) || val < 0 || val > 64) return null;
      if (parsedV !== null && val >= parsedV) return null;
      if (val > maxSym) maxSym = val;
    }
  }
  const v = parsedV ?? maxSym + 1;

  const shownRows = Math.min(totalRows, 40);
  const shownCols = Math.min(totalCols, 30);

  const gridLeft = 52;
  const gridRight = SVG_WIDTH - 28;
  const gridTop = 76;
  const availW = gridRight - gridLeft;
  const cellW = availW / shownCols;
  const cellH = Math.max(8, Math.min(20, Math.round(360 / Math.max(12, shownRows))));
  const gridH = shownRows * cellH;
  const legendY = gridTop + gridH + 22;
  const height = legendY + 46;
  const uid = sanitizeUid(`ca-${problemId}`);

  const body: string[] = [];

  // Column labels
  const colStep = shownCols <= 15 ? 1 : shownCols <= 24 ? 2 : 5;
  for (let c = 0; c < shownCols; c++) {
    if (c % colStep === 0 || c === shownCols - 1) {
      const cx = gridLeft + (c + 0.5) * cellW;
      body.push(
        `<text x="${f1(cx)}" y="${gridTop - 7}" text-anchor="middle" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="8.5">c${c}</text>`
      );
    }
  }

  // Row labels & heatmap tiles
  const rowStep = shownRows <= 16 ? 1 : shownRows <= 28 ? 2 : 5;
  const showText = cellW >= 16 && cellH >= 12;
  const padX = cellW > 8 ? 1.4 : 0.6;
  const padY = cellH > 9 ? 1.4 : 0.6;

  for (let r = 0; r < shownRows; r++) {
    const ry = gridTop + r * cellH;
    if (r % rowStep === 0 || r === shownRows - 1) {
      body.push(
        `<text x="${gridLeft - 8}" y="${f1(ry + cellH / 2 + 3)}" text-anchor="end" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="8.5">r${r}</text>`
      );
    }
    const row = rows[r] as number[];
    for (let c = 0; c < shownCols; c++) {
      const sym = row[c];
      const color = symbolColor(sym);
      const x = gridLeft + c * cellW + padX / 2;
      const y = ry + padY / 2;
      const w = Math.max(1, cellW - padX);
      const h = Math.max(1, cellH - padY);
      body.push(
        `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${w >= 8 ? 2 : 0.8}" fill="${color}" fill-opacity="0.86"/>`
      );
      if (showText) {
        body.push(
          `<text x="${f1(x + w / 2)}" y="${f1(y + h / 2 + 3)}" text-anchor="middle" fill="${PALETTE.bg}" font-family="${FONT_MONO}" font-size="8.5" font-weight="700">${sym}</text>`
        );
      }
    }
  }

  // Symbol legend
  const shownSyms = Math.min(v, 10);
  let lx = gridLeft;
  body.push(
    `<text x="${lx}" y="${legendY + 4}" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="9.5">ALPHABET (v=${v}):</text>`
  );
  lx += 108;
  for (let s = 0; s < shownSyms; s++) {
    const col = symbolColor(s);
    body.push(`<rect x="${lx}" y="${legendY - 6}" width="11" height="11" rx="2.5" fill="${col}"/>`);
    body.push(
      `<text x="${lx + 15}" y="${legendY + 3.5}" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="9.5">${s}</text>`
    );
    lx += 34;
  }
  if (v > shownSyms) {
    body.push(
      `<text x="${lx}" y="${legendY + 3.5}" fill="${PALETTE.textDim}" font-family="${FONT_MONO}" font-size="9">+${v - shownSyms} more</text>`
    );
  }

  const cappedNotes: string[] = [];
  if (totalRows > shownRows) cappedNotes.push(`+${totalRows - shownRows} more rows`);
  if (totalCols > shownCols) cappedNotes.push(`+${totalCols - shownCols} more cols`);

  const title = "Covering Array Test Matrix";
  const subtitle = `CA(${totalRows}; ${parsedT !== null ? `t=${parsedT}, ` : ""}k=${totalCols}, v=${v}) · ${totalRows}×${totalCols} grid`;

  const svg = wrapBlueprintSvg({
    height,
    tag: "COVERING ARRAY HEATMAP",
    accent: PALETTE.violet,
    problemId,
    score,
    ariaLabel: `${title}: ${subtitle}`,
    uid,
    body: body.join(""),
    footerLeft:
      cappedNotes.length > 0
        ? `Showing ${shownRows}×${shownCols} of ${totalRows}×${totalCols} (${cappedNotes.join(", ")})`
        : `Full ${totalRows}×${totalCols} covering matrix (${v} symbols)`,
    footerRight: parsedT !== null ? `Strength t=${parsedT}` : "Combinatorial Test Suite",
  });

  return { title, subtitle, svg };
}

// ---------------------------------------------------------------------------
// 6. Golomb Ruler & Sidon Set (Calibrated precision tick ruler)
// ---------------------------------------------------------------------------
function renderCalibratedRuler(
  family: "golomb" | "sidon",
  problemId: string,
  witness: Record<string, unknown>,
  score: number
): BlueprintDiagram | null {
  const rawList = family === "golomb" ? witness.marks : witness.elements;
  if (!Array.isArray(rawList) || rawList.length === 0 || rawList.length > 50_000) {
    return null;
  }
  if (family === "golomb" && rawList.length < 2) return null;

  const values: number[] = new Array(rawList.length);
  for (let i = 0; i < rawList.length; i++) {
    const val = rawList[i];
    if (!isInt(val) || val < 0) return null;
    values[i] = val;
  }

  if (family === "golomb") {
    for (let i = 0; i < values.length - 1; i++) {
      if (values[i] >= values[i + 1]) return null;
    }
  } else {
    values.sort((a, b) => a - b);
    for (let i = 0; i < values.length - 1; i++) {
      if (values[i] === values[i + 1]) return null;
    }
  }

  let parsedN: number | null = null;
  if (family === "sidon") {
    const m = problemId.match(/^sidon-(\d+)-lower$/i);
    if (m) parsedN = Number(m[1]);
  }

  const maxElem = values[values.length - 1];
  const rulerMax = Math.max(1, parsedN !== null && parsedN >= maxElem ? parsedN : maxElem);
  const count = values.length;

  const height = 250;
  const barLeft = 48;
  const barRight = SVG_WIDTH - 48;
  const barW = barRight - barLeft;
  const rulerY = 148;
  const barH = 14;
  const uid = sanitizeUid(`${family}-${problemId}`);

  const body: string[] = [];

  // Calibrated ruler bar
  body.push(
    `<rect x="${barLeft}" y="${rulerY}" width="${barW}" height="${barH}" rx="4" fill="${PALETTE.panel}" stroke="${PALETTE.borderBright}" stroke-width="1.1"/>`
  );

  // Scale ticks at 0, 25%, 50%, 75%, max
  const scaleFracs = [0, 0.25, 0.5, 0.75, 1];
  for (const frac of scaleFracs) {
    const sx = barLeft + frac * barW;
    const sVal = Math.round(frac * rulerMax);
    body.push(
      `<line x1="${f1(sx)}" y1="${rulerY + barH}" x2="${f1(sx)}" y2="${rulerY + barH + 10}" stroke="${PALETTE.textMuted}" stroke-width="1.1"/>`
    );
    body.push(
      `<text x="${f1(sx)}" y="${rulerY + barH + 23}" text-anchor="middle" fill="${PALETTE.textMuted}" font-family="${FONT_MONO}" font-size="9.5">${fmtNum(sVal)}</text>`
    );
  }

  // Minor sub-ticks along ruler bottom
  for (let i = 1; i < 20; i++) {
    if (i % 5 === 0) continue;
    const sx = barLeft + (i / 20) * barW;
    body.push(
      `<line x1="${f1(sx)}" y1="${rulerY + barH}" x2="${f1(sx)}" y2="${rulerY + barH + 5}" stroke="${PALETTE.borderBright}" stroke-width="0.8"/>`
    );
  }

  // Size guard if many marks/elements
  const MAX_MARKERS = 250;
  let displayValues = values;
  let sampled = false;
  if (count > MAX_MARKERS) {
    sampled = true;
    displayValues = [];
    for (let i = 0; i < MAX_MARKERS; i++) {
      const idx = Math.round((i * (count - 1)) / (MAX_MARKERS - 1));
      displayValues.push(values[idx]);
    }
  }

  // Render marks/elements as crisp vertical ticks with glowing tips
  const labelSlots = [-1, -1, -1]; // track right-most x per stagger tier to avoid collisions
  for (let i = 0; i < displayValues.length; i++) {
    const v = displayValues[i];
    const x = barLeft + (v / rulerMax) * barW;
    const isEndpoint = i === 0 || i === displayValues.length - 1;
    const color = isEndpoint ? PALETTE.gold : i % 2 === 0 ? PALETTE.cyan : PALETTE.emerald;
    const stemTop = isEndpoint ? rulerY - 38 : rulerY - 26;

    body.push(
      `<line x1="${f1(x)}" y1="${stemTop}" x2="${f1(x)}" y2="${rulerY + barH}" stroke="${color}" stroke-width="${count > 80 ? "1.1" : "1.6"}" stroke-opacity="${count > 120 ? "0.78" : "0.95"}"/>`
    );
    if (count <= 120 || isEndpoint) {
      body.push(
        `<circle cx="${f1(x)}" cy="${stemTop}" r="${isEndpoint ? 3.8 : 2.8}" fill="${color}" stroke="${PALETTE.bg}" stroke-width="0.9"/>`
      );
    }

    // Smart non-overlapping labels
    const shouldTryLabel = count <= 28 || isEndpoint || i % Math.ceil(displayValues.length / 10) === 0;
    if (shouldTryLabel) {
      const txt = fmtNum(v);
      const halfLabelW = txt.length * 3.4 + 6;
      let chosenTier = -1;
      for (let tier = 0; tier < 3; tier++) {
        if (x - halfLabelW > labelSlots[tier]) {
          chosenTier = tier;
          labelSlots[tier] = x + halfLabelW;
          break;
        }
      }
      if (chosenTier !== -1) {
        const ly = rulerY - 46 - chosenTier * 13;
        body.push(
          `<text x="${f1(x)}" y="${ly}" text-anchor="middle" fill="${isEndpoint ? PALETTE.gold : PALETTE.text}" font-family="${FONT_MONO}" font-size="9">${escXml(txt)}</text>`
        );
      }
    }
  }

  const pairDiffs = (count * (count - 1)) / 2;
  const title = family === "golomb" ? "Golomb Ruler Calibration" : "Sidon Set Calibrated Ruler";
  const subtitle =
    family === "golomb"
      ? `${count} marks · length ${fmtNum(maxElem)} · ${fmtNum(pairDiffs)} distinct intervals`
      : `${count} elements in {1..${fmtNum(rulerMax)}} · max=${fmtNum(maxElem)}`;

  const svg = wrapBlueprintSvg({
    height,
    tag: family === "golomb" ? "GOLOMB PRECISION RULER" : "SIDON PRECISION RULER",
    accent: PALETTE.gold,
    problemId,
    score,
    ariaLabel: `${title}: ${subtitle}`,
    uid,
    body: body.join(""),
    footerLeft: sampled
      ? `Sampled ${displayValues.length} of ${count} ticks along 0..${fmtNum(rulerMax)}`
      : `${count} calibrated marks along 0..${fmtNum(rulerMax)}`,
    footerRight: family === "golomb" ? "All Pairwise Differences Distinct" : "All Pairwise Sums Distinct",
  });

  return { title, subtitle, svg };
}

// ---------------------------------------------------------------------------
// Public Entrypoint
// ---------------------------------------------------------------------------
export function renderBlueprintDiagramSvg(
  family: string,
  problemId: string,
  witness: Record<string, unknown>,
  score: number
): BlueprintDiagram | null {
  try {
    if (!witness || typeof witness !== "object" || Array.isArray(witness)) {
      return null;
    }
    const safeId = typeof problemId === "string" ? problemId.trim() : "";
    const fam = resolveFamily(family, safeId);

    switch (fam) {
      case "sorting-network":
        return renderSortingNetwork(safeId, witness, score);
      case "labs":
        return renderAutocorrelation("labs", safeId, witness, score);
      case "ternary-psl":
        return renderAutocorrelation("ternary-psl", safeId, witness, score);
      case "flowshop":
        return renderFlowshop(safeId, witness, score);
      case "datacenter-graph":
        return renderDatacenterGraph(safeId, witness, score);
      case "covering-array":
        return renderCoveringArray(safeId, witness, score);
      case "golomb":
        return renderCalibratedRuler("golomb", safeId, witness, score);
      case "sidon":
        return renderCalibratedRuler("sidon", safeId, witness, score);
      default:
        return null;
    }
  } catch {
    return null;
  }
}
