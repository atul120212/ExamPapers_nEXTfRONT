import { createClient } from '@supabase/supabase-js';

let _client = null;

export function getSupabase(url, key) {
  if (!_client && url && key) {
    _client = createClient(url, key);
  }
  return _client;
}

// Call this once after /api/config loads
export function initSupabase(url, key) {
  _client = createClient(url, key);
  return _client;
}
