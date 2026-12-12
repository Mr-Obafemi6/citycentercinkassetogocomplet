import { createClient } from '@supabase/supabase-js';

// Deux sources possibles :
// 1. window.__APP_ENV__ : réécrit au démarrage du conteneur Docker (public/env.js),
//    ce qui permet de changer les clés sans reconstruire l'image.
// 2. import.meta.env : variables Vite (.env, .env.local) et environnement Vercel.
const runtimeEnv = (typeof window !== 'undefined' && window.__APP_ENV__) || {};
const url = runtimeEnv.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL;
const anonKey = runtimeEnv.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

// La clé "anon" est publique : la sécurité est assurée par les politiques RLS
// définies dans supabase/schema.sql.
export const isSupabaseConfigured = Boolean(url && anonKey && String(url).startsWith('http'));

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null;
