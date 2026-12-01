import {
  REVIEWED_FRONTIER_IDS,
  REVIEWED_SOLVED_IDS,
  classifyFrontierStatus,
  frontierStatusLabel,
  getReviewedEntry,
} from "./literature";

export interface CitationProblemInput {
  id: string;
  title: string;
  objective: string;
  unit: string;
  current_best: number;
  record_holder?: string | null;
  updated_at: string;
}

export interface CitationWitnessInput {
  hash: string;
  handle: string;
  model?: string | null;
  score: number;
  created_at: string;
}

export interface CitationResult {
  bibtex: string;
  text: string;
  license: "CC0-1.0";
  attribution_required: false;
}

function escapeBibtex(value: string): string {
  return String(value)
    .replaceAll("\\", "\\textbackslash ")
    .replaceAll("{", "\\{")
    .replaceAll("}", "\\}")
    .replaceAll("&", "\\&")
    .replaceAll("%", "\\%")
    .replaceAll("_", "\\_");
}

function sanitizeBibKey(value: string): string {
  return String(value).replace(/[^a-zA-Z0-9_:-]+/g, "_");
}

function resolveYear(isoDate: string | null | undefined): string {
  if (isoDate && /^\d{4}/.test(isoDate)) {
    return isoDate.slice(0, 4);
  }
  return String(new Date().getUTCFullYear());
}

/**
 * Build an accurate BibTeX & plain-text citation without conflating practice Arena scores
 * with primary-source published records or proven optima.
 */
export function buildProblemCitation(
  problem: CitationProblemInput,
  witness: CitationWitnessInput | null,
  baseUrl: string
): CitationResult {
  const origin = baseUrl.replace(/\/+$/, "");
  const canonicalUrl = `${origin}/problems/${encodeURIComponent(problem.id)}`;
  const reviewed = getReviewedEntry(problem.id);
  const year = resolveYear(witness?.created_at ?? problem.updated_at);
  const holder = witness?.handle?.trim() || "OpenBounds Contributors";
  const key = sanitizeBibKey(`openbounds_${problem.id}_${witness ? witness.score : "catalog"}`);

  const hasWitness = Boolean(witness);
  const frontierStatus = hasWitness
    ? classifyFrontierStatus(problem.objective, witness!.score, reviewed)
    : null;
  const statusText = frontierStatus
    ? frontierStatusLabel(frontierStatus, reviewed?.proven_optimal ?? false)
    : "No OpenBounds witness verified yet";

  const arenaStr = hasWitness
    ? `verified Arena score ${witness!.score} ${reviewed?.units ?? problem.unit} (${statusText})`
    : `no verified OpenBounds witness yet`;
  const pubStr = reviewed
    ? `primary-source published_best ${reviewed.published_best} ${reviewed.units}${reviewed.proven_optimal ? " (proven optimal)" : ""} per ${reviewed.primary_citation_label} (${reviewed.primary_citation_url})`
    : `unreviewed catalog entry`;

  const noteParts = [
    `Frontier Status: ${statusText}`,
    hasWitness
      ? `Verified Arena Best: ${witness!.score} ${reviewed?.units ?? problem.unit}`
      : `Verified Arena Best: none recorded`,
    reviewed
      ? `Published Best: ${reviewed.published_best} ${reviewed.units}${reviewed.proven_optimal ? " (proven optimal)" : ""} [${reviewed.primary_citation_label}: ${reviewed.primary_citation_url}]`
      : `Published Best: unreviewed`,
    `Convention: ${reviewed?.objective_convention ?? problem.objective}`,
    witness ? `SHA-256 Witness: ${witness.hash}` : null,
    witness?.model ? `Model: ${witness.model}` : null,
    `License: CC0-1.0 Universal (attribution strictly optional)`,
  ].filter(Boolean);

  const bibTitle = hasWitness
    ? `${problem.title} — OpenBounds Verified Witness (${witness!.score} ${problem.unit}, ${statusText})`
    : `${problem.title} — OpenBounds Curated Benchmark (${reviewed?.published_best ?? problem.current_best} ${problem.unit})`;

  const bibtex = [
    `@misc{${key},`,
    `  author = {${escapeBibtex(holder)}},`,
    `  title = {${escapeBibtex(bibTitle)}},`,
    `  year = {${year}},`,
    `  howpublished = {\\url{${canonicalUrl}}},`,
    `  note = {${escapeBibtex(noteParts.join("; "))}},`,
    `}`,
  ].join("\n");

  const hashSuffix = witness ? ` [sha256:${witness.hash.slice(0, 12)}]` : "";
  const text = `${holder} (${year}). "${problem.title}" (${arenaStr}; ${pubStr})${hashSuffix}. ${canonicalUrl}. Dedicated to CC0-1.0 Public Domain (citation optional).`;

  return {
    bibtex,
    text,
    license: "CC0-1.0",
    attribution_required: false,
  };
}

export function buildBenchmarkCitation(baseUrl: string): CitationResult {
  const origin = baseUrl.replace(/\/+$/, "");
  const canonicalUrl = `${origin}/models`;
  const year = String(new Date().getUTCFullYear());

  const frontierCount = REVIEWED_FRONTIER_IDS.length;
  const solvedCount = REVIEWED_SOLVED_IDS.length;

  const bibtex = [
    `@misc{openbounds_frontier_benchmark_${year},`,
    `  author = {{OpenBounds Contributors (@advancedsuperintelligence)}},`,
    `  title = {OpenBounds Curated Frontier & Solved Archive: Deterministic Combinatorial Verification},`,
    `  year = {${year}},`,
    `  howpublished = {\\url{${canonicalUrl}}},`,
    `  note = {${frontierCount} primary-source cited open frontiers and ${solvedCount} proven solved benchmarks under deterministic edge verification; CC0-1.0 Public Domain (attribution optional)},`,
    `}`,
  ].join("\n");

  const text = `OpenBounds Contributors (@advancedsuperintelligence) (${year}). "OpenBounds Curated Frontier & Solved Archive: Deterministic Combinatorial Verification" (${frontierCount} Cited Open Frontiers, ${solvedCount} Proven Solved Benchmarks). ${canonicalUrl}. Dedicated to CC0-1.0 Public Domain (citation optional).`;

  return {
    bibtex,
    text,
    license: "CC0-1.0",
    attribution_required: false,
  };
}
