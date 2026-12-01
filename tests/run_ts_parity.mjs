#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verifyWitnessEdge } from "../worker/src/verifiers.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const assertMode = args.includes("--assert");
const pathArg = args.find((a) => !a.startsWith("-"));
const vectorsPath = pathArg ? path.resolve(pathArg) : path.join(__dirname, "parity_vectors.json");

const payload = JSON.parse(fs.readFileSync(vectorsPath, "utf8"));
const vectors = payload.vectors;
if (!Array.isArray(vectors) || vectors.length === 0) {
  console.error("No parity vectors found in", vectorsPath);
  process.exit(2);
}

const results = [];
let failures = 0;

for (const vec of vectors) {
  const res = verifyWitnessEdge(
    { id: vec.problem_id, family: vec.family },
    vec.witness
  );
  results.push({
    name: vec.name,
    family: vec.family,
    problem_id: vec.problem_id,
    ok: res.ok,
    score: res.score,
    message: res.message,
  });

  if (assertMode) {
    if (res.ok !== vec.expected_ok) {
      failures++;
      console.error(
        `FAIL ${vec.name} (${vec.problem_id}): ok=${res.ok}, expected=${vec.expected_ok} (${res.message})`
      );
    } else if (vec.expected_ok && res.score !== vec.expected_score) {
      failures++;
      console.error(
        `FAIL ${vec.name} (${vec.problem_id}): score=${res.score}, expected=${vec.expected_score}`
      );
    }
  }
}

process.stdout.write(JSON.stringify({ total: results.length, results }, null, 2) + "\n");
if (assertMode && failures > 0) {
  process.exit(1);
}
