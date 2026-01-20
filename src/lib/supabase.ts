import { createClient } from "@supabase/supabase-js";

// Récupère les clés depuis le fichier .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Sécurité : vérifie que les clés existent
if (!supabaseUrl || !supabaseKey) {
  throw new Error("Variables Supabase manquantes dans le fichier .env");
}

// Crée et exporte la connexion
export const supabase = createClient(supabaseUrl, supabaseKey);
