import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { supabase } from "../lib/supabase";
import { Link } from "react-router-dom";
import {
  Target,
  Dumbbell,
  ShoppingBag,
  ArrowRight,
  Zap,
  Crown,
  TrendingUp,
  Swords,
  Flame,
} from "lucide-react";

// Petit utilitaire pour donner un titre classe selon le niveau
const getRankTitle = (level: number) => {
  if (level >= 50) return "Dieu Vivant";
  if (level >= 40) return "Légende";
  if (level >= 30) return "Seigneur de Guerre";
  if (level >= 20) return "Maître de Guilde";
  if (level >= 10) return "Chevalier d'Émeraude";
  if (level >= 5) return "Aventurier Confirmé";
  return "Novice";
};

export default function Dashboard() {
  const { user } = useAuthStore();

  const [stats, setStats] = useState({
    completedGoals: 0,
    totalWorkouts: 0,
    ownedItems: 0,
  });

  const [activeQuests, setActiveQuests] = useState<any[]>([]);
  const [, setLoading] = useState(true);
  useEffect(() => {
    if (user) loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    // Récupération des compteurs
    const goalsReq = await supabase
      .from("goals")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_completed", true);
    const workoutsReq = await supabase
      .from("workouts")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);
    const assetsReq = await supabase
      .from("assets")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "owned");

    // Récupération des quêtes actives (Max 4)
    const questsReq = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_completed", false)
      .limit(4)
      .order("created_at", { ascending: false });

    setStats({
      completedGoals: goalsReq.count || 0,
      totalWorkouts: workoutsReq.count || 0,
      ownedItems: assetsReq.count || 0,
    });

    if (questsReq.data) setActiveQuests(questsReq.data);
    setLoading(false);
  };

  if (!user) return null;

  const xpPercentage = Math.min((user.current_xp / 100) * 100, 100);
  const rankTitle = getRankTitle(user.level);
  const nextLevelXp = 100 - user.current_xp;

  // Calcul d'un message de bienvenue selon l'heure
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-24">
      {/* --- SECTION HÉROS : HUD PRINCIPAL --- */}
      <div className="relative overflow-hidden rounded-[2.5rem] border border-emerald-500/20 bg-zinc-900/40 backdrop-blur-xl shadow-2xl shadow-emerald-900/20 group">
        {/* Background Gradients animés */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-500/20 transition-all duration-1000"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center gap-10">
          {/* AVATAR AVEC CERCLE DE PUISSANCE */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500 to-cyan-400 rounded-full blur-md opacity-40 animate-pulse"></div>
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full p-[4px] bg-gradient-to-tr from-emerald-500 via-zinc-800 to-emerald-900 relative z-10">
              <div className="w-full h-full rounded-full overflow-hidden border-4 border-zinc-950 bg-zinc-900 flex items-center justify-center">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-5xl font-bold text-emerald-500">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-zinc-950 border border-emerald-500/50 px-4 py-1 rounded-full text-emerald-400 text-xs font-bold tracking-widest uppercase shadow-lg z-20 whitespace-nowrap">
              Niveau {user.level}
            </div>
          </div>

          {/* INFO JOUEUR */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <h3 className="text-zinc-400 font-medium tracking-wide flex items-center justify-center md:justify-start gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {greeting}, Héro.
            </h3>

            <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight uppercase leading-none">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-500">
                {user.username}
              </span>
            </h1>

            <p className="text-xl text-emerald-400 font-light flex items-center justify-center md:justify-start gap-2">
              <Crown size={20} className="fill-emerald-400/20" />
              Rang Actuel :{" "}
              <span className="font-bold text-white">{rankTitle}</span>
            </p>

            {/* BARRE D'XP AVANCÉE */}
            <div className="pt-6 max-w-xl">
              <div className="flex justify-between text-xs font-bold text-zinc-500 mb-2 uppercase tracking-wider">
                <span>Progression</span>
                <span>{user.current_xp} / 100 XP</span>
              </div>
              <div className="h-4 w-full bg-zinc-950 rounded-full border border-zinc-800 overflow-hidden relative">
                {/* Effet de fond rayé */}
                <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_25%,rgba(255,255,255,0.1)_50%,transparent_50%,transparent_75%,rgba(255,255,255,0.1)_75%,rgba(255,255,255,0.1)_100%)] bg-[length:20px_20px]"></div>

                {/* Barre de progression */}
                <div
                  style={{ width: `${xpPercentage}%` }}
                  className="h-full bg-gradient-to-r from-emerald-800 via-emerald-500 to-emerald-400 relative"
                >
                  <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
                </div>
              </div>
              <p className="text-xs text-zinc-600 mt-2 text-right italic">
                Encore{" "}
                <span className="text-emerald-500">{nextLevelXp} XP</span> pour
                le prochain niveau
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- GRID PRINCIPALE --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* COLONNE GAUCHE : STATS & GRAPHIQUE */}
        <div className="space-y-6">
          {/* Carte "Stats Rapides" */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-900/60 border border-zinc-800 p-5 rounded-2xl hover:border-emerald-500/30 transition-colors group">
              <div className="flex items-start justify-between mb-2">
                <Target className="text-blue-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs text-zinc-500 uppercase font-bold">
                  Quêtes
                </span>
              </div>
              <p className="text-3xl font-bold text-white">
                {stats.completedGoals}
              </p>
            </div>
            <div className="bg-zinc-900/60 border border-zinc-800 p-5 rounded-2xl hover:border-emerald-500/30 transition-colors group">
              <div className="flex items-start justify-between mb-2">
                <Dumbbell className="text-orange-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs text-zinc-500 uppercase font-bold">
                  Sport
                </span>
              </div>
              <p className="text-3xl font-bold text-white">
                {stats.totalWorkouts}
              </p>
            </div>
          </div>

          {/* Carte "Activité Hebdomadaire" (Visuel) */}
          <div className="bg-zinc-900/60 border border-zinc-800 p-6 rounded-3xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white flex items-center gap-2">
                <TrendingUp size={18} className="text-emerald-500" /> Activité
              </h3>
              <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">
                7 derniers jours
              </span>
            </div>

            {/* Faux graphique CSS avec barres */}
            <div className="flex items-end justify-between h-32 gap-2">
              {[40, 70, 30, 85, 50, 20, 90].map((h, i) => (
                <div
                  key={i}
                  className="w-full bg-zinc-800/50 rounded-t-lg relative group overflow-hidden"
                >
                  <div
                    style={{ height: `${h}%` }}
                    className={`absolute bottom-0 w-full rounded-t-lg transition-all duration-1000 ${
                      i === 6
                        ? "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                        : "bg-zinc-700 group-hover:bg-zinc-600"
                    }`}
                  ></div>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs text-zinc-500 font-mono">
              <span>L</span>
              <span>M</span>
              <span>M</span>
              <span>J</span>
              <span>V</span>
              <span>S</span>
              <span>D</span>
            </div>
          </div>
        </div>

        {/* COLONNE DROITE : QUÊTES & ACTIONS (Prend 2 colonnes sur grand écran) */}
        <div className="lg:col-span-2 space-y-6">
          {/* En-tête Quêtes */}
          <div className="flex items-center justify-between bg-zinc-900/40 p-2 rounded-xl border border-zinc-800/50">
            <div className="flex items-center gap-2 px-2">
              <Flame size={20} className="text-orange-500 fill-orange-500/20" />
              <h2 className="font-bold text-white">Quêtes en cours</h2>
            </div>
            <Link
              to="/goals"
              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-sm rounded-lg transition-colors flex items-center gap-2"
            >
              Voir tout <ArrowRight size={14} />
            </Link>
          </div>

          {/* Liste des Quêtes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeQuests.length === 0 ? (
              <div className="col-span-2 py-12 text-center border-2 border-dashed border-zinc-800 rounded-3xl bg-zinc-900/20">
                <p className="text-zinc-500 mb-4">Aucune mission active.</p>
                <Link to="/goals" className="text-emerald-500 hover:underline">
                  Lancer une quête
                </Link>
              </div>
            ) : (
              activeQuests.map((quest) => (
                <div
                  key={quest.id}
                  className="relative group bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 p-5 rounded-2xl transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Zap size={40} />
                  </div>
                  <div className="flex flex-col h-full justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                        <span className="text-xs font-bold text-orange-400 uppercase tracking-wider">
                          Mission
                        </span>
                      </div>
                      <h3 className="font-bold text-white text-lg leading-tight group-hover:text-emerald-400 transition-colors">
                        {quest.title}
                      </h3>
                    </div>

                    <Link
                      to="/goals"
                      className="mt-4 flex items-center gap-2 text-sm text-zinc-500 group-hover:text-white transition-colors"
                    >
                      Continuer{" "}
                      <ArrowRight
                        size={14}
                        className="group-hover:translate-x-1 transition-transform"
                      />
                    </Link>
                  </div>
                </div>
              ))
            )}

            {/* Carte "Nouvelle Action" */}
            <Link
              to="/workouts"
              className="group bg-gradient-to-br from-emerald-900/20 to-zinc-900 border border-emerald-500/30 border-dashed p-5 rounded-2xl flex flex-col items-center justify-center text-center gap-3 hover:bg-emerald-900/10 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                <Swords size={24} />
              </div>
              <div>
                <p className="font-bold text-white">Au combat !</p>
                <p className="text-xs text-zinc-500">
                  Enregistrer une séance de sport
                </p>
              </div>
            </Link>
          </div>

          {/* Section Récompenses Rapides */}
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                <ShoppingBag size={24} />
              </div>
              <div>
                <p className="font-bold text-white text-lg">
                  {stats.ownedItems}
                </p>
                <p className="text-xs text-zinc-500 uppercase">
                  Trésors Obtenus
                </p>
              </div>
            </div>
            <Link
              to="/inventory"
              className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              Ouvrir l'inventaire
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
