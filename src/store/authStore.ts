import { create } from "zustand";
import { supabase } from "../lib/supabase";

export interface Profile {
  id: string;
  email: string;
  username: string;
  level: number;
  current_xp: number;
  avatar_url?: string; // <--- NOUVEAU
  created_at: string;
}

interface AuthState {
  user: Profile | null;
  loading: boolean;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (
    email: string,
    password: string,
    username: string
  ) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  updateXp: (amount: number) => Promise<void>;
  // Nouvelle fonction pour l'image :
  uploadAvatar: (file: File) => Promise<{ error: any }>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,

  initialize: async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        set({ user: profile as Profile, loading: false });
      } else {
        set({ user: null, loading: false });
      }
    } catch (error) {
      set({ user: null, loading: false });
    }

    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        set({ user: profile as Profile, loading: false });
      } else {
        set({ user: null, loading: false });
      }
    });
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  },

  signUp: async (email, password, username) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    return { error };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },

  updateXp: async (amount: number) => {
    const currentUser = get().user;
    if (!currentUser) return;

    let newXp = currentUser.current_xp + amount;
    let newLevel = currentUser.level;
    const xpToLevelUp = 100;

    if (newXp >= xpToLevelUp) {
      newLevel += 1;
      newXp = newXp - xpToLevelUp;
      alert(`🎉 NIVEAU SUPÉRIEUR ! Tu es maintenant niveau ${newLevel} !`);
    } else if (newXp < 0) {
      newXp = 0;
    }

    set({ user: { ...currentUser, current_xp: newXp, level: newLevel } });

    await supabase
      .from("profiles")
      .update({ current_xp: newXp, level: newLevel })
      .eq("id", currentUser.id);
  },

  // --- NOUVELLE FONCTION UPLOAD ---
  uploadAvatar: async (file: File) => {
    const currentUser = get().user;
    if (!currentUser) return { error: "No user" };

    // 1. On crée un nom de fichier unique (ex: user123/avatar-123456789.png)
    const fileExt = file.name.split(".").pop();
    const filePath = `${currentUser.id}/avatar-${Date.now()}.${fileExt}`;

    // 2. On envoie le fichier dans le bucket "avatars"
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { upsert: true });

    if (uploadError) return { error: uploadError };

    // 3. On récupère l'URL publique pour l'afficher
    const {
      data: { publicUrl },
    } = supabase.storage.from("avatars").getPublicUrl(filePath);

    // 4. On met à jour le profil dans la BDD et le store
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ avatar_url: publicUrl })
      .eq("id", currentUser.id);

    if (!updateError) {
      set({ user: { ...currentUser, avatar_url: publicUrl } });
    }

    return { error: updateError };
  },
}));
