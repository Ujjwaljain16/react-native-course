import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// null instead of throwing, so screens can show a readable "not configured"
// message rather than crashing on launch.
// Native uses AsyncStorage for classroom session persistence (separate from
// the in-memory cart). Web keeps Supabase's default browser storage.
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          ...(Platform.OS === 'web' ? {} : { storage: AsyncStorage }),
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const NOT_CONFIGURED_MESSAGE =
  'Supabase is not configured. Copy .env.example to .env, fill in your project URL and publishable key, then restart Expo with "npx expo start -c".';
