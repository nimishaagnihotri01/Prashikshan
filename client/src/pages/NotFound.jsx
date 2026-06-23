import { Link } from "react-router-dom";

// NotFound is shown when the user visits a route that does not exist.
function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">404</p>
      <h1 className="mt-3 text-4xl font-bold text-secondary">Page not found</h1>
      <p className="mt-4 text-slate-600">
        The page you are looking for does not exist in the current project foundation.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        Back to Home
      </Link>
    </section>
  );
}

export default NotFound;
