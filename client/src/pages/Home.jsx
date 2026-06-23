import { Link } from "react-router-dom";

const highlights = [
  {
    title: "For Students",
    description:
      "Discover training opportunities, industry projects, and practical learning pathways.",
  },
  {
    title: "For Institutions",
    description:
      "Build stronger placement readiness through structured academia-industry programs.",
  },
  {
    title: "For Industry",
    description:
      "Connect with emerging talent and collaborate with academic partners at scale.",
  },
];

const steps = ["Register", "Create profiles", "Explore opportunities", "Collaborate"];

// Home is the landing page shown at the root route.
function Home() {
  return (
    <div className="bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-primary">
              Academia Industry Interface Platform
            </p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-secondary sm:text-5xl lg:text-6xl">
              Prashikshan connects learning with real industry outcomes.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              A clean foundation for managing students, institutions, and
              industry collaboration with role-based dashboards, internships,
              profiles, and application tracking.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/register"
                className="rounded-md bg-primary px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="rounded-md border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
              >
                Login
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-900 p-6 text-white shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Platform Status</p>
                <h2 className="text-2xl font-semibold">Foundation Ready</h2>
              </div>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-slate-950">
                MVP
              </span>
            </div>
            <div className="grid gap-4">
              {steps.map((step, index) => (
                <div
                  key={step}
                  className="flex items-center gap-4 rounded-md bg-white/10 p-4"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-sm font-bold text-primary">
                    {index + 1}
                  </span>
                  <span className="font-medium">{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-bold text-secondary">Built for collaboration</h2>
          <p className="mt-3 text-slate-600">
            This MVP brings authentication, role-based workspaces, student
            profiles, internships, applications, and faculty oversight together
            in one connected experience.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((item) => (
            <article
              key={item.title}
              className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-xl font-semibold text-secondary">{item.title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
