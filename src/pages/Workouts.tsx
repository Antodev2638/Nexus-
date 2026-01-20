import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { supabase } from "../lib/supabase";
import {
  Dumbbell,
  Timer,
  Activity,
  Plus,
  Trash2,
  Loader2,
  AlignLeft,
} from "lucide-react";

interface Workout {
  id: string;
  type: string; // C'est le Nom de l'activité (ex: "Séance Pecs/Dos")
  description: string | null; // Les détails (ex: "Bench 4x10...")
  value: number;
  unit: string;
  date: string;
}

export default function Workouts() {
  const { user, updateXp } = useAuthStore();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  // Formulaire
  const [activityName, setActivityName] = useState(""); // Champ texte libre
  const [description, setDescription] = useState(""); // Nouveau champ description
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("min");

  useEffect(() => {
    fetchWorkouts();
  }, [user]);

  const fetchWorkouts = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("workouts")
      .select("*")
      .order("date", { ascending: false });

    if (data) setWorkouts(data);
    setLoading(false);
  };

  const addWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityName || !value || !user) return;

    const newWorkout = {
      user_id: user.id,
      type: activityName, // On sauvegarde le nom ici
      description: description, // On sauvegarde la description
      value: Number(value),
      unit: unit,
      date: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("workouts")
      .insert([newWorkout])
      .select()
      .single();

    if (!error && data) {
      setWorkouts([data, ...workouts]);
      updateXp(20);
      // Reset du formulaire
      setActivityName("");
      setDescription("");
      setValue("");
      alert("Séance enregistrée ! +20 XP 💪");
    } else {
      console.error(error);
      alert("Erreur lors de l'enregistrement");
    }
  };

  const deleteWorkout = async (id: string) => {
    setWorkouts(workouts.filter((w) => w.id !== id));
    await supabase.from("workouts").delete().eq("id", id);
  };

  if (loading)
    return (
      <div className="flex justify-center mt-10 text-emerald-500">
        <Loader2 className="animate-spin" />
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-white">Salle d'Entraînement</h1>
        <p className="text-zinc-400">Note tes séances et tes performances.</p>
      </div>

      {/* Formulaire */}
      <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Activity className="text-emerald-500" /> Enregistrer une séance
        </h3>

        <form onSubmit={addWorkout} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Nom de l'activité (Libre) */}
            <div className="relative">
              <input
                type="text"
                placeholder="Nom (ex: Séance Jambes, Footing...)"
                value={activityName}
                onChange={(e) => setActivityName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 pl-10 text-white focus:border-emerald-500 focus:outline-none"
              />
              <Dumbbell
                className="absolute left-3 top-3.5 text-zinc-500 pointer-events-none"
                size={18}
              />
            </div>

            {/* 2. Valeur & Unité (Groupés pour gagner de la place) */}
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Durée/Val"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-1/2 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
              />
              <div className="relative w-1/2">
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full appearance-none bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value="min">min</option>
                  <option value="km">km</option>
                  <option value="kg">kg</option>
                  <option value="reps">reps</option>
                </select>
                <Timer
                  className="absolute right-3 top-3.5 text-zinc-500 pointer-events-none"
                  size={18}
                />
              </div>
            </div>
          </div>

          {/* 3. Description (Nouveau) */}
          <div className="relative">
            <textarea
              rows={3}
              placeholder="Détails de la séance (ex: Squat 4x10 @80kg, Fentes...)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 pl-10 text-white focus:border-emerald-500 focus:outline-none resize-none"
            />
            <AlignLeft
              className="absolute left-3 top-3.5 text-zinc-500 pointer-events-none"
              size={18}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={20} /> Valider (+20 XP)
          </button>
        </form>
      </div>

      {/* Liste Historique */}
      <div className="space-y-4">
        {workouts.map((workout) => (
          <div
            key={workout.id}
            className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 transition-all hover:border-zinc-700"
          >
            <div className="flex justify-between items-start">
              <div className="flex gap-4">
                {/* Icône */}
                <div className="h-10 w-10 min-w-[2.5rem] rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mt-1">
                  <Activity size={20} />
                </div>

                {/* Contenu */}
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-lg">
                      {workout.type}
                    </h4>
                    <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full border border-zinc-700">
                      {workout.value} {workout.unit}
                    </span>
                  </div>

                  <p className="text-xs text-emerald-500/80 mb-2">
                    {new Date(workout.date).toLocaleDateString()}
                  </p>

                  {/* Affichage de la description si elle existe */}
                  {workout.description && (
                    <p className="text-zinc-400 text-sm whitespace-pre-wrap bg-black/20 p-3 rounded-lg border border-zinc-800/50">
                      {workout.description}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={() => deleteWorkout(workout.id)}
                className="p-2 text-zinc-600 hover:text-red-400 transition-colors"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
