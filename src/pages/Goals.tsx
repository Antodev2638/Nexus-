import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { supabase } from "../lib/supabase";
import {
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Loader2,
  Sword,
  Shield,
  Skull,
  Scroll,
  Mountain,
  Target,
} from "lucide-react";

// --- TYPES ---
interface Dream {
  id: string;
  title: string;
  emoji: string;
}

interface Goal {
  id: string;
  title: string;
  is_completed: boolean;
  difficulty: "Facile" | "Moyen" | "Difficile" | "Légendaire";
  dream_id?: string; // Lien optionnel vers un rêve
}

// --- CONFIGURATION XP ---
const DIFFICULTY_CONFIG = {
  Facile: {
    xp: 10,
    color: "text-emerald-400",
    border: "border-emerald-500/30",
    bg: "bg-emerald-500/10",
    icon: <Shield size={16} />,
  },
  Moyen: {
    xp: 25,
    color: "text-blue-400",
    border: "border-blue-500/30",
    bg: "bg-blue-500/10",
    icon: <Sword size={16} />,
  },
  Difficile: {
    xp: 50,
    color: "text-purple-400",
    border: "border-purple-500/30",
    bg: "bg-purple-500/10",
    icon: <Scroll size={16} />,
  },
  Légendaire: {
    xp: 100,
    color: "text-orange-400",
    border: "border-orange-500/50",
    bg: "bg-orange-500/10",
    icon: <Skull size={16} />,
  },
};

export default function Goals() {
  const { user, updateXp } = useAuthStore();
  const [loading, setLoading] = useState(true);

  const [dreams, setDreams] = useState<Dream[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  // Formulaires
  const [showDreamForm, setShowDreamForm] = useState(false);
  const [newDreamTitle, setNewDreamTitle] = useState("");

  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<keyof typeof DIFFICULTY_CONFIG>("Facile");
  const [selectedDreamId, setSelectedDreamId] = useState<string>(""); // '' = Aucun rêve (Quête isolée)

  useEffect(() => {
    if (user) fetchData();
  }, [user]);

  const fetchData = async () => {
    // 1. Charger les Rêves
    const { data: dreamsData } = await supabase
      .from("dreams")
      .select("*")
      .order("created_at");
    if (dreamsData) setDreams(dreamsData);

    // 2. Charger les Quêtes
    const { data: goalsData } = await supabase
      .from("goals")
      .select("*")
      .order("is_completed")
      .order("created_at", { ascending: false });
    if (goalsData) setGoals(goalsData);

    setLoading(false);
  };

  // --- ACTIONS RÊVES ---
  const addDream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDreamTitle.trim() || !user) return;

    const { data, error } = await supabase
      .from("dreams")
      .insert([{ user_id: user.id, title: newDreamTitle, emoji: "🏔️" }])
      .select()
      .single();

    if (!error && data) {
      setDreams([...dreams, data]);
      setNewDreamTitle("");
      setShowDreamForm(false);
    }
  };

  const deleteDream = async (id: string) => {
    if (
      !confirm(
        "Attention : Supprimer ce rêve ne supprimera pas les quêtes, mais elles seront orphelines."
      )
    )
      return;
    setDreams(dreams.filter((d) => d.id !== id));
    await supabase.from("dreams").delete().eq("id", id);
  };

  // --- ACTIONS QUÊTES ---
  const addGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim() || !user) return;

    const payload = {
      user_id: user.id,
      title: newGoalTitle,
      difficulty: selectedDifficulty,
      dream_id: selectedDreamId === "" ? null : selectedDreamId,
    };

    const { data, error } = await supabase
      .from("goals")
      .insert([payload])
      .select()
      .single();

    if (!error && data) {
      setGoals([data, ...goals]);
      setNewGoalTitle("");
    }
  };

  const toggleGoal = async (goal: Goal) => {
    const isCompleting = !goal.is_completed;
    const xpAmount = DIFFICULTY_CONFIG[goal.difficulty].xp;

    setGoals(
      goals.map((g) =>
        g.id === goal.id ? { ...g, is_completed: isCompleting } : g
      )
    );
    await supabase
      .from("goals")
      .update({ is_completed: isCompleting })
      .eq("id", goal.id);

    if (isCompleting) {
      updateXp(xpAmount);
    } else {
      updateXp(-xpAmount);
    }
  };

  const deleteGoal = async (id: string) => {
    setGoals(goals.filter((g) => g.id !== id));
    await supabase.from("goals").delete().eq("id", id);
  };

  // Calcul de la progression d'un rêve
  const getDreamProgress = (dreamId: string) => {
    const dreamGoals = goals.filter((g) => g.dream_id === dreamId);
    if (dreamGoals.length === 0) return 0;
    const completed = dreamGoals.filter((g) => g.is_completed).length;
    return Math.round((completed / dreamGoals.length) * 100);
  };

  if (loading)
    return (
      <div className="flex justify-center mt-10 text-emerald-500">
        <Loader2 className="animate-spin" />
      </div>
    );

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-24">
      {/* --- SECTION 1 : LES GRANDS RÊVES (Campagnes) --- */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Mountain className="text-purple-500" /> Grands Rêves & Objectifs
            </h1>
            <p className="text-zinc-400">
              Tes campagnes à long terme. Chaque petit pas compte.
            </p>
          </div>
          <button
            onClick={() => setShowDreamForm(!showDreamForm)}
            className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {showDreamForm ? "Fermer" : "+ Nouveau Rêve"}
          </button>
        </div>

        {/* Formulaire ajout Rêve */}
        {showDreamForm && (
          <form
            onSubmit={addDream}
            className="bg-zinc-900 border border-purple-500/30 p-4 rounded-xl flex gap-3 animate-fadeIn"
          >
            <input
              type="text"
              value={newDreamTitle}
              onChange={(e) => setNewDreamTitle(e.target.value)}
              placeholder="Ex: Devenir digital nomad, Acheter une maison..."
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2 text-white focus:border-purple-500 focus:outline-none"
            />
            <button
              type="submit"
              className="text-purple-400 hover:text-white font-bold"
            >
              Créer
            </button>
          </form>
        )}

        {/* Grille des Rêves */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dreams.map((dream) => {
            const progress = getDreamProgress(dream.id);
            return (
              <div
                key={dream.id}
                className="relative group bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 p-6 rounded-2xl hover:border-purple-500/50 transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="text-4xl mb-2">{dream.emoji}</div>
                  <button
                    onClick={() => deleteDream(dream.id)}
                    className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-opacity"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-white mb-1">
                  {dream.title}
                </h3>
                <p className="text-sm text-zinc-500 mb-4">
                  {goals.filter((g) => g.dream_id === dream.id).length} quêtes
                  liées
                </p>

                {/* Barre de progression du rêve */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold uppercase text-purple-400">
                    <span>Progression</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${progress}%` }}
                      className="h-full bg-purple-500 transition-all duration-500"
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}

          {dreams.length === 0 && (
            <div className="col-span-full text-center py-8 border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-500">
              Aucun grand rêve défini. Vise les étoiles ! 🚀
            </div>
          )}
        </div>
      </div>

      <hr className="border-zinc-800" />

      {/* --- SECTION 2 : TABLEAU DES QUÊTES (Missions) --- */}
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Target className="text-emerald-500" /> Tableau des Missions
          </h2>
          <p className="text-zinc-400">
            Accomplis des tâches pour avancer vers tes rêves et gagner de l'XP.
          </p>
        </div>

        {/* BARRE D'AJOUT DE QUÊTE (Le cœur du système) */}
        <form
          onSubmit={addGoal}
          className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 flex flex-col md:flex-row gap-4"
        >
          <input
            type="text"
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            placeholder="Nouvelle mission..."
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
          />

          {/* Sélecteur de Difficulté */}
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value as any)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-300 focus:border-emerald-500 focus:outline-none"
          >
            <option value="Facile">🛡️ Facile (10 XP)</option>
            <option value="Moyen">⚔️ Moyen (25 XP)</option>
            <option value="Difficile">📜 Difficile (50 XP)</option>
            <option value="Légendaire">💀 Légendaire (100 XP)</option>
          </select>

          {/* Sélecteur de Rêve */}
          <select
            value={selectedDreamId}
            onChange={(e) => setSelectedDreamId(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-zinc-300 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">⚡ Quête Isolée</option>
            {dreams.map((d) => (
              <option key={d.id} value={d.id}>
                🏔️ {d.title}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white p-3 rounded-lg transition-colors flex items-center justify-center"
          >
            <Plus size={24} />
          </button>
        </form>

        {/* LISTE DES QUÊTES */}
        <div className="space-y-3">
          {goals.map((goal) => {
            const config = DIFFICULTY_CONFIG[goal.difficulty];
            // Trouver le titre du rêve associé s'il existe
            const linkedDream = dreams.find((d) => d.id === goal.dream_id);

            return (
              <div
                key={goal.id}
                className={`relative group flex items-center justify-between p-4 rounded-xl border transition-all ${
                  goal.is_completed
                    ? "bg-zinc-900/30 border-zinc-800 opacity-60"
                    : `bg-zinc-900 ${config.border} hover:translate-x-1`
                }`}
              >
                <div className="flex items-center gap-4 flex-1">
                  <button
                    onClick={() => toggleGoal(goal)}
                    className={`${
                      goal.is_completed
                        ? "text-emerald-500"
                        : "text-zinc-600 hover:text-emerald-500"
                    }`}
                  >
                    {goal.is_completed ? (
                      <CheckCircle2 size={24} />
                    ) : (
                      <Circle size={24} />
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3
                        className={`font-medium text-lg ${
                          goal.is_completed
                            ? "line-through text-zinc-500"
                            : "text-white"
                        }`}
                      >
                        {goal.title}
                      </h3>
                      {linkedDream && (
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
                          {linkedDream.title}
                        </span>
                      )}
                    </div>

                    {/* Badge Difficulté */}
                    <div
                      className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded ${
                        config.bg
                      } ${config.color} border border-${
                        config.color.split("-")[1]
                      }-500/20`}
                    >
                      {config.icon}
                      <span>
                        {goal.difficulty} (+{config.xp} XP)
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => deleteGoal(goal.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-zinc-600 hover:text-red-400 transition-opacity"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
