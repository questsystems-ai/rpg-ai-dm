import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.\n" +
    "Copy .env.example to .env.local and fill in your Supabase credentials."
  );
}

export const supabaseAdmin = createClient(url, key, {
  auth: { persistSession: false },
});
