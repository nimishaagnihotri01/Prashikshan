import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  GraduationCap,
  Network,
  Quote,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Badge, Button, Card, PageShell, ProgressBar } from "../components/ui.jsx";

const features = [
  {
    title: "Role-based workspaces",
    description: "Students, companies, and faculty each get focused dashboards for their daily workflow.",
    icon: ShieldCheck,
  },
  {
    title: "Internship pipeline",
    description: "Browse opportunities, post openings, and track applications from one connected platform.",
    icon: BriefcaseBusiness,
  },
  {
    title: "Faculty oversight",
    description: "Monitor student profiles, application movement, and industry participation with clarity.",
    icon: Network,
  },
];

const stats = [
  { label: "Partner-ready flows", value: "3" },
  { label: "Role dashboards", value: "100%" },
  { label: "Application tracking", value: "Live" },
  { label: "Profile readiness", value: "8+" },
];

const testimonials = [
  {
    quote: "A clean bridge between classrooms and real opportunities. The role separation makes demos instantly understandable.",
    name: "Placement Coordinator",
    role: "Faculty Review",
  },
  {
    quote: "The experience feels structured and credible. Students can see exactly what to update before applying.",
    name: "Industry Mentor",
    role: "Company Partner",
  },
  {
    quote: "It turns internship tracking into a product experience rather than a spreadsheet exercise.",
    name: "Final Year Student",
    role: "Student User",
  },
];

const timeline = [
  ["01", "Build readiness", "Students complete skills, links, and academic profile data."],
  ["02", "Match opportunities", "Companies publish roles with clear expectations and requirements."],
  ["03", "Track outcomes", "Faculty teams monitor applications, status, and participation trends."],
];

const faqs = [
  {
    question: "Who can use Prashikshan?",
    answer: "Students, company partners, and faculty users all have dedicated role-based areas.",
  },
  {
    question: "Does this change backend behavior?",
    answer: "No. The interface uses the same APIs, authentication, JWT storage, and data payloads.",
  },
  {
    question: "Can students apply directly?",
    answer: "Yes. Logged-in student users can open an internship detail page and submit an application.",
  },
];

function Home() {
  return (
    <div className="bg-premium-radial">
      <PageShell className="pb-0">
        <section className="grid min-h-[calc(100vh-130px)] items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            <Badge tone="primary" className="gap-2">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Academia Industry Interface Platform
            </Badge>
            <h1 className="mt-6 max-w-4xl text-5xl font-extrabold tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Prashikshan
            </h1>
            <p className="mt-5 max-w-2xl text-xl font-medium leading-8 text-slate-700">
              A premium SaaS workspace for internships, student readiness, company hiring, and faculty oversight.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button as={Link} to="/register" size="lg" icon={ArrowRight}>
                Get Started
              </Button>
              <Button as={Link} to="/internships" size="lg" variant="outline" icon={BriefcaseBusiness}>
                Browse Internships
              </Button>
            </div>
            <div className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4 shadow-soft backdrop-blur-xl">
                  <p className="text-2xl font-bold text-slate-950">{stat.value}</p>
                  <p className="mt-1 text-xs font-medium text-slate-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-5 rounded-2xl bg-brand-gradient opacity-20 blur-3xl" />
            <div className="glass-panel relative overflow-hidden rounded-xl p-5">
              <div className="rounded-xl border border-slate-300/15 bg-slate-100/80 p-5 text-white shadow-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-300">Platform Command Center</p>
                    <h2 className="mt-1 text-2xl font-bold">Industry readiness</h2>
                  </div>
                  <Badge tone="accent">Live</Badge>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "Students", icon: GraduationCap, value: "Ready" },
                    { label: "Companies", icon: Building2, value: "Hiring" },
                    { label: "Faculty", icon: TrendingUp, value: "Tracking" },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-200/40 p-4">
                      <item.icon className="h-5 w-5 text-highlight" aria-hidden="true" />
                      <p className="mt-4 text-sm text-slate-300">{item.label}</p>
                      <p className="font-semibold">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-slate-300/15 bg-slate-200/45 p-5 text-slate-950 backdrop-blur-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-500">Application pipeline</p>
                      <p className="mt-1 text-2xl font-bold">68% complete</p>
                    </div>
                    <span className="rounded-xl bg-slate-100/60 p-3 text-highlight">
                      <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-5">
                    <ProgressBar value={68} tone="primary" />
                  </div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    {["Profile", "Apply", "Review"].map((step, index) => (
                      <div key={step} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-3">
                        <p className="text-xs font-semibold text-slate-400">0{index + 1}</p>
                        <p className="mt-1 text-sm font-semibold">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      </PageShell>

      <PageShell>
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title}>
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-cyan-200 ring-1 ring-white/10">
                <feature.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-bold text-slate-950">{feature.title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{feature.description}</p>
            </Card>
          ))}
        </div>
      </PageShell>

      <PageShell>
        <div className="mb-8 max-w-2xl">
          <Badge tone="secondary">Trusted flow</Badge>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Built for a final-year major project demonstration.
          </h2>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((item) => (
            <Card key={item.name}>
              <Quote className="h-7 w-7 text-highlight" aria-hidden="true" />
              <p className="mt-5 leading-7 text-slate-700">{item.quote}</p>
              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="font-semibold text-slate-950">{item.name}</p>
                <p className="text-sm text-slate-500">{item.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </PageShell>

      <PageShell>
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Badge tone="accent">Timeline</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
              From profile to placement momentum.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              Every role sees a focused workflow while the platform keeps the whole internship lifecycle connected.
            </p>
          </div>
          <div className="grid gap-4">
            {timeline.map(([step, title, description]) => (
              <Card key={step} hover={false} className="relative overflow-hidden p-5">
                <div className="absolute left-10 top-16 hidden h-full w-px bg-gradient-to-b from-accent/70 to-transparent sm:block" />
                <div className="relative flex gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-sm font-bold text-white shadow-glow">
                    {step}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-slate-950">{title}</h3>
                    <p className="mt-2 leading-7 text-slate-600">{description}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </PageShell>

      <PageShell>
        <Card hover={false} className="relative overflow-hidden p-8 sm:p-10">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 h-64 w-64 rounded-full bg-violet-500/25 blur-3xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <Badge tone="primary">Launch ready</Badge>
              <h2 className="mt-4 max-w-2xl text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Give every internship workflow a premium command center.
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-slate-600">
                Explore roles, register your account, and move through the same product-grade interface across every role.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
              <Button as={Link} to="/register" size="lg" icon={ArrowRight}>
                Create Account
              </Button>
              <Button as={Link} to="/internships" size="lg" variant="outline" icon={BriefcaseBusiness}>
                View Roles
              </Button>
            </div>
          </div>
        </Card>
      </PageShell>

      <PageShell>
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Badge tone="accent">FAQ</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
              Clear, demo-friendly answers.
            </h2>
          </div>
          <div className="grid gap-4">
            {faqs.map((faq) => (
              <Card key={faq.question} hover={false} className="p-5">
                <h3 className="font-semibold text-slate-950">{faq.question}</h3>
                <p className="mt-2 leading-7 text-slate-600">{faq.answer}</p>
              </Card>
            ))}
          </div>
        </div>
      </PageShell>
    </div>
  );
}

export default Home;
