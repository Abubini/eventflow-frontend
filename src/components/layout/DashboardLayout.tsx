import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { Sidebar } from "./Sidebar";
import { useAuth } from "../../context/AuthContext";
import { roleLabel } from "../../utils/badges";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex bg-bg">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 border-r border-border bg-navbar shrink-0">
        <div className="h-16 flex items-center px-5 border-b border-border">
          <Logo to="/" />
        </div>
        <div className="flex-1 overflow-y-auto">
          <Sidebar role={user?.role} />
        </div>
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full bg-gold/15 text-gold flex items-center justify-center font-display font-semibold shrink-0">
              {user?.name?.charAt(0).toUpperCase() ?? "?"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text truncate">{user?.name}</p>
              <p className="text-xs text-text-secondary">{roleLabel(user?.role ?? "")}</p>
            </div>
            <button
              onClick={handleLogout}
              aria-label="Log out"
              className="text-text-secondary hover:text-red-400 transition-colors p-1.5"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-navbar border-r border-border animate-rise flex flex-col">
            <div className="h-16 flex items-center justify-between px-5 border-b border-border">
              <Logo to="/" />
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="text-text-secondary">
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto" onClick={() => setMobileOpen(false)}>
              <Sidebar role={user?.role} />
            </div>
            <div className="p-3 border-t border-border">
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2.5 w-full text-sm text-text-secondary hover:text-red-400 transition-colors rounded-lg hover:bg-white/5"
              >
                <LogOut size={16} /> Log out
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <div className="lg:hidden h-16 flex items-center justify-between px-4 border-b border-border bg-navbar sticky top-0 z-30">
          <Logo to="/" />
          <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="text-text p-2">
            <Menu size={22} />
          </button>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto w-full">{children}</main>
      </div>
    </div>
  );
}

export function BackToSite() {
  return (
    <Link to="/" className="text-xs text-text-secondary hover:text-gold transition-colors">
      ← Back to site
    </Link>
  );
}
