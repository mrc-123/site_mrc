import { createClient } from "npm:@supabase/supabase-js@2.116.0";

const headers = { "Cache-Control": "no-store" };
const json = (data: unknown, status = 200) => Response.json(data, { status, headers });

async function validToken(request: Request) {
  const expected = Deno.env.get("WEBSITE_CONTRACTS_READER_TOKEN_HASH");
  const provided = request.headers.get("Authorization");
  if (!expected || !/^[a-f0-9]{64}$/.test(expected) || !provided || !/^Bearer [\w-]{43,128}$/.test(provided)) return false;
  const a = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(provided.slice(7))));
  const b = Uint8Array.from(expected.match(/../g)!, (pair) => parseInt(pair, 16));
  return a.reduce((difference, item, index) => difference | (item ^ b[index]), 0) === 0;
}

Deno.serve(async (request) => {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  if (!await validToken(request)) return json({ error: "unauthorized" }, 401);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const project = new URL(request.url).searchParams.get("project");
  if (project !== null && !/^(?:\d{1,19}|[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})$/i.test(project)) {
    return json({ error: "invalid_project" }, 400);
  }

  const result: unknown[] = [];
  const size = 100;
  for (let offset = 0; offset < 5000; offset += size) {
    if (project === null) {
      const { data, error } = await db.from("projects").select("id,project_number,name")
        .order("id").range(offset, offset + size - 1);
      if (error) return json({ error: "read_failed" }, 502);
      result.push(...data.map((row) => ({ id: String(row.id), number: String(row.project_number ?? ""), name: row.name ?? "" })));
      if (data.length < size) return json(result);
    } else {
      const { data, error } = await db.from("units").select("id,unit_number,status,resale_agreed_amount")
        .eq("project_id", project).order("id").range(offset, offset + size - 1);
      if (error) return json({ error: "read_failed" }, 502);
      result.push(...data.map((row) => ({
        id: String(row.id), number: String(row.unit_number ?? ""), status: String(row.status ?? ""),
        price: row.status === "for_resale" && Number(row.resale_agreed_amount) > 0 ? Number(row.resale_agreed_amount) : null,
      })));
      if (data.length < size) return json(result);
    }
  }

  return json({ error: "result_limit" }, 502);
});
