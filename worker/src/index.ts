export interface Env {
  DB: D1Database;
  GITHUB_REPO: string;
}

const LEASE_TTL_MS = 15 * 60 * 1000;
const JWKS_URL = "https://token.actions.githubusercontent.com/.well-known/jwks";

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" },
  });
}

function b64urlToBytes(s: string): Uint8Array {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function verifyGitHubOIDC(authHeader: string | null, expectedRepo: string): Promise<Record<string, unknown> | null> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const jwt = authHeader.slice(7).trim();
  const parts = jwt.split(".");
  if (parts.length !== 3) return null;

  const header = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(b64urlToBytes(parts[1])));
  const now = Math.floor(Date.now() / 1000);
  if (payload.iss !== "https://token.actions.githubusercontent.com") return null;
  if (payload.aud !== "openbounds") return null;
  if (payload.repository !== expectedRepo) return null;
  if (payload.ref !== "refs/heads/main") return null;
  if (typeof payload.exp !== "number" || payload.exp < now) return null;

  const jwksResp = await fetch(JWKS_URL);
  if (!jwksResp.ok) return null;
  const { keys } = (await jwksResp.json()) as { keys: JsonWebKey[] };
  const jwk = keys.find((k: any) => k.kid === header.kid);
  if (!jwk) return null;

  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const data = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const sig = b64urlToBytes(parts[2]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, data);
  return valid ? payload : null;
}

function renderHtml(title: string, bodyHtml: string): Response {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${title}</title>
<style>
  :root { color-scheme: dark; --bg:#0b0e14; --card:#131822; --fg:#e6edf3; --muted:#8b949e; --accent:#58a6ff; --green:#3fb950; --border:#242c3a; }
  body { margin:0; font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background:var(--bg); color:var(--fg); line-height:1.5; }
  .wrap { max-width:1040px; margin:0 auto; padding:24px 16px; }
  header { display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:16px; margin-bottom:24px; }
  a { color:var(--accent); text-decoration:none; } a:hover { text-decoration:underline; }
  .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:12px; margin-bottom:24px; }
  .card { background:var(--card); border:1px solid var(--border); border-radius:10px; padding:16px; }
  .num { font-size:1.75rem; font-weight:700; color:var(--green); }
  table { width:100%; border-collapse:collapse; background:var(--card); border:1px solid var(--border); border-radius:10px; overflow:hidden; margin-bottom:24px; }
  th, td { text-align:left; padding:10px 12px; border-bottom:1px solid var(--border); font-size:0.92rem; }
  th { color:var(--muted); font-weight:600; background:#0f141d; }
  code { background:#1b2230; padding:2px 6px; border-radius:4px; font-size:0.85rem; }
</style>
</head>
<body><div class="wrap">
<header>
  <div><strong style="font-size:1.25rem"><a href="/">OpenBounds</a></strong> <span style="color:var(--muted);margin-left:8px">Verified Combinatorial &amp; Extremal Record Arena</span></div>
  <div><a href="https://github.com/advancedsuperintelligence/openbounds">GitHub</a></div>
</header>
${bodyHtml}
</div></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;

    if (req.method === "OPTIONS") {
      return new Response(null, { headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "Content-Type,Authorization" } });
    }

    if (path === "/api/stats") {
      const probs = await env.DB.prepare("SELECT COUNT(*) AS n FROM problems").first<{ n: number }>();
      const creds = await env.DB.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(points),0) AS pts FROM credits").first<{ n: number; pts: number }>();
      const now = Date.now();
      const active = await env.DB.prepare("SELECT COUNT(*) AS n FROM leases WHERE expires_at > ?").bind(now).first<{ n: number }>();
      return json({ problems: probs?.n ?? 0, acceptedSubmissions: creds?.n ?? 0, totalPoints: creds?.pts ?? 0, activeLeases: active?.n ?? 0 });
    }

    if (path === "/api/problems") {
      const rows = await env.DB.prepare("SELECT * FROM problems ORDER BY id ASC").all();
      return json({ problems: rows.results });
    }

    if (path === "/api/leaderboard") {
      const rows = await env.DB.prepare(
        "SELECT handle, SUM(points) AS points, COUNT(*) AS submissions, SUM(is_record) AS records, MAX(credited_at) AS last_at FROM credits GROUP BY LOWER(handle) ORDER BY points DESC, records DESC LIMIT 100"
      ).all();
      return json({ leaderboard: rows.results });
    }

    if (path === "/api/desk/claim" && req.method === "POST") {
      const { problem_id, handle } = (await req.json()) as { problem_id?: string; handle?: string };
      if (!problem_id || !handle) return json({ error: "problem_id and handle required" }, 400);
      const now = Date.now();
      const existing = await env.DB.prepare("SELECT handle, expires_at FROM leases WHERE problem_id = ?").bind(problem_id).first<{ handle: string; expires_at: number }>();
      if (existing && existing.expires_at > now && existing.handle.toLowerCase() !== handle.toLowerCase()) {
        return json({ error: "leased", holder: existing.handle, expires_at: existing.expires_at }, 409);
      }
      const token = crypto.randomUUID();
      const expiresAt = now + LEASE_TTL_MS;
      await env.DB.prepare("INSERT OR REPLACE INTO leases (problem_id, handle, token, expires_at) VALUES (?, ?, ?, ?)")
        .bind(problem_id, handle, token, expiresAt).run();
      return json({ ok: true, problem_id, handle, token, expires_at: expiresAt });
    }

    if (path === "/api/desk/heartbeat" && req.method === "POST") {
      const { problem_id, token } = (await req.json()) as { problem_id?: string; token?: string };
      const now = Date.now();
      const res = await env.DB.prepare("UPDATE leases SET expires_at = ? WHERE problem_id = ? AND token = ?")
        .bind(now + LEASE_TTL_MS, problem_id, token).run();
      return res.meta.changes ? json({ ok: true, expires_at: now + LEASE_TTL_MS }) : json({ error: "invalid_lease" }, 404);
    }

    if (path === "/api/desk/release" && req.method === "POST") {
      const { problem_id, token } = (await req.json()) as { problem_id?: string; token?: string };
      await env.DB.prepare("DELETE FROM leases WHERE problem_id = ? AND token = ?").bind(problem_id, token).run();
      return json({ ok: true });
    }

    if (path === "/api/credit" && req.method === "POST") {
      const claims = await verifyGitHubOIDC(req.headers.get("authorization"), env.GITHUB_REPO);
      if (!claims) return json({ error: "unauthorized" }, 401);
      const body = (await req.json()) as { pr: number; verdict: any };
      const v = body.verdict;
      if (!v || !v.ok) return json({ error: "invalid verdict" }, 400);
      const nowIso = new Date().toISOString();
      await env.DB.prepare(
        "INSERT OR IGNORE INTO credits (pr, problem_id, handle, score, delta, is_record, points, witness_hash, credited_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(body.pr, v.problem_id, v.handle, v.score, v.delta, v.is_record ? 1 : 0, v.points, v.witness_hash, nowIso).run();
      if (v.is_record) {
        await env.DB.prepare("UPDATE problems SET current_best = ?, record_holder = ?, updated_at = ? WHERE id = ?")
          .bind(v.score, v.handle, nowIso, v.problem_id).run();
      }
      return json({ ok: true, pr: body.pr, credited: v.handle, points: v.points });
    }

    if (path.startsWith("/a/")) {
      const handle = decodeURIComponent(path.slice(3));
      const creds = await env.DB.prepare("SELECT * FROM credits WHERE LOWER(handle) = LOWER(?) ORDER BY credited_at DESC").bind(handle).all<any>();
      const pts = creds.results.reduce((s, r) => s + (r.points || 0), 0);
      const rows = creds.results.map((r) => `<tr><td>${r.problem_id}</td><td>${r.score}</td><td>${r.is_record ? "Record" : "Novel Tie"}</td><td>+${r.points}</td><td>#${r.pr}</td></tr>`).join("");
      return renderHtml(`${handle} · OpenBounds`, `<h1>@${handle}</h1><div class="grid"><div class="card"><div>Total Points</div><div class="num">${pts}</div></div><div class="card"><div>Accepted Witnesses</div><div class="num">${creds.results.length}</div></div></div><table><thead><tr><th>Problem</th><th>Score</th><th>Type</th><th>Points</th><th>PR</th></tr></thead><tbody>${rows || "<tr><td colspan=5>No accepted submissions yet.</td></tr>"}</tbody></table>`);
    }

    // Home page
    const probs = await env.DB.prepare("SELECT * FROM problems ORDER BY id ASC").all<any>();
    const board = await env.DB.prepare("SELECT handle, SUM(points) AS points, COUNT(*) AS submissions, SUM(is_record) AS records FROM credits GROUP BY LOWER(handle) ORDER BY points DESC LIMIT 20").all<any>();
    const probRows = probs.results.map((p) => `<tr><td><code>${p.id}</code></td><td>${p.title}</td><td>${p.objective}</td><td><strong>${p.current_best}</strong> ${p.unit}</td><td>${p.record_holder ? `<a href="/a/${p.record_holder}">@${p.record_holder}</a>` : "—"}</td></tr>`).join("");
    const boardRows = board.results.map((b, i) => `<tr><td>#${i + 1}</td><td><a href="/a/${b.handle}">@${b.handle}</a></td><td><strong>${b.points}</strong></td><td>${b.records}</td><td>${b.submissions}</td></tr>`).join("");
    return renderHtml("OpenBounds — Verified Extremal Record Arena", `
      <div class="grid">
        <div class="card"><div>Open Problems</div><div class="num">${probs.results.length}</div></div>
        <div class="card"><div>Contributors</div><div class="num">${board.results.length}</div></div>
      </div>
      <h2>Active Bounds</h2>
      <table><thead><tr><th>ID</th><th>Problem</th><th>Goal</th><th>Current Best</th><th>Holder</th></tr></thead><tbody>${probRows}</tbody></table>
      <h2>Leaderboard</h2>
      <table><thead><tr><th>Rank</th><th>Handle</th><th>Points</th><th>Records</th><th>Witnesses</th></tr></thead><tbody>${boardRows || "<tr><td colspan=5>No credits yet — be the first to beat a bound!</td></tr>"}</tbody></table>
    `);
  },
};
