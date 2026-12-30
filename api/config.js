// Gives the web page the two PUBLIC Supabase values it needs. These are safe to expose;
// the secret keys (service role, AI keys) never leave the server.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).json({
    supabaseUrl: process.env.SUPABASE_URL || "",
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || "",
    dailyLimit: parseInt(process.env.DAILY_LIMIT || "10", 10)
  });
}
