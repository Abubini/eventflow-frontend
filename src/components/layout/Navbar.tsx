import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard, User } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "../common/Button";
import { useAuth } from "../../context/AuthContext";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition-colors ${
    isActive ? "text-gold" : "text-text-secondary hover:text-text"
  }`;

function dashboardPathFor(role: string | undefined) {
  if (role === "STAFF") return "/admin/dashboard";
  if (role === "ORGANIZER") return "/organizer/dashboard";
  return "/dashboard";
}

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-navbar/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Logo />

        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/" className={navLinkClass} end>
            Home
          </NavLink>
          <NavLink to="/events" className={navLinkClass}>
            Browse Events
          </NavLink>
          <NavLink to="/become-organizer" className={navLinkClass}>
            Become Organizer
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPathFor(user?.role)}>
                <Button variant="ghost" size="sm" leftIcon={<LayoutDashboard size={16} />}>
                  Dashboard
                </Button>
              </Link>
              <Button variant="secondary" size="sm" leftIcon={<LogOut size={16} />} onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-text p-2"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-navbar px-4 py-4 flex flex-col gap-4 animate-fade">
          <NavLink to="/" className={navLinkClass} end onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/events" className={navLinkClass} onClick={() => setOpen(false)}>
            Browse Events
          </NavLink>
          <NavLink to="/become-organizer" className={navLinkClass} onClick={() => setOpen(false)}>
            Become Organizer
          </NavLink>
          <div className="h-px bg-border my-1" />
          {isAuthenticated ? (
            <>
              <Link to={dashboardPathFor(user?.role)} onClick={() => setOpen(false)}>
                <Button variant="secondary" size="sm" fullWidth leftIcon={<User size={16} />}>
                  Dashboard
                </Button>
              </Link>
              <Button variant="ghost" size="sm" fullWidth leftIcon={<LogOut size={16} />} onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)}>
                <Button variant="secondary" size="sm" fullWidth>
                  Log in
                </Button>
              </Link>
              <Link to="/register" onClick={() => setOpen(false)}>
                <Button variant="primary" size="sm" fullWidth>
                  Sign up
                </Button>
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
