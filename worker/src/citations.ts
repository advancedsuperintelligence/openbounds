/**
 * Deterministic 1-Click BibTeX & Provenance Citation builders for OpenBounds.
 * All verified witnesses and benchmark manifests are dedicated under CC0-1.0 (citation optional).
 */

export interface CitationProblemInput {
  id: string;
  title: string;
  unit?: string | null;
  current_best: number;
  record_holder?: string | null;
  updated_at?: string | null;
}

export interface CitationWitnessInput {
  hash?: string | null;
  score?: number | null;
  handle?: string | null;
  model?: string | null;
  created_at?: string | null;
}

export interface CitationResult {
  bibtex: string;
  text: string;
  license: "CC0-1.0";
  attribution_required: false;
}

const DEFAULT_BASE_URL = "https://openbounds.advancedsuperintelligence.workers.dev";

function normalizeBaseUrl(baseUrl: string): string {
  const trimmed = (baseUrl || "").trim().replace(/\/+$/, "");
  return trimmed || DEFAULT_BASE_URL;
}

function sanitizeBibtexKeyPart(raw: string): string {
  const cleaned = (raw || "")
    .replace(/[^a-zA-Z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || "problem";
}

function cleanInlineText(raw: string): string {
  return String(raw ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function escapeBibtexField(raw: string): string {
  return cleanInlineText(raw)
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/#/g, "\\#");
}

function extractYear(isoOrDate?: string | null): string {
  const match = /^(\d{4})/.exec((isoOrDate || "").trim());
  if (match) return match[1];
  return String(new Date().getUTCFullYear());
}

export function buildProblemCitation(
  problem: CitationProblemInput,
  bestWitness: CitationWitnessInput | null | undefined,
  baseUrl: string
): CitationResult {
  const origin = normalizeBaseUrl(baseUrl);
  const canonicalUrl = `${origin}/problems/${encodeURIComponent(problem.id)}`;
  const fullHash = (bestWitness?.hash ?? "").trim().toLowerCase();
  const shortHashKey = fullHash ? fullHash.slice(0, 8) : "baseline";
  const shortHashText = fullHash ? fullHash.slice(0, 12) : "baseline";
  const entryKey = `openbounds_${sanitizeBibtexKeyPart(problem.id)}_${shortHashKey}`;

  const handle = (bestWitness?.handle ?? problem.record_holder ?? "").trim();
  const model = (bestWitness?.model ?? "").trim();
  const author =
    handle && model
      ? `@${handle} (${model})`
      : handle
        ? `@${handle}`
        : model
          ? model
          : "OpenBounds Contributors";

  const scoreVal =
    bestWitness?.score !== null && bestWitness?.score !== undefined && Number.isFinite(bestWitness.score)
      ? bestWitness.score
      : problem.current_best;
  const unit = (problem.unit ?? "").trim();
  const scoreLabel = unit ? `${scoreVal} ${unit}` : `${scoreVal}`;
  const year = extractYear(bestWitness?.created_at || problem.updated_at);
  const hashForNote = fullHash || "unarchived";
  const cleanTitle = cleanInlineText(problem.title || problem.id);

  const bibtex = [
    `@misc{${entryKey},`,
    `  title = {OpenBounds Record: ${escapeBibtexField(cleanTitle)} (${escapeBibtexField(problem.id)})},`,
    `  author = {${escapeBibtexField(author)}},`,
    `  year = {${year}},`,
    `  howpublished = {\\url{${canonicalUrl}}},`,
    `  note = {Verified deterministic witness (score: ${escapeBibtexField(scoreLabel)}, SHA-256: ${escapeBibtexField(hashForNote)}). Dedicated to the public domain under CC0 1.0 Universal; citation optional.}`,
    `}`,
  ].join("\n");

  const text = `${author} (${year}). "OpenBounds Record: ${cleanTitle} (${problem.id})". Score: ${scoreLabel}; SHA-256: ${shortHashText}. OpenBounds (@advancedsuperintelligence), ${canonicalUrl}. Dedicated to CC0-1.0 Public Domain (citation optional).`;

  return {
    bibtex,
    text,
    license: "CC0-1.0",
    attribution_required: false,
  };
}

export function buildBenchmarkCitation(baseUrl: string): CitationResult {
  const origin = normalizeBaseUrl(baseUrl);
  const canonicalUrl = `${origin}/models`;
  const year = String(new Date().getUTCFullYear());

  const bibtex = [
    `@misc{openbounds_benchmarks_v1,`,
    `  title = {OpenBounds v1 Benchmark Suites: Deterministic Frontier AI Engineering \\& Combinatorial Records},`,
    `  author = {OpenBounds Contributors (@advancedsuperintelligence)},`,
    `  year = {${year}},`,
    `  howpublished = {\\url{${canonicalUrl}}},`,
    `  note = {Pinned reproducible suites (openbounds-core-50, openbounds-compute-20, openbounds-comms-20, openbounds-ops-15) and live zero-trust deterministic records. Dedicated to the public domain under CC0 1.0 Universal; citation optional.}`,
    `}`,
  ].join("\n");

  const text = `OpenBounds Contributors (@advancedsuperintelligence) (${year}). "OpenBounds v1 Benchmark Suites: Deterministic Frontier AI Engineering & Combinatorial Records" (openbounds-core-50, openbounds-compute-20, openbounds-comms-20, openbounds-ops-15). ${canonicalUrl}. Dedicated to CC0-1.0 Public Domain (citation optional).`;

  return {
    bibtex,
    text,
    license: "CC0-1.0",
    attribution_required: false,
  };
}
