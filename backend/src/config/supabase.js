const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

const isPlaceholder = (val) =>
  !val ||
  val.includes('your-project-ref') ||
  val.includes('your-service-role-key');

const isSupabaseConfigured =
  Boolean(supabaseUrl && supabaseKey) &&
  !isPlaceholder(supabaseUrl) &&
  !isPlaceholder(supabaseKey);

const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

module.exports = {
  supabase,
  isSupabaseConfigured,
};
