import { createClient } from '@supabase/supabase-js';

// Les clés sont fournies par Vite via le fichier .env.local (et les variables
// d'environnement Vercel). La clé "anon" est publique : la sécurité est assurée
// par les politiques RLS définies dans supabase/schema.sql.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey && url.startsWith('http'));

export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null;
