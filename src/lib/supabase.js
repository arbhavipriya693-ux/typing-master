import { createClient } from '@supabase/supabase-js';

// Environment variables configured in Vite (.env / .env.example)
const envUrl = import.meta.env.VITE_SUPABASE_URL || '';
const envKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const isPlaceholderOrInvalid = (url) => {
  if (!url || typeof url !== 'string') return true;
  if (!url.startsWith('http://') && !url.startsWith('https://')) return true;
  if (url.includes('PASTE_MY_SUPABASE')) return true;
  return false;
};

// Check if credentials have been provided in environment variables
export const isSupabaseConfigured = !isPlaceholderOrInvalid(envUrl) && !!envKey && !envKey.includes('PASTE_MY_SUPABASE');

const supabaseUrl = !isPlaceholderOrInvalid(envUrl) ? envUrl : 'https://placeholder.supabase.co';
const supabasePublishableKey = envKey && !envKey.includes('PASTE_MY_SUPABASE') ? envKey : 'placeholder-publishable-key';

/**
 * Standard Supabase Client initialized from Vite environment variables:
 * - VITE_SUPABASE_URL
 * - VITE_SUPABASE_PUBLISHABLE_KEY
 *
 * LocalStorage is disabled per strict instructions: "Do NOT use LocalStorage".
 */
export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: false, // Per prompt: "Do NOT use LocalStorage"
    autoRefreshToken: true,
  },
});

export function getSupabaseClient() {
  if (isSupabaseConfigured) return supabase;
  return null;
}

export function isSupabaseConnected() {
  return isSupabaseConfigured;
}

export function getSupabaseCredentials() {
  return {
    url: envUrl,
    key: envKey,
  };
}

export default supabase;
