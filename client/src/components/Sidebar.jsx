import { NavLink } from "react-router-dom";
import { getStoredAuth } from "../utils/auth.js";

const roleLinks = {
  STUDENT: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Profile", path: "/profile" },
    { name: "Internships", path: "/internships" },
    { name: "My Applications", path: "/my-applications" },
  ],
  COMPANY: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Manage Internships", path: "/company/internships" },
    { name: "Applicants", path: "/company/applicants" },
  ],
  FACULTY: [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Students", path: "/faculty/students" },
    { name: "Applications", path: "/faculty/applications" },
  ],
};

// Sidebar shows role-specific navigation for authenticated users.
function Sidebar() {
  const { user } = getStoredAuth();

  if (!user) {
    return null;
  }

  const links = roleLinks[user.role] || [{ name: "Dashboard", path: "/dashboard" }];

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-primary text-white shadow-sm"
        : "text-slate-600 hover:bg-slate-100 hover:text-secondary"
    }`;

  return (
    <aside className="border-b border-slate-200 bg-white md:min-h-[calc(100vh-73px)] md:w-64 md:shrink-0 md:border-b-0 md:border-r">
      <nav
        aria-label="Workspace navigation"
        className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-4 sm:px-6 md:sticky md:top-[73px] md:flex-col md:px-4 lg:px-5"
      >
        <div className="hidden px-3 pb-3 md:block">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {user.role}
          </p>
          <p className="mt-1 truncate text-sm font-semibold text-secondary">
            {user.name}
          </p>
        </div>
        {links.map((link) => (
          <NavLink key={link.path} to={link.path} className={linkClass}>
            {link.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
