import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { supabase } from "../lib/supabase";
import { ShoppingBag, Gift, Plus, Trash2, Check, Loader2 } from "lucide-react";

// On définit le type localement
interface Asset {
  id: string;
  name: string;
  price: number;
  status: "wishlist" | "owned";
}

export default function Inventory() {
  const { user } = useAuthStore();
  const [items, setItems] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  // Champs du formulaire
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");

  // 1. Charger les objets au démarrage
  useEffect(() => {
    fetchItems();
  }, [user]);

  const fetchItems = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("assets")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error("Erreur chargement:", error);
    if (data) setItems(data);
    setLoading(false);
  };

  // 2. Ajouter un objet à la Wishlist
  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !user) return;

    const { data, error } = await supabase
      .from("assets")
      .insert([
        {
          user_id: user.id,
          name: newItemName,
          price: Number(newItemPrice) || 0,
          status: "wishlist",
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Erreur ajout:", error);
      alert("Erreur lors de l'ajout !");
    } else if (data) {
      setItems([data, ...items]);
      setNewItemName("");
      setNewItemPrice("");
    }
  };

  // 3. "Acheter" l'objet (VERSION CORRIGÉE AVEC VÉRIFICATION)
  const buyItem = async (item: Asset) => {
    console.log("Tentative de sauvegarde pour :", item.name);

    // D'abord on envoie à la BDD
    const { error } = await supabase
      .from("assets")
      .update({ status: "owned", acquired_at: new Date().toISOString() })
      .eq("id", item.id);

    // S'il y a une erreur, on l'affiche et on arrête tout
    if (error) {
      console.error("ERREUR SQL :", error);
      alert(
        "Erreur de sauvegarde ! Regarde la console (F12) pour les détails."
      );
      return;
    }

    // Si tout va bien (pas d'erreur), on met à jour l'écran
    setItems(
      items.map((i) => (i.id === item.id ? { ...i, status: "owned" } : i))
    );
  };

  // 4. Supprimer un objet
  const deleteItem = async (id: string) => {
    // Mise à jour visuelle rapide
    setItems(items.filter((i) => i.id !== id));
    // Suppression en arrière-plan
    await supabase.from("assets").delete().eq("id", id);
  };

  if (loading)
    return (
      <div className="flex justify-center mt-10 text-emerald-500">
        <Loader2 className="animate-spin" />
      </div>
    );

  // On sépare les objets en deux listes
  const wishlist = items.filter((i) => i.status === "wishlist");
  const owned = items.filter((i) => i.status === "owned");

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-white">
          Inventaire & Récompenses
        </h1>
        <p className="text-zinc-400">
          Note tes envies et valide-les quand tu les mérites.
        </p>
      </div>

      {/* Formulaire d'ajout rapide */}
      <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
        <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
          <Plus className="text-emerald-500" /> Ajouter une envie
        </h3>
        <form onSubmit={addItem} className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Nom (ex: Nouvelle Montre, Week-end...)"
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
          />
          <input
            type="number"
            placeholder="Prix estimé"
            value={newItemPrice}
            onChange={(e) => setNewItemPrice(e.target.value)}
            className="w-full sm:w-32 bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 text-white focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Ajouter
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* COLONNE 1 : WISHLIST */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-zinc-300 flex items-center gap-2">
            <ShoppingBag size={20} /> Ma Wishlist
          </h2>
          {wishlist.length === 0 && (
            <p className="text-zinc-600 italic text-sm">
              Rien dans le viseur pour l'instant...
            </p>
          )}

          {wishlist.map((item) => (
            <div
              key={item.id}
              className="group bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 flex items-center justify-between hover:border-zinc-600 transition-all"
            >
              <div>
                <p className="font-medium text-white">{item.name}</p>
                <p className="text-sm text-zinc-500">
                  {item.price > 0 ? `${item.price} €` : "Gratuit"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => buyItem(item)}
                  title="Obtenir cet objet"
                  className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg hover:bg-emerald-500 hover:text-white transition-colors"
                >
                  <Gift size={18} />
                </button>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="p-2 text-zinc-600 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* COLONNE 2 : POSSÉDÉ */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-zinc-300 flex items-center gap-2">
            <Check size={20} /> Objets Possédés
          </h2>
          {owned.length === 0 && (
            <p className="text-zinc-600 italic text-sm">Inventaire vide.</p>
          )}

          {owned.map((item) => (
            <div
              key={item.id}
              className="bg-emerald-900/10 border border-emerald-900/30 rounded-xl p-4 flex items-center justify-between opacity-75"
            >
              <div>
                <p className="font-medium text-emerald-100">{item.name}</p>
                <p className="text-sm text-emerald-500/60">Acquis</p>
              </div>
              <button
                onClick={() => deleteItem(item.id)}
                className="text-zinc-600 hover:text-red-400 p-2 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
