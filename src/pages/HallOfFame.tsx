import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { supabase } from "../lib/supabase";
import {
  Crown,
  Calendar,
  Loader2,
  ScrollText,
  Dumbbell,
  Gift,
  Sparkles,
} from "lucide-react";

// Type unifié pour tout mélanger dans la timeline
type AchievementType = "QUEST" | "WORKOUT" | "ITEM";

interface Achievement {
  id: string;
  type: AchievementType;
  title: string; // Titre de la quête, type de sport, ou nom de l'objet
  subtitle?: string; // Description sport, ou prix objet
  date: string; // Date de réalisation
}

export default function HallOfFame() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [timeline, setTimeline] = useState<Achievement[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    quests: 0,
    workouts: 0,
    items: 0,
  });

  useEffect(() => {
    fetchAllAchievements();
  }, [user]);

  const fetchAllAchievements = async () => {
    if (!user) return;

    // 1. Récupérer les QUÊTES TERMINÉES
    const { data: goals } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_completed", true);

    // 2. Récupérer l'HISTORIQUE SPORT
    const { data: workouts } = await supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id);

    // 3. Récupérer les OBJETS POSSÉDÉS
    const { data: assets } = await supabase
      .from("assets")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "owned");

    // --- FUSION ET TRANSFORMATION DES DONNÉES ---
    let combined: Achievement[] = [];

    goals?.forEach((g) =>
      combined.push({
        id: g.id,
        type: "QUEST",
        title: g.title,
        date: g.created_at, // Idéalement, il faudrait une date 'completed_at'
      })
    );

    workouts?.forEach((w) =>
      combined.push({
        id: w.id,
        type: "WORKOUT",
        title: w.type,
        subtitle: `${w.value} ${w.unit}`,
        date: w.date,
      })
    );

    assets?.forEach((a) =>
      combined.push({
        id: a.id,
        type: "ITEM",
        title: a.name,
        subtitle: a.price > 0 ? `Valeur : ${a.price}` : "Gratuit",
        date: a.acquired_at || a.created_at,
      })
    );

    // Tri par date (du plus récent au plus ancien)
    combined.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    setTimeline(combined);
    setStats({
      total: combined.length,
      quests: goals?.length || 0,
      workouts: workouts?.length || 0,
      items: assets?.length || 0,
    });

    setLoading(false);
  };

  if (loading)
    return (
      <div className="flex justify-center mt-20">
        <Loader2 className="animate-spin text-amber-500" size={40} />
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto pb-24 space-y-12">
      {/* --- EN-TÊTE LÉGENDAIRE --- */}
      <div className="relative py-16 text-center overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-900/40 via-zinc-950 to-zinc-950 border border-amber-500/20 shadow-[0_0_50px_rgba(217,119,6,0.1)]">
        {/* Effets de fond */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative z-10 space-y-4">
          <Crown
            className="text-amber-400 mx-auto drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]"
            size={64}
          />
          <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 uppercase tracking-widest">
            Le Panthéon
          </h1>
          <p className="text-xl text-amber-200/60 font-light tracking-wider">
            L'histoire de votre ascension.
          </p>

          {/* Compteur Total */}
          <div className="inline-flex items-center gap-2 mt-6 px-6 py-2 bg-amber-500/10 border border-amber-500/30 rounded-full">
            <Sparkles size={16} className="text-amber-400" />
            <span className="font-bold text-amber-100">
              {stats.total} Accomplissements Légendaires
            </span>
          </div>
        </div>
      </div>

      {/* --- STATS RAPIDES --- */}
      <div className="grid grid-cols-3 gap-4 text-center mb-12">
        <StatBox
          icon={<ScrollText />}
          count={stats.quests}
          label="Quêtes Validées"
          color="text-blue-400"
          bg="bg-blue-500/10"
          border="border-blue-500/30"
        />
        <StatBox
          icon={<Dumbbell />}
          count={stats.workouts}
          label="Séances de Sport"
          color="text-red-400"
          bg="bg-red-500/10"
          border="border-red-500/30"
        />
        <StatBox
          icon={<Gift />}
          count={stats.items}
          label="Trésors Acquis"
          color="text-purple-400"
          bg="bg-purple-500/10"
          border="border-purple-500/30"
        />
      </div>

      {/* --- LA TIMELINE --- */}
      <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-700 before:to-transparent">
        {timeline.map((item, index) => (
          <AchievementCard key={item.id} item={item} index={index} />
        ))}
        {timeline.length === 0 && (
          <p className="text-center text-zinc-500 py-10 italic">
            L'histoire reste à écrire... Accomplissez des tâches pour remplir le
            Panthéon.
          </p>
        )}
      </div>
    </div>
  );
}

// --- SOUS-COMPOSANTS POUR LE STYLE ---

// Petite boîte de stats en haut
function StatBox({ icon, count, label, color, bg, border }: any) {
  return (
    <div
      className={`p-4 rounded-2xl border ${border} ${bg} flex flex-col items-center justify-center gap-2 backdrop-blur-sm`}
    >
      <div className={`${color}`}>{icon}</div>
      <span className="text-2xl font-bold text-white">{count}</span>
      <span className="text-xs text-zinc-400 uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}

// La carte d'accomplissement individuelle (Le cœur du design)
function AchievementCard({
  item,
  index,
}: {
  item: Achievement;
  index: number;
}) {
  // Configuration du style selon le type
  let config = {
    icon: <ScrollText size={24} />,
    bgColor: "from-blue-900/20 to-zinc-900/50",
    borderColor: "border-blue-500/30",
    iconColor: "text-blue-400",
    glow: "group-hover:shadow-blue-500/20",
    label: "Quête Achevée",
  };

  if (item.type === "WORKOUT") {
    config = {
      icon: <Dumbbell size={24} />,
      bgColor: "from-red-900/20 to-zinc-900/50",
      borderColor: "border-red-500/30",
      iconColor: "text-red-400",
      glow: "group-hover:shadow-red-500/20",
      label: "Entraînement",
    };
  } else if (item.type === "ITEM") {
    config = {
      icon: <Gift size={24} />,
      bgColor: "from-purple-900/20 to-zinc-900/50",
      borderColor: "border-purple-500/30",
      iconColor: "text-purple-400",
      glow: "group-hover:shadow-purple-500/20",
      label: "Trésor Obtenu",
    };
  }

  // Animation d'apparition progressive
  const delayStyle = { animationDelay: `${index * 100}ms` };

  return (
    <div
      style={delayStyle}
      className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active animate-fadeIn opacity-0"
    >
      {/* L'icône centrale sur la ligne */}
      <div
        className={`flex items-center justify-center w-10 h-10 rounded-full border ${config.borderColor} bg-zinc-950 shadow-[0_0_20px_rgba(0,0,0,0.5)] ${config.iconColor} z-10 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 group-hover:scale-125 transition-transform duration-500`}
      >
        {config.icon}
      </div>

      {/* La Carte elle-même */}
      <div
        className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-gradient-to-br ${config.bgColor} p-6 rounded-3xl border ${config.borderColor} backdrop-blur-md shadow-lg transition-all duration-500 hover:-translate-y-2 ${config.glow}`}
      >
        {/* En-tête de la carte */}
        <div className="flex items-center justify-between mb-2">
          <span
            className={`text-xs font-bold uppercase tracking-wider ${config.iconColor}`}
          >
            {config.label}
          </span>
          <div className="flex items-center text-zinc-500 text-xs gap-1">
            <Calendar size={12} />
            {new Date(item.date).toLocaleDateString()}
          </div>
        </div>

        {/* Titre et sous-titre */}
        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-amber-200 transition-colors">
          {item.title}
        </h3>
        {item.subtitle && (
          <p className="text-sm text-zinc-400 font-medium">{item.subtitle}</p>
        )}

        {/* Petit effet de brillance au survol */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-[100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none"></div>
      </div>
    </div>
  );
}
