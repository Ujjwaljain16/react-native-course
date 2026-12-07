import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// null instead of throwing, so screens can show a readable "not configured"
// message rather than crashing on launch.
export const supabase = url && key ? createClient(url, key) : null;

export const NOT_CONFIGURED_MESSAGE =
  'Supabase is not configured. Copy .env.example to .env, fill in your project URL and publishable key, then restart Expo with "npx expo start -c".';
