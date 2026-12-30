// Tiny Supabase helpers using plain fetch (no extra packages to install).

export async function getUser(token, { env = process.env, fetchImpl = fetch } = {}) {
  if (!token) return null;
  const r = await fetchImpl(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` }
  });
  if (!r.ok) return null;
  const u = await r.json();
  return u && u.id ? u : null;
}

// Calls a database function with the server-only key. Users can never call these themselves.
export async function rpc(fn, args, { env = process.env, fetchImpl = fetch } = {}) {
  const r = await fetchImpl(`${env.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`
    },
    body: JSON.stringify(args)
  });
  if (!r.ok) throw new Error(`Database call ${fn} failed: HTTP ${r.status}`);
  return r.json();
}
