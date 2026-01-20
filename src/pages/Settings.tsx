import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { Camera, Loader2, LogOut } from "lucide-react";

export default function Settings() {
  const { user, uploadAvatar, signOut } = useAuthStore();
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    try {
      setUploading(true);
      if (!event.target.files || event.target.files.length === 0) {
        throw new Error("You must select an image to upload.");
      }

      const file = event.target.files[0];
      const { error } = await uploadAvatar(file);

      if (error) throw error;
      alert("Avatar mis à jour ! 📸");
    } catch (error) {
      alert("Erreur lors de l'upload !");
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20">
      <h1 className="text-3xl font-bold text-white">Paramètres du Héros</h1>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 flex flex-col items-center space-y-6">
        {/* AVATAR + BOUTON */}
        <div className="relative group">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-zinc-800 bg-zinc-800 shadow-xl">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-emerald-600 text-4xl font-bold text-white">
                {user.username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          {/* Bouton caché qui apparaît au survol ou clic */}
          <label className="absolute bottom-0 right-0 bg-emerald-500 text-white p-3 rounded-full cursor-pointer hover:bg-emerald-400 transition-colors shadow-lg border-4 border-zinc-900">
            {uploading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <Camera size={20} />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-white">{user.username}</h2>
          <p className="text-zinc-500">{user.email}</p>
          <span className="inline-block px-3 py-1 bg-zinc-800 rounded-full text-xs text-zinc-400 mt-2">
            ID: {user.id.slice(0, 8)}...
          </span>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-lg font-medium text-white mb-4">Zone de danger</h3>
        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors"
        >
          <LogOut size={20} /> Se déconnecter
        </button>
      </div>
    </div>
  );
}
