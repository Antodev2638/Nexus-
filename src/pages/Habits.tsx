import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useAuthStore } from "../store/authStore";
import { Plus, Flame, CheckCircle2, RotateCcw, Trash2 } from "lucide-react";

interface Habit {
  id: string;
  title: string;
  streak: number;
  xp_reward: number;
  last_completed_at: string | null;
}

export default function Habits() {
  // On récupère updateXp (compatible V1.0)
  const { user, updateXp } = useAuthStore();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabitTitle, setNewHabitTitle] = useState("");

  useEffect(() => {
    fetchHabits();
  }, []);

  async function fetchHabits() {
    const { data } = await supabase
      .from("habits")
      .select("*")
      .order("created_at", { ascending: true });
    if (data) setHabits(data);
  }

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newHabitTitle.trim() || !user) return;

    const { error } = await supabase.from("habits").insert([
      {
        title: newHabitTitle,
        user_id: user.id,
        xp_reward: 15, // Gain fixe de 15 XP par habitude
      },
    ]);

    if (!error) {
      setNewHabitTitle("");
      fetchHabits();
    }
  }

  async function deleteHabit(id: string) {
    const { error } = await supabase.from("habits").delete().eq("id", id);
    if (!error) fetchHabits();
  }

  async function completeHabit(habit: Habit) {
    const today = new Date().toISOString().split("T")[0];
    const lastDate = habit.last_completed_at?.split("T")[0];

    // Si déjà fait aujourd'hui, on ne fait rien
    if (today === lastDate) return;

    // 1. Mise à jour de la base de données (Streak + Date)
    const { error } = await supabase
      .from("habits")
      .update({
        streak: habit.streak + 1,
        last_completed_at: new Date().toISOString(),
      })
      .eq("id", habit.id);

    if (!error) {
      // 2. BOOM ! On donne l'XP via le store V1.0
      // Le store va gérer tout seul le Level Up si tu dépasses 100 XP
      await updateXp(habit.xp_reward);

      fetchHabits();
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header>
        <h2 className="text-3xl font-bold text-white font-mono uppercase tracking-tighter">
          Protocole d'Habitudes
        </h2>
        <p className="text-zinc-500">
          Valide tes routines. Gagne 15 XP par validation.
        </p>
      </header>

      {/* Formulaire d'ajout */}
      <form onSubmit={addHabit} className="flex gap-2">
        <input
          type="text"
          value={newHabitTitle}
          onChange={(e) => setNewHabitTitle(e.target.value)}
          placeholder="Nouvelle habitude (ex: Lecture, Méditation...)"
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
        />
        <button
          type="submit"
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 rounded-xl transition-all flex items-center gap-2 font-bold shadow-lg shadow-emerald-900/20"
        >
          <Plus size={20} /> Ajouter
        </button>
      </form>

      {/* Liste des habitudes */}
      <div className="grid gap-4">
        {habits.map((habit) => {
          const isDoneToday =
            habit.last_completed_at?.split("T")[0] ===
            new Date().toISOString().split("T")[0];

          return (
            <div
              key={habit.id}
              className={`p-5 rounded-2xl border transition-all duration-300 group ${
                isDoneToday
                  ? "bg-emerald-950/30 border-emerald-500/30"
                  : "bg-zinc-900 border-zinc-800 hover:border-zinc-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div
                    className={`p-3 rounded-xl transition-colors ${
                      isDoneToday
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-zinc-800 text-zinc-500"
                    }`}
                  >
                    <RotateCcw size={24} />
                  </div>
                  <div>
                    <h3
                      className={`text-lg font-bold ${
                        isDoneToday ? "text-emerald-100" : "text-white"
                      }`}
                    >
                      {habit.title}
                    </h3>
                    <div className="flex items-center gap-2 text-orange-500 text-sm font-bold mt-1">
                      <Flame size={14} fill="currentColor" />
                      {habit.streak} JOURS DE SÉRIE
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => completeHabit(habit)}
                    disabled={isDoneToday}
                    className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all transform active:scale-95 ${
                      isDoneToday
                        ? "bg-zinc-800 text-emerald-500 cursor-default"
                        : "bg-white text-zinc-900 hover:bg-emerald-400 hover:text-white shadow-lg shadow-white/5"
                    }`}
                  >
                    {isDoneToday ? (
                      <>
                        <CheckCircle2 size={20} />
                        TERMINÉ
                      </>
                    ) : (
                      <>
                        <Plus size={20} />
                        VALIDER
                      </>
                    )}
                  </button>

                  {/* Bouton supprimer (visible au survol) */}
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="p-3 text-zinc-600 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    title="Supprimer l'habitude"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {habits.length === 0 && (
          <div className="text-center py-16 border-2 border-dashed border-zinc-800 rounded-3xl bg-zinc-900/50">
            <p className="text-zinc-500 font-medium">
              Aucune habitude active. Commence ton protocole maintenant.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
