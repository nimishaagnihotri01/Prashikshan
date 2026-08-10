import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";
import { clearStoredAuth, getStoredAuth } from "../utils/auth.js";
import { Avatar, Badge, Button, cn } from "./ui.jsx";

const navLinks = [
  { name: "Home", path: "/", icon: LayoutDashboard },
  { name: "Internships", path: "/internships", icon: BriefcaseBusiness },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = getStoredAuth();

  const authLinks = user
    ? [{ name: "Dashboard", path: "/dashboard", icon: LayoutDashboard }]
    : [
        { name: "Login", path: "/login", icon: LogIn },
        { name: "Register", path: "/register", icon: UserPlus },
      ];

  const studentLinks =
    user?.role === "STUDENT"
      ? [
          { name: "Profile", path: "/profile", icon: GraduationCap },
          { name: "My Applications", path: "/my-applications", icon: BriefcaseBusiness },
        ]
      : [];

  const companyLinks =
    user?.role === "COMPANY"
      ? [
          { name: "Manage Internships", path: "/company/internships", icon: Building2 },
          { name: "Applicants", path: "/company/applicants", icon: GraduationCap },
        ]
      : [];

  const facultyLinks =
    user?.role === "FACULTY"
      ? [
          { name: "Students", path: "/faculty/students", icon: GraduationCap },
          { name: "Applications", path: "/faculty/applications", icon: BriefcaseBusiness },
        ]
      : [];

  const adminLinks =
    user?.role === "ADMIN"
      ? [{ name: "Verification", path: "/admin/verification", icon: ShieldCheck }]
      : [];

  const visibleLinks = [
    ...navLinks,
    ...studentLinks,
    ...companyLinks,
    ...facultyLinks,
    ...adminLinks,
    ...authLinks,
  ];

  const handleLogout = () => {
    clearStoredAuth();
    setIsOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-300/15 bg-background/88 shadow-[0_10px_40px_rgba(0,0,0,0.22)] backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3" onClick={() => setIsOpen(false)}>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gradient text-lg font-bold text-white shadow-glow ring-1 ring-white/20">
            P
          </span>
          <span>
            <span className="block text-lg font-bold tracking-tight text-slate-950">
              Prashikshan
            </span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">
              Academia x Industry
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {visibleLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                cn(
                  "relative inline-flex items-center gap-2 overflow-hidden rounded-xl px-3 py-2 text-sm font-semibold transition focus-visible:outline-offset-2",
                  isActive
                    ? "bg-slate-100/80 text-slate-950 shadow-cyan ring-1 ring-slate-300/25"
                    : "text-slate-500 hover:bg-slate-100/60 hover:text-slate-950 hover:shadow-sm"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      className="absolute inset-0 -z-10 rounded-xl bg-slate-100/70"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <link.icon className="h-4 w-4" aria-hidden="true" />
                  {link.name}
                </>
              )}
            </NavLink>
          ))}
          {user && (
            <Button
              type="button"
              onClick={handleLogout}
              variant="outline"
              size="sm"
              icon={LogOut}
            >
              Logout
            </Button>
          )}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-300/18 bg-slate-100/70 px-3 py-2 shadow-soft backdrop-blur-xl">
              <Avatar name={user.name} size="sm" />
              <div className="max-w-36">
                <p className="truncate text-sm font-semibold text-slate-950">{user.name}</p>
                <Badge tone="primary" className="mt-1 px-2 py-0.5 text-[10px]">
                  {user.role}
                </Badge>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300/20 bg-slate-100/70 text-slate-800 shadow-sm backdrop-blur-xl transition hover:border-highlight/50 hover:text-slate-950 lg:hidden"
          aria-label="Toggle navigation menu"
          onClick={() => setIsOpen((current) => !current)}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="border-t border-slate-300/15 bg-background/96 px-4 py-3 shadow-xl backdrop-blur-2xl lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-2">
              {user && (
                <div className="mb-2 flex items-center gap-3 rounded-xl border border-slate-300/15 bg-slate-100/70 p-3">
                  <Avatar name={user.name} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{user.name}</p>
                    <p className="text-xs font-medium text-slate-500">{user.role}</p>
                  </div>
                </div>
              )}
            {visibleLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition",
                    isActive ? "bg-brand-gradient text-white shadow-glow" : "text-slate-600 hover:bg-slate-100/70 hover:text-slate-950"
                  )
                }
                onClick={() => setIsOpen(false)}
              >
                <link.icon className="h-4 w-4" aria-hidden="true" />
                {link.name}
              </NavLink>
            ))}
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-3 rounded-xl border border-slate-300/18 px-3 py-3 text-left text-sm font-semibold text-slate-700 transition hover:border-highlight/50 hover:bg-slate-100/70 hover:text-slate-950"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            )}
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Navbar;
