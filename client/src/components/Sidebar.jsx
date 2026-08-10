import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { getStoredAuth } from "../utils/auth.js";
import { Avatar, Badge, cn } from "./ui.jsx";

const roleLinks = {
  STUDENT: [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Profile", path: "/profile", icon: UserRound },
    { name: "Internships", path: "/internships", icon: BriefcaseBusiness },
    { name: "My Applications", path: "/my-applications", icon: ClipboardList },
  ],
  COMPANY: [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Manage Internships", path: "/company/internships", icon: Building2 },
    { name: "Applicants", path: "/company/applicants", icon: UsersRound },
  ],
  FACULTY: [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Students", path: "/faculty/students", icon: GraduationCap },
    { name: "Applications", path: "/faculty/applications", icon: ClipboardList },
  ],
  ADMIN: [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Verification", path: "/admin/verification", icon: ShieldCheck },
  ],
};

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = getStoredAuth();

  if (!user) {
    return null;
  }

  const links = roleLinks[user.role] || [{ name: "Dashboard", path: "/dashboard", icon: LayoutDashboard }];

  return (
    <aside
      className={cn(
        "border-b border-slate-300/15 bg-background/58 backdrop-blur-2xl transition-all duration-300 lg:min-h-[calc(100vh-69px)] lg:shrink-0 lg:border-b-0 lg:border-r",
        collapsed ? "lg:w-24" : "lg:w-72"
      )}
    >
      <nav
        aria-label="Workspace navigation"
        className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-4 sm:px-6 lg:sticky lg:top-[69px] lg:flex-col lg:px-4"
      >
        <div className="hidden lg:block">
          <div className={cn("glass-panel mb-3 flex items-center gap-3 rounded-xl p-3", collapsed && "justify-center")}>
            <Avatar name={user.name} size="sm" />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-950">{user.name}</p>
                <Badge tone="secondary" className="mt-1 px-2 py-0.5 text-[10px]">
                  {user.role}
                </Badge>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((current) => !current)}
            className="mb-3 hidden w-full items-center justify-center rounded-xl border border-slate-300/18 bg-slate-100/60 py-2 text-slate-500 shadow-sm transition hover:border-highlight/45 hover:bg-slate-100/80 hover:text-slate-950 lg:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            className={({ isActive }) =>
              cn(
                "group relative inline-flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3 py-3 text-sm font-semibold transition",
                isActive
                  ? "bg-slate-100/80 text-slate-950 shadow-cyan ring-1 ring-slate-300/25"
                  : "text-slate-500 hover:bg-slate-100/60 hover:text-slate-950 hover:shadow-sm",
                collapsed && "lg:justify-center"
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <>
                    <motion.span
                      layoutId="sidebar-active-rail"
                      className="absolute left-0 top-1/2 hidden h-7 w-1 -translate-y-1/2 rounded-r-full bg-highlight lg:block"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                    <motion.span
                      layoutId="sidebar-active-glow"
                      className="absolute inset-0 -z-10 rounded-xl bg-slate-100/60"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  </>
                )}
                <link.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span>{link.name}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
