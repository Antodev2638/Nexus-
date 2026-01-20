import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
  LayoutDashboard,
  Target,
  Dumbbell,
  ShoppingBag,
  LogOut,
  Menu,
  X,
  RotateCcw,
  Crown,
  Settings,
} from "lucide-react";

export default function Layout() {
  const { signOut } = useAuthStore();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  // Ton composant interne bien défini
  const NavLink = ({
    to,
    icon,
    label,
    specialColor,
  }: {
    to: string;
    icon: React.ReactNode;
    label: string;
    specialColor?: boolean;
  }) => (
    <Link
      to={to}
      onClick={() => setIsMobileMenuOpen(false)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        isActive(to)
          ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-sm shadow-emerald-500/5"
          : "text-zinc-400 hover:text-white hover:bg-zinc-800"
      }`}
    >
      <span
        className={
          specialColor
            ? ""
            : isActive(to)
            ? "text-emerald-500"
            : "text-zinc-400"
        }
      >
        {icon}
      </span>
      <span className="font-medium">{label}</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (PC) */}
      <aside
        className={`
        fixed md:static inset-y-0 left-0 z-50 w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col transition-transform duration-300
        ${
          isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full md:translate-x-0"
        }
      `}
      >
        <div className="flex items-center gap-3 mb-10 px-2">
          <img
            src="/nexus-logo.png"
            alt="NEXUS Logo"
            className="w-10 h-10 rounded-xl shadow-lg shadow-emerald-500/20 border border-emerald-500/30"
          />
          <h1 className="text-2xl font-bold text-white tracking-tight uppercase font-mono">
            NEXUS
          </h1>
        </div>

        <nav className="flex-1 space-y-2">
          <NavLink
            to="/"
            icon={<LayoutDashboard size={20} />}
            label="Tableau de bord"
          />
          <NavLink to="/goals" icon={<Target size={20} />} label="Quêtes" />
          <NavLink
            to="/workouts"
            icon={<Dumbbell size={20} />}
            label="Entraînement"
          />
          <NavLink
            to="/inventory"
            icon={<ShoppingBag size={20} />}
            label="Inventaire"
          />

          {/* CORRECTION ICI : On utilise ton composant NavLink comme les autres */}
          <NavLink
            to="/habits"
            icon={<RotateCcw size={20} />}
            label="Habitudes"
          />

          <div className="pt-4 mt-4 border-t border-zinc-800">
            <NavLink
              to="/hall-of-fame"
              icon={<Crown size={20} className="text-amber-500" />}
              label="Panthéon"
              specialColor={true}
            />
          </div>
        </nav>

        <div className="pt-4 mt-auto border-t border-zinc-800 space-y-2">
          <NavLink
            to="/settings"
            icon={<Settings size={20} />}
            label="Paramètres"
          />

          <button
            onClick={() => signOut()}
            className="flex items-center gap-3 px-4 py-3 text-zinc-500 hover:text-red-400 hover:bg-red-500/5 rounded-xl transition-all w-full text-left"
          >
            <LogOut size={20} />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-900">
          <div className="flex items-center gap-3">
            <img
              src="/nexus-logo.png"
              alt="NEXUS Logo"
              className="w-8 h-8 rounded-lg"
            />
            <span className="font-bold text-white text-lg tracking-wide uppercase font-mono">
              NEXUS
            </span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-zinc-400 hover:text-white"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
