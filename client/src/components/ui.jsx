/* eslint-disable react-refresh/only-export-components */
import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileDown,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";

export const cn = (...classes) => classes.filter(Boolean).join(" ");

export const pageMotion = {
  initial: { opacity: 0, y: 12, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: 12, filter: "blur(4px)" },
  transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
};

const buttonVariants = {
  primary:
    "bg-brand-gradient text-white shadow-glow ring-1 ring-white/15 hover:brightness-110 hover:shadow-[0_22px_70px_rgba(139,92,246,0.36)]",
  secondary:
    "bg-gradient-to-r from-secondary to-accent text-white shadow-cyan ring-1 ring-white/15 hover:brightness-110 hover:shadow-[0_22px_70px_rgba(20,184,166,0.28)]",
  outline:
    "border border-slate-300/25 bg-slate-100/70 text-slate-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-highlight/55 hover:bg-slate-200/80 hover:text-slate-950 hover:shadow-cyan",
  danger: "bg-danger text-white shadow-lg shadow-rose-500/25 ring-1 ring-white/15 hover:bg-rose-500",
  success: "bg-success text-white shadow-lg shadow-green-500/25 ring-1 ring-white/15 hover:bg-green-500",
  ghost: "bg-transparent text-slate-600 hover:bg-slate-100/70 hover:text-slate-950",
};

export function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  className = "",
  icon: Icon,
  children,
  ...props
}) {
  const sizes = {
    sm: "h-9 px-3 text-sm",
    md: "h-11 px-4 text-sm",
    lg: "h-12 px-5 text-base",
    icon: "h-10 w-10 p-0",
  };

  return (
    <motion.div
      whileHover={{ scale: 1.025, y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      className={cn("inline-flex", className.includes("w-full") && "w-full")}
    >
      <Component
        className={cn(
          "btn-ripple inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
          buttonVariants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
        {children}
      </Component>
    </motion.div>
  );
}

export function Card({ children, className = "", hover = true }) {
  return (
    <motion.div
      whileHover={hover ? { y: -3, scale: 1.002 } : undefined}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={cn("glass-panel tilt-card rounded-xl p-6 text-slate-700", className)}
    >
      {children}
    </motion.div>
  );
}

const badgeStyles = {
  default: "bg-slate-100/70 text-slate-700 ring-slate-300/25",
  primary: "bg-violet-500/16 text-violet-100 ring-violet-300/30",
  secondary: "bg-blue-500/16 text-blue-100 ring-blue-300/30",
  accent: "bg-teal-400/16 text-teal-100 ring-teal-300/30",
  success: "bg-green-400/16 text-green-100 ring-green-300/30",
  warning: "bg-amber-400/18 text-amber-100 ring-amber-300/35",
  danger: "bg-rose-400/16 text-rose-100 ring-rose-300/30",
};

export function Badge({ children, tone = "default", className = "" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold leading-5 ring-1 backdrop-blur-xl",
        badgeStyles[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const normalized = String(status || "Applied");
  const upper = normalized.toUpperCase();
  const tone =
    ["SELECTED", "APPROVED", "OFFER ACCEPTED", "INTERNSHIP STARTED", "INTERNSHIP COMPLETED"].includes(upper)
      ? "success"
      : ["REJECTED", "WITHDRAWN", "SUSPENDED"].includes(upper)
        ? "danger"
        : "warning";

  return <Badge tone={tone}>{normalized}</Badge>;
}

export function VerificationBadge({ role, status, verifiedCollege, verifiedBy, verifiedAt, className = "" }) {
  const normalized = String(status || "PENDING").toUpperCase();
  const userRole = String(role || "").toUpperCase();

  const config = {
    VERIFIED: {
      tone: "success",
      Icon: ShieldCheck,
      label:
        userRole === "COMPANY"
          ? "Verified Company"
          : userRole === "FACULTY"
            ? "Verified Faculty"
            : verifiedCollege
              ? `Verified Student - ${verifiedCollege}`
              : "Verified Student",
    },
    REJECTED: {
      tone: "danger",
      Icon: XCircle,
      label: "Rejected",
    },
    SUSPENDED: {
      tone: "danger",
      Icon: Ban,
      label: "Suspended",
    },
    PENDING: {
      tone: "warning",
      Icon: Clock3,
      label: userRole === "STUDENT" ? "Public Student" : "Pending Verification",
    },
  }[normalized] || {
    tone: "default",
    Icon: Clock3,
    label: normalized,
  };

  const Icon = config.Icon;
  const tooltip =
    normalized === "VERIFIED"
      ? `Verified by ${verifiedBy?.name || verifiedBy || "authorized reviewer"}${verifiedAt ? ` on ${new Date(verifiedAt).toLocaleDateString()}` : ""}`
      : `Verification status: ${config.label}`;

  return (
    <Badge tone={config.tone} className={cn("gap-1.5", className)} title={tooltip}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {config.label}
    </Badge>
  );
}

export function Alert({ type = "info", children, className = "" }) {
  const isError = type === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div
      className={cn(
        "mb-6 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-soft backdrop-blur-xl",
        isError
          ? "border-rose-300/30 bg-rose-500/14 text-rose-50"
          : "border-green-300/30 bg-green-500/14 text-green-50",
        className
      )}
      role={isError ? "alert" : "status"}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}

export function PageShell({ children, className = "" }) {
  return (
    <motion.section
      {...pageMotion}
      className={cn("mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10", className)}
    >
      {children}
    </motion.section>
  );
}

export function Avatar({ name = "User", size = "md", className = "" }) {
  const sizes = {
    sm: "h-9 w-9 text-sm",
    md: "h-12 w-12 text-base",
    lg: "h-20 w-20 text-2xl",
  };
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-2xl bg-brand-gradient font-bold text-white shadow-glow ring-1 ring-white/20",
        sizes[size],
        className
      )}
      aria-label={name}
    >
      {initials || "P"}
    </span>
  );
}

export function StatCard({ title, value, helper, icon: Icon = Sparkles, tone = "primary" }) {
  const tones = {
    primary: "from-indigo-500 to-violet-500",
    accent: "from-cyan-500 to-blue-500",
    success: "from-emerald-500 to-green-500",
    warning: "from-amber-500 to-orange-500",
    danger: "from-red-500 to-rose-500",
  };

  return (
    <Card className="relative overflow-hidden">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-violet-500/18 blur-2xl" />
      <div className="absolute -left-10 bottom-0 h-24 w-24 rounded-full bg-teal-400/10 blur-2xl" />
      <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/24 to-transparent" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
          {helper && <p className="mt-2 text-sm text-slate-500">{helper}</p>}
        </div>
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg", tones[tone])}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  );
}

export function Field({ label, icon: Icon, className = "", children }) {
  return (
    <label className={cn("group block", className)}>
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      <span className="relative block">
        {Icon && (
          <Icon
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition group-focus-within:text-highlight"
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-slate-300/20 bg-slate-50/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none backdrop-blur-xl transition placeholder:text-slate-500 hover:border-slate-300/35 focus:border-highlight/70 focus:bg-slate-100/90 focus:ring-4 focus:ring-sky-400/18 disabled:bg-slate-100/35 disabled:text-slate-500";

export const chartTooltipStyle = {
  background: "rgba(15, 23, 42, 0.96)",
  border: "1px solid rgba(148,163,184,0.22)",
  borderRadius: "12px",
  boxShadow: "0 20px 70px rgba(0,0,0,0.38)",
  color: "#F8FAFC",
  backdropFilter: "blur(18px)",
};

export function SearchBar({ value, onChange, placeholder = "Search", className = "" }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(inputClass, "pl-11")}
        aria-label={placeholder}
      />
    </div>
  );
}

export function SelectControl({ value, onChange, options, label }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClass, "appearance-none pr-10")}
        aria-label={label}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

export function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="grid gap-4">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="glass-panel rounded-2xl p-5">
          <div className="skeleton h-4 w-1/3 rounded-full" />
          <div className="skeleton mt-4 h-8 w-2/3 rounded-full" />
          <div className="skeleton mt-4 h-4 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function ProgressBar({ value, tone = "primary" }) {
  const width = `${Math.max(0, Math.min(100, value))}%`;
  const tones = {
    primary: "bg-primary",
    accent: "bg-accent",
    success: "bg-success",
    warning: "bg-warning",
    danger: "bg-danger",
  };

  return (
    <div className="h-2 overflow-hidden rounded-full bg-slate-200/30">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className={cn("h-full rounded-full", tones[tone])}
      />
    </div>
  );
}

export const applicationStatusOptions = [
  { value: "all", label: "All statuses" },
  { value: "Applied", label: "Applied" },
  { value: "Under Review", label: "Under Review" },
  { value: "Shortlisted", label: "Shortlisted" },
  { value: "Interview Scheduled", label: "Interview Scheduled" },
  { value: "Interview Completed", label: "Interview Completed" },
  { value: "Selected", label: "Selected" },
  { value: "Offer Sent", label: "Offer Sent" },
  { value: "Offer Accepted", label: "Offer Accepted" },
  { value: "Internship Started", label: "Internship Started" },
  { value: "Mid Evaluation", label: "Mid Evaluation" },
  { value: "Internship Completed", label: "Internship Completed" },
  { value: "Rejected", label: "Rejected" },
  { value: "Withdrawn", label: "Withdrawn" },
];

export function ActivityTimeline({ activities = [], emptyMessage = "No timeline activity yet." }) {
  if (!activities.length) {
    return <p className="text-sm text-slate-500">{emptyMessage}</p>;
  }

  return (
    <div className="space-y-3">
      {activities.slice().reverse().map((activity) => (
        <div key={activity._id || `${activity.title}-${activity.createdAt}`} className="flex gap-3">
          <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-highlight shadow-cyan" />
          <div className="min-w-0 flex-1 border-b border-slate-300/15 pb-3 last:border-b-0">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-semibold text-slate-950">{activity.title}</p>
              <span className="text-xs font-semibold text-slate-500">
                {activity.createdAt ? new Date(activity.createdAt).toLocaleString() : ""}
              </span>
            </div>
            {activity.description && <p className="mt-1 text-sm leading-6 text-slate-600">{activity.description}</p>}
            {activity.performedBy?.name && (
              <p className="mt-1 text-xs font-semibold text-slate-500">By {activity.performedBy.name}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ReportDownload({ application, className = "" }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState("");

  if (!application?.completionReport?.generated) {
    return <span className={cn("text-sm text-slate-400", className)}>Report pending</span>;
  }

  const downloadReport = async () => {
    setError("");
    setIsDownloading(true);

    try {
      const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");
      const token = localStorage.getItem("token");
      const response = await window.fetch(`${apiBaseUrl}/api/applications/${application._id}/report/download`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        let message = "Unable to download report.";

        try {
          const body = await response.json();
          message = body.message || message;
        } catch {
          // Keep the generic message if the server returned a non-JSON error.
        }

        setError(message);
        return;
      }

      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${application.completionReport.reportNumber || "internship-report"}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
    } catch {
      setError("Unable to download report.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={downloadReport}
        disabled={isDownloading}
        className={cn("inline-flex items-center gap-2 rounded-xl border border-slate-300/20 bg-slate-100/70 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-highlight/50 hover:text-highlight disabled:cursor-not-allowed disabled:opacity-60", className)}
        title={application.completionReport.reportNumber || "Download report"}
      >
        <FileDown className="h-4 w-4" aria-hidden="true" />
        {isDownloading ? "Downloading..." : "Report"}
      </button>
      {error && <span className="text-xs font-medium text-rose-300" role="alert">{error}</span>}
    </span>
  );
}
