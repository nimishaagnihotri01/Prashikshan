import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { Button, Card, PageShell } from "../components/ui.jsx";

// NotFound is shown when the user visits a route that does not exist.
function NotFound() {
  return (
    <PageShell className="flex min-h-[60vh] items-center justify-center">
      <Card hover={false} className="relative max-w-2xl overflow-hidden p-10 text-center">
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/25 blur-3xl" />
        <div className="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-wide text-highlight">404</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950">Page not found</h1>
          <p className="mx-auto mt-4 max-w-md leading-7 text-slate-600">
            The page you are looking for is not available in this Prashikshan workspace.
          </p>
          <Button as={Link} to="/" className="mt-8" icon={Home}>
            Back to Home
          </Button>
        </div>
      </Card>
    </PageShell>
  );
}

export default NotFound;
