import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { clearStoredAuth, getStoredAuth } from "../utils/auth.js";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Internships", path: "/internships" },
];

// Navbar is responsive and works on both desktop and mobile screens.
function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  useLocation();
  const navigate = useNavigate();
  const { user } = getStoredAuth();

  const authLinks = user
    ? [{ name: "Dashboard", path: "/dashboard" }]
    : [
        { name: "Login", path: "/login" },
        { name: "Register", path: "/register" },
      ];

  const studentLinks =
    user?.role === "STUDENT"
      ? [
          { name: "Profile", path: "/profile" },
          { name: "My Applications", path: "/my-applications" },
        ]
      : [];

  const companyLinks =
    user?.role === "COMPANY"
      ? [
          { name: "Manage Internships", path: "/company/internships" },
          { name: "Applicants", path: "/company/applicants" },
        ]
      : [];

  const facultyLinks =
    user?.role === "FACULTY"
      ? [
          { name: "Students", path: "/faculty/students" },
          { name: "Applications", path: "/faculty/applications" },
        ]
      : [];

  const visibleLinks = [
    ...navLinks,
    ...studentLinks,
    ...companyLinks,
    ...facultyLinks,
    ...authLinks,
  ];

  const handleLogout = () => {
    clearStoredAuth();
    setIsOpen(false);
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-primary text-white"
        : "text-slate-700 hover:bg-slate-100 hover:text-primary"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3" onClick={() => setIsOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-lg font-bold text-white">
            P
          </span>
          <span className="text-lg font-bold tracking-tight text-secondary">
            Prashikshan
          </span>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {visibleLinks.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === "/"}
              className={linkClass}
            >
              {link.name}
            </NavLink>
          ))}
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-primary hover:text-primary"
            >
              Logout
            </button>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md border border-slate-300 p-2 text-slate-700 md:hidden"
          aria-label="Toggle navigation menu"
          onClick={() => setIsOpen((current) => !current)}
        >
          <span className="text-xl leading-none">{isOpen ? "x" : "="}</span>
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {visibleLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                className={linkClass}
                onClick={() => setIsOpen(false)}
              >
                {link.name}
              </NavLink>
            ))}
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:border-primary hover:text-primary"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
