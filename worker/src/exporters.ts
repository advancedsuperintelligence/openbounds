/**
 * CC0 1.0 Drop-In Code Exporters for OpenBounds verified witnesses.
 * Supports all 20 verified combinatorial & hardware families in C/C++ (.h), Python (.py), Verilog (.v), and JSON (.json).
 */

export type ExportFormat = "c" | "python" | "json" | "verilog";

export interface WitnessExportMeta {
  problem_id: string;
  title: string;
  family: string;
  score: number;
  unit: string;
  witness_hash: string;
  origin: string;
  is_reference_baseline?: boolean;
  primary_citation_label?: string;
}

export interface WitnessExportResult {
  filename: string;
  contentType: string;
  code: string;
}

interface Array1DSpec {
  kind: "1d";
  field: string;
  cType: string;
  pyName: string;
}

interface Array2DSpec {
  kind: "2d";
  field: string;
  cType: string;
  pyName: string;
}

interface PairListSpec {
  kind: "pairs";
  field: string;
  pyName: string;
  sortHelper?: boolean;
}

type FamilySpec = Array1DSpec | Array2DSpec | PairListSpec;

const FAMILY_SPECS: Record<string, FamilySpec> = {
  sidon: { kind: "1d", field: "elements", cType: "int", pyName: "ELEMENTS" },
  apfree: { kind: "1d", field: "elements", cType: "int", pyName: "ELEMENTS" },
  "b3-set": { kind: "1d", field: "elements", cType: "int", pyName: "ELEMENTS" },
  golomb: { kind: "1d", field: "marks", cType: "int", pyName: "MARKS" },
  labs: { kind: "1d", field: "seq", cType: "int8_t", pyName: "SEQ" },
  "ternary-psl": { kind: "1d", field: "seq", cType: "int8_t", pyName: "SEQ" },
  "addition-chain": { kind: "1d", field: "chain", cType: "int", pyName: "CHAIN" },
  flowshop: { kind: "1d", field: "order", cType: "int", pyName: "ORDER" },
  schur: { kind: "1d", field: "colors", cType: "int", pyName: "COLORS" },
  "covering-array": { kind: "2d", field: "rows", cType: "int", pyName: "ROWS" },
  dts: { kind: "2d", field: "rows", cType: "int", pyName: "ROWS" },
  "constant-weight-code": { kind: "2d", field: "codewords", cType: "uint8_t", pyName: "CODEWORDS" },
  "binary-code": { kind: "2d", field: "codewords", cType: "uint8_t", pyName: "CODEWORDS" },
  capset: { kind: "2d", field: "points", cType: "uint8_t", pyName: "POINTS" },
  "sorting-network": { kind: "pairs", field: "comparators", pyName: "COMPARATORS", sortHelper: true },
  "datacenter-graph": { kind: "pairs", field: "edges", pyName: "EDGES" },
};

function sanitizeIdent(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_]/g, "_").replace(/^_+/, "");
  return cleaned || "witness";
}

function cleanCommentText(raw: string): string {
  return String(raw ?? "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\*\//g, "* /")
    .replace(/"""/g, '\\"\\"\\"')
    .trim();
}

function resolveFamily(family: string, problemId: string): string {
  const f = family.trim().toLowerCase();
  if (f === "b3") return "b3-set";
  if (f === "sorting") return "sorting-network";
  if (f) return f;
  const id = problemId.trim().toLowerCase();
  if (id.startsWith("sorting")) return "sorting-network";
  if (id.startsWith("xor-circuit")) return "xor-circuit";
  if (id.startsWith("gate-")) return "gate-circuit";
  if (id.startsWith("labs")) return "labs";
  if (id.startsWith("ternary-psl")) return "ternary-psl";
  if (id.startsWith("ca-")) return "covering-array";
  if (id.startsWith("cwcode")) return "constant-weight-code";
  if (id.startsWith("binarycode") || id.startsWith("bincode")) return "binary-code";
  if (id.startsWith("sidon")) return "sidon";
  if (id.startsWith("golomb")) return "golomb";
  if (id.startsWith("apfree")) return "apfree";
  if (id.startsWith("b3-")) return "b3-set";
  if (id.startsWith("addition-chain") || id.startsWith("addchain")) return "addition-chain";
  if (id.startsWith("matmul")) return "matmul-tensor";
  if (id.startsWith("dts")) return "dts";
  if (id.startsWith("flowshop")) return "flowshop";
  if (id.startsWith("datacenter")) return "datacenter-graph";
  if (id.startsWith("schur")) return "schur";
  if (id.startsWith("capset")) return "capset";
  if (id.startsWith("ramsey")) return "ramsey";
  return "";
}

function toIntList(val: unknown): number[] {
  if (!Array.isArray(val)) return [];
  return val.map((x) => (typeof x === "number" && Number.isFinite(x) ? Math.trunc(x) : 0));
}

function toIntMatrix(val: unknown): number[][] {
  if (!Array.isArray(val)) return [];
  return val.map((row) => toIntList(row));
}

function formatCInt1D(cType: string, name: string, arr: number[]): string {
  if (arr.length === 0) return `static const ${cType} * const ${name} = NULL;\n`;
  const lines: string[] = [];
  for (let i = 0; i < arr.length; i += 16) {
    lines.push("  " + arr.slice(i, i + 16).join(", "));
  }
  return `static const ${cType} ${name}[${arr.length}] = {\n${lines.join(",\n")}\n};\n`;
}

function formatCInt2D(cType: string, name: string, rows: number[][], fixedCols?: number): string {
  const cols = fixedCols ?? rows.reduce((m, r) => Math.max(m, r.length), 0);
  if (rows.length === 0 || cols === 0) return `/* empty ${name} */\n`;
  const body = rows.map((r) => "  {" + r.join(", ") + "}").join(",\n");
  return `static const ${cType} ${name}[${rows.length}][${cols}] = {\n${body}\n};\n`;
}

function formatPyInt1D(name: string, arr: number[]): string {
  if (arr.length === 0) return `${name} = []\n`;
  const lines: string[] = [];
  for (let i = 0; i < arr.length; i += 16) {
    lines.push("    " + arr.slice(i, i + 16).join(", "));
  }
  return `${name} = [\n${lines.join(",\n")},\n]\n`;
}

function formatPyInt2D(name: string, rows: number[][], asTuples = false): string {
  if (rows.length === 0) return `${name} = []\n`;
  const [l, r] = asTuples ? ["(", ")"] : ["[", "]"];
  const body = rows.map((row) => `    ${l}${row.join(", ")}${r}`).join(",\n");
  return `${name} = [\n${body},\n]\n`;
}

interface ParsedGate {
  op: "XOR" | "XNOR" | "AND" | "OR" | "NAND" | "NOR" | "NOT";
  a: number;
  b: number;
}

const GATE_OP_TO_CODE: Record<ParsedGate["op"], number> = {
  XOR: 0,
  XNOR: 1,
  AND: 2,
  OR: 3,
  NAND: 4,
  NOR: 5,
  NOT: 6,
};

const GATE_INPUT_BITS_BY_ID: Record<string, number> = {
  "gate-present-sbox4-upper": 4,
  "gate-gift-sbox4-upper": 4,
  "gate-prince-sbox4-upper": 4,
  "gate-ascon-sbox5-upper": 5,
  "gate-keccak-chi5-upper": 5,
  "gate-mul3x3-upper": 6,
  "gate-mul4x4-upper": 8,
  "gate-aes-sbox8-upper": 8,
};

function parseGateCircuitWitness(
  problemId: string,
  witness: Record<string, unknown>
): { inputBits: number; outputs: number[]; gates: ParsedGate[] } {
  const outputs = toIntList(witness.outputs);
  const rawGates = Array.isArray(witness.gates) ? witness.gates : [];
  const gates: ParsedGate[] = [];
  for (const g of rawGates) {
    if (!Array.isArray(g) || g.length < 2) continue;
    const rawOp = typeof g[0] === "string" ? g[0].trim().toUpperCase() : "";
    if (
      rawOp !== "XOR" &&
      rawOp !== "XNOR" &&
      rawOp !== "AND" &&
      rawOp !== "OR" &&
      rawOp !== "NAND" &&
      rawOp !== "NOR" &&
      rawOp !== "NOT"
    ) {
      continue;
    }
    const a = typeof g[1] === "number" && Number.isFinite(g[1]) ? Math.trunc(g[1]) : 0;
    const b =
      rawOp === "NOT"
        ? 0
        : typeof g[2] === "number" && Number.isFinite(g[2])
          ? Math.trunc(g[2])
          : 0;
    gates.push({ op: rawOp, a, b });
  }
  const inputBits = GATE_INPUT_BITS_BY_ID[problemId] ?? Math.max(1, outputs.length);
  return { inputBits, outputs, gates };
}

function verilogGateExpr(g: ParsedGate): string {
  switch (g.op) {
    case "XOR":
      return `w[${g.a}] ^ w[${g.b}]`;
    case "XNOR":
      return `~(w[${g.a}] ^ w[${g.b}])`;
    case "AND":
      return `w[${g.a}] & w[${g.b}]`;
    case "OR":
      return `w[${g.a}] | w[${g.b}]`;
    case "NAND":
      return `~(w[${g.a}] & w[${g.b}])`;
    case "NOR":
      return `~(w[${g.a}] | w[${g.b}])`;
    case "NOT":
      return `~w[${g.a}]`;
  }
}

export function formatWitnessExport(
  meta: WitnessExportMeta,
  witness: Record<string, unknown>,
  format: ExportFormat
): WitnessExportResult {
  const origin = meta.origin.replace(/\/+$/, "");
  const sourceUrl = `${origin}/problems/${encodeURIComponent(meta.problem_id)}`;
  const fileBase = meta.problem_id.replace(/[^a-zA-Z0-9_-]/g, "_") || "witness";
  const family = resolveFamily(meta.family, meta.problem_id);

  if (format === "json") {
    return {
      filename: `${fileBase}.json`,
      contentType: "application/json; charset=utf-8",
      code:
        JSON.stringify(
          {
            schema: "openbounds.witness.v1",
            license: "CC0-1.0",
            problem_id: meta.problem_id,
            title: meta.title,
            family: family || null,
            score: meta.score,
            unit: meta.unit,
            witness_hash: meta.witness_hash,
            ...(meta.is_reference_baseline
              ? {
                  baseline_kind: "literature_reference",
                  ...(meta.primary_citation_label ? { primary_citation: meta.primary_citation_label } : {}),
                }
              : {}),
            source: sourceUrl,
            witness,
          },
          null,
          2
        ) + "\n",
    };
  }

  const ident = sanitizeIdent(meta.problem_id);
  const cLower = `ob_${ident.toLowerCase()}`;
  const cUpper = `OB_${ident.toUpperCase()}`;
  const scoreStr = cleanCommentText(`${meta.score} ${meta.unit}`);
  const headerLines = [
    "OpenBounds Verified Blueprint - CC0 1.0 Universal (Public Domain)",
    `Problem: ${cleanCommentText(meta.problem_id)} - ${cleanCommentText(meta.title)}`,
    `Family:  ${cleanCommentText(family || "general")}`,
    `Score:   ${scoreStr}`,
    ...(meta.is_reference_baseline
      ? [
          `Baseline: Verified Literature Reference Baseline${
            meta.primary_citation_label ? ` (${cleanCommentText(meta.primary_citation_label)})` : ""
          }`,
        ]
      : []),
    `SHA-256: ${cleanCommentText(meta.witness_hash)}`,
    `Source:  ${cleanCommentText(sourceUrl)}`,
    "License: CC0 1.0 Universal - zero attribution required.",
  ];

  const spec = FAMILY_SPECS[family];

  if (format === "verilog") {
    const { inputBits, outputs, gates } = parseGateCircuitWitness(meta.problem_id, witness);
    const outBits = Math.max(1, outputs.length);
    const totalWires = inputBits + gates.length;
    const modName = `openbounds_${ident.toLowerCase()}`;
    const vLines: string[] = [
      "/*\n * " + headerLines.join("\n * ") + "\n */\n",
      `module ${modName}(\n`,
      `  input  wire [${inputBits - 1}:0] in,\n`,
      `  output wire [${outBits - 1}:0] out\n`,
      `);\n`,
      `  wire [${totalWires - 1}:0] w;\n`,
      `  assign w[${inputBits - 1}:0] = in;\n`,
    ];
    if (gates.length > 0) {
      vLines.push(`\n  // Combinational gate netlist (${gates.length} gates)\n`);
      for (let i = 0; i < gates.length; i++) {
        const g = gates[i];
        vLines.push(`  assign w[${inputBits + i}] = ${verilogGateExpr(g)}; // ${g.op}\n`);
      }
    }
    if (outputs.length > 0) {
      vLines.push(`\n  // Output wire mapping\n`);
      for (let j = 0; j < outputs.length; j++) {
        vLines.push(`  assign out[${j}] = w[${outputs[j]}];\n`);
      }
    }
    vLines.push(`endmodule\n`);
    return { filename: `${fileBase}.v`, contentType: "text/plain; charset=utf-8", code: vLines.join("") };
  }

  if (format === "c") {
    const guard = `${cUpper}_H`;
    const parts: string[] = [
      "/*\n * " + headerLines.join("\n * ") + "\n */\n",
      `#ifndef ${guard}\n#define ${guard}\n\n#include <stddef.h>\n#include <stdint.h>\n\n`,
    ];

    if (spec?.kind === "1d") {
      const arr = toIntList(witness[spec.field]);
      parts.push(`#define ${cUpper}_LEN ${arr.length}\n\n`);
      parts.push(formatCInt1D(spec.cType, `${cLower}_${spec.field}`, arr));
    } else if (spec?.kind === "2d") {
      const rows = toIntMatrix(witness[spec.field]);
      const cols = rows[0]?.length ?? 0;
      parts.push(`#define ${cUpper}_ROWS ${rows.length}\n#define ${cUpper}_COLS ${cols}\n\n`);
      parts.push(formatCInt2D(spec.cType, `${cLower}_${spec.field}`, rows));
    } else if (spec?.kind === "pairs") {
      const pairs = toIntMatrix(witness[spec.field]).filter((p) => p.length >= 2).map((p) => [p[0], p[1]]);
      parts.push(`#define ${cUpper}_COUNT ${pairs.length}\n\n`);
      parts.push(formatCInt2D("int", `${cLower}_${spec.field}`, pairs, 2));
      if (spec.sortHelper && pairs.length > 0) {
        parts.push(
          `\nstatic inline void ${cLower}_sort_int(int *a) {\n` +
            `  for (int k = 0; k < ${cUpper}_COUNT; ++k) {\n` +
            `    int i = ${cLower}_${spec.field}[k][0], j = ${cLower}_${spec.field}[k][1];\n` +
            `    if (a[i] > a[j]) { int t = a[i]; a[i] = a[j]; a[j] = t; }\n` +
            `  }\n}\n`
        );
      }
    } else if (family === "xor-circuit") {
      const gates = toIntMatrix(witness.gates).filter((g) => g.length >= 2).map((g) => [g[0], g[1]]);
      const outputs = toIntList(witness.outputs);
      parts.push(`#define ${cUpper}_GATES ${gates.length}\n#define ${cUpper}_OUTPUTS ${outputs.length}\n\n`);
      parts.push(formatCInt2D("int", `${cLower}_gates`, gates, 2) + "\n");
      parts.push(formatCInt1D("int", `${cLower}_outputs`, outputs));
    } else if (family === "gate-circuit") {
      const { inputBits, outputs, gates } = parseGateCircuitWitness(meta.problem_id, witness);
      const gateRows = gates.map((g) => [GATE_OP_TO_CODE[g.op], g.a, g.b]);
      parts.push(
        `#define ${cUpper}_INPUTS ${inputBits}\n` +
          `#define ${cUpper}_OUTPUTS ${outputs.length}\n` +
          `#define ${cUpper}_GATES ${gates.length}\n\n` +
          `/* Gate opcodes: 0=XOR, 1=XNOR, 2=AND, 3=OR, 4=NAND, 5=NOR, 6=NOT */\n`
      );
      if (gateRows.length > 0) {
        parts.push(formatCInt2D("int", `${cLower}_gates`, gateRows, 3) + "\n");
      } else {
        parts.push(`static const int ${cLower}_gates[1][3] = {{0, 0, 0}};\n\n`);
      }
      parts.push(formatCInt1D("int", `${cLower}_outputs`, outputs));
      parts.push(
        `\nstatic inline uint32_t ${cLower}_eval(uint32_t in) {\n` +
          `  uint8_t w[${inputBits + gates.length}];\n` +
          `  for (int i = 0; i < ${inputBits}; ++i) w[i] = (uint8_t)((in >> i) & 1u);\n` +
          `  for (int i = 0; i < ${gates.length}; ++i) {\n` +
          `    int op = ${cLower}_gates[i][0], a = ${cLower}_gates[i][1], b = ${cLower}_gates[i][2];\n` +
          `    uint8_t va = w[a], vb = w[b], r = 0;\n` +
          `    if (op == 0) r = va ^ vb;\n` +
          `    else if (op == 1) r = (uint8_t)((va ^ vb) ^ 1u);\n` +
          `    else if (op == 2) r = va & vb;\n` +
          `    else if (op == 3) r = va | vb;\n` +
          `    else if (op == 4) r = (uint8_t)((va & vb) ^ 1u);\n` +
          `    else if (op == 5) r = (uint8_t)((va | vb) ^ 1u);\n` +
          `    else r = (uint8_t)(va ^ 1u);\n` +
          `    w[${inputBits} + i] = r;\n` +
          `  }\n` +
          `  uint32_t out = 0;\n` +
          `  for (int j = 0; j < ${outputs.length}; ++j) out |= ((uint32_t)w[${cLower}_outputs[j]]) << j;\n` +
          `  return out;\n` +
          `}\n`
      );
    } else if (family === "ramsey") {
      const n = typeof witness.n === "number" && Number.isFinite(witness.n) ? Math.trunc(witness.n) : 0;
      const edges = toIntMatrix(witness.edges);
      parts.push(`#define ${cUpper}_N ${n || edges.length}\n\n`);
      parts.push(formatCInt2D("uint8_t", `${cLower}_edges`, edges));
    } else if (family === "matmul-tensor") {
      const factors = Array.isArray(witness.factors) ? witness.factors : [];
      const uRows = factors.map((f) => toIntList(Array.isArray(f) ? f[0] : []));
      const vRows = factors.map((f) => toIntList(Array.isArray(f) ? f[1] : []));
      const wRows = factors.map((f) => toIntList(Array.isArray(f) ? f[2] : []));
      parts.push(`#define ${cUpper}_RANK ${factors.length}\n\n`);
      parts.push(formatCInt2D("int", `${cLower}_u`, uRows) + "\n");
      parts.push(formatCInt2D("int", `${cLower}_v`, vRows) + "\n");
      parts.push(formatCInt2D("int", `${cLower}_w`, wRows));
    } else {
      const safeJson = JSON.stringify(witness).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      parts.push(`static const char * const ${cLower}_witness_json = "${safeJson}";\n`);
    }

    parts.push(`\n#endif /* ${guard} */\n`);
    return { filename: `${fileBase}.h`, contentType: "text/plain; charset=utf-8", code: parts.join("") };
  }

  // Python (.py)
  const pyParts: string[] = [
    `"""\n${headerLines.join("\n")}\n"""\n\n`,
    `PROBLEM_ID = ${JSON.stringify(meta.problem_id)}\n`,
    `WITNESS_HASH = ${JSON.stringify(meta.witness_hash)}\n`,
    `SCORE = ${Number.isFinite(meta.score) ? meta.score : 0}\n\n`,
  ];

  if (spec?.kind === "1d") {
    pyParts.push(formatPyInt1D(spec.pyName, toIntList(witness[spec.field])));
  } else if (spec?.kind === "2d") {
    pyParts.push(formatPyInt2D(spec.pyName, toIntMatrix(witness[spec.field]), false));
  } else if (spec?.kind === "pairs") {
    const pairs = toIntMatrix(witness[spec.field]).filter((p) => p.length >= 2).map((p) => [p[0], p[1]]);
    pyParts.push(formatPyInt2D(spec.pyName, pairs, true));
    if (spec.sortHelper) {
      pyParts.push(
        `\ndef sort_in_place(arr: list) -> None:\n` +
          `    for i, j in ${spec.pyName}:\n` +
          `        if arr[i] > arr[j]:\n` +
          `            arr[i], arr[j] = arr[j], arr[i]\n`
      );
    }
  } else if (family === "xor-circuit") {
    const gates = toIntMatrix(witness.gates).filter((g) => g.length >= 2).map((g) => [g[0], g[1]]);
    pyParts.push(formatPyInt2D("GATES", gates, true) + "\n");
    pyParts.push(formatPyInt1D("OUTPUTS", toIntList(witness.outputs)));
  } else if (family === "gate-circuit") {
    const { inputBits, outputs, gates } = parseGateCircuitWitness(meta.problem_id, witness);
    const gateLines = gates.map((g) =>
      g.op === "NOT" ? `    ("NOT", ${g.a})` : `    (${JSON.stringify(g.op)}, ${g.a}, ${g.b})`
    );
    pyParts.push(
      `INPUTS = ${inputBits}\n` +
        `OUTPUTS_COUNT = ${outputs.length}\n` +
        `GATES = [\n${gateLines.join(",\n")}${gateLines.length ? "," : ""}\n]\n\n`
    );
    pyParts.push(formatPyInt1D("OUTPUTS", outputs));
    pyParts.push(
      `\ndef eval_circuit(x: int) -> int:\n` +
        `    w = [(x >> i) & 1 for i in range(INPUTS)]\n` +
        `    for g in GATES:\n` +
        `        op = g[0]\n` +
        `        if op == "NOT":\n` +
        `            w.append(w[g[1]] ^ 1)\n` +
        `        elif op == "XOR":\n` +
        `            w.append(w[g[1]] ^ w[g[2]])\n` +
        `        elif op == "XNOR":\n` +
        `            w.append(w[g[1]] ^ w[g[2]] ^ 1)\n` +
        `        elif op == "AND":\n` +
        `            w.append(w[g[1]] & w[g[2]])\n` +
        `        elif op == "OR":\n` +
        `            w.append(w[g[1]] | w[g[2]])\n` +
        `        elif op == "NAND":\n` +
        `            w.append((w[g[1]] & w[g[2]]) ^ 1)\n` +
        `        elif op == "NOR":\n` +
        `            w.append((w[g[1]] | w[g[2]]) ^ 1)\n` +
        `    out = 0\n` +
        `    for j, idx in enumerate(OUTPUTS):\n` +
        `        out |= w[idx] << j\n` +
        `    return out\n`
    );
  } else if (family === "ramsey") {
    const n = typeof witness.n === "number" && Number.isFinite(witness.n) ? Math.trunc(witness.n) : 0;
    const edges = toIntMatrix(witness.edges);
    pyParts.push(`N = ${n || edges.length}\n\n`);
    pyParts.push(formatPyInt2D("EDGES", edges, false));
  } else if (family === "matmul-tensor") {
    const factors = Array.isArray(witness.factors) ? witness.factors : [];
    const lines = factors.map((f) => {
      const u = toIntList(Array.isArray(f) ? f[0] : []);
      const v = toIntList(Array.isArray(f) ? f[1] : []);
      const w = toIntList(Array.isArray(f) ? f[2] : []);
      return `    ([${u.join(", ")}], [${v.join(", ")}], [${w.join(", ")}])`;
    });
    pyParts.push(`RANK = ${factors.length}\nFACTORS = [\n${lines.join(",\n")}${lines.length ? "," : ""}\n]\n`);
  } else {
    pyParts.push(`import json\n\nWITNESS = json.loads(${JSON.stringify(JSON.stringify(witness))})\n`);
  }

  return { filename: `${fileBase}.py`, contentType: "text/plain; charset=utf-8", code: pyParts.join("") };
}
