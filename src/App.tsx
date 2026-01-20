import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import { Loader2 } from "lucide-react";

// Import des pages
import Login from "./pages/Login";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Goals from "./pages/Goals";
import Inventory from "./pages/Inventory";
import Workouts from "./pages/Workouts";
import HallOfFame from "./pages/HallOfFame"; // <--- Import ajouté
import Settings from "./pages/Settings";
import Habits from "./pages/Habits";

function App() {
  const { initialize, user, loading } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-zinc-950 text-emerald-500">
        <Loader2 size={48} className="animate-spin" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Route Publique */}
        <Route
          path="/login"
          element={!user ? <Login /> : <Navigate to="/" />}
        />

        {/* Routes Protégées (Le Jeu) */}
        <Route element={user ? <Layout /> : <Navigate to="/login" />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/workouts" element={<Workouts />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/habits" element={<Habits />} />

          {/* Route Panthéon ajoutée */}
          <Route path="/hall-of-fame" element={<HallOfFame />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
