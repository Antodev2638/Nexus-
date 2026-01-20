import React, { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { Gamepad2, Loader2, ArrowRight } from "lucide-react";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true); // true = Connexion, false = Inscription

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const { signIn, signUp } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    try {
      if (isLogin) {
        // Mode Connexion
        const { error } = await signIn(email, password);
        if (error) throw error;
      } else {
        // Mode Inscription
        if (!username) throw new Error("Le pseudo est obligatoire");
        const { error } = await signUp(email, password, username);
        if (error) throw error;
        alert(
          "Compte créé ! Vérifie tes emails pour confirmer ton inscription."
        );
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Une erreur est survenue");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-zinc-950 px-4 relative overflow-hidden">
      {/* Effets de fond (Glow) */}
      <div className="absolute top-[-20%] left-[-10%] h-[500px] w-[500px] rounded-full bg-emerald-600/20 blur-[100px]" />
      <div className="absolute bottom-[-20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-purple-600/10 blur-[100px]" />

      <div className="z-10 w-full max-w-md space-y-8 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-2xl backdrop-blur-xl">
        {/* En-tête */}
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-lg shadow-emerald-500/20">
            <Gamepad2 size={32} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            {isLogin ? "Bon retour, Héros" : "Commence ton Aventure"}
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            {isLogin
              ? "Connecte-toi pour charger ta sauvegarde."
              : "Crée ton profil pour commencer à gagner de l'XP."}
          </p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          {/* Champ Pseudo (uniquement si inscription) */}
          {!isLogin && (
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-400">
                Pseudo
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3 text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                placeholder="Ex: PlayerOne"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-400">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3 text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="hero@rpg.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-400">
              Mot de passe
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-3 text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              placeholder="••••••••"
            />
          </div>

          {errorMsg && (
            <div className="rounded bg-red-500/10 p-3 text-sm text-red-400 border border-red-500/20">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="group mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white transition-all hover:bg-emerald-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" />
            ) : isLogin ? (
              "Se connecter"
            ) : (
              "S'inscrire"
            )}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Toggle Connexion / Inscription */}
        <div className="mt-6 text-center text-sm">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-zinc-400 hover:text-emerald-400 transition-colors"
          >
            {isLogin
              ? "Pas encore de compte ? Créer un profil"
              : "Déjà un compte ? Se connecter"}
          </button>
        </div>
      </div>
    </div>
  );
}
