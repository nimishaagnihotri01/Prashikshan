import { useEffect, useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  Clock3,
  FileText,
  RotateCcw,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import DataTable from "../components/DataTable.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  PageShell,
  StatCard,
  VerificationBadge,
} from "../components/ui.jsx";

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/$/, "");

const assetUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${apiBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;
};

const statusOptions = [
  { value: "all", label: "All statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
];

const roleOptions = [
  { value: "all", label: "All roles" },
  { value: "STUDENT", label: "Students" },
  { value: "COMPANY", label: "Companies" },
  { value: "FACULTY", label: "Faculties" },
  { value: "ADMIN", label: "Admins" },
];

function DocumentLinks({ profile }) {
  const documents = [
    ["Certificate", profile?.registrationCertificate],
    ["Logo", profile?.companyLogo],
    ["Faculty ID", profile?.facultyIdCard],
    ["Appointment", profile?.appointmentLetter],
    ["College ID", profile?.collegeIdCard],
    ["Resume", profile?.resume],
  ].filter(([, href]) => href);

  if (documents.length === 0) {
    return <span className="text-slate-400">No documents</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {documents.map(([label, href]) => (
        <a
          key={`${label}-${href}`}
          href={assetUrl(href)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full bg-slate-100/70 px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-300/20 transition hover:text-highlight"
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          {label}
        </a>
      ))}
    </div>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [queue, setQueue] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");

  const loadAdminData = async () => {
    const [statsResponse, usersResponse, queueResponse] = await Promise.all([
      api.get("/api/admin/stats"),
      api.get("/api/admin/users"),
      api.get("/api/admin/verification-queue"),
    ]);

    setStats(statsResponse.data.stats || null);
    setUsers(usersResponse.data.users || []);
    setQueue(queueResponse.data.requests || []);
  };

  useEffect(() => {
    loadAdminData()
      .catch((requestError) => {
        setError(requestError.response?.data?.message || "Unable to load admin dashboard.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase();

    return users.filter((user) => {
      const profile = user.profile || {};
      const matchesSearch = [
        user.name,
        user.email,
        user.role,
        user.verificationStatus,
        profile.companyName,
        profile.college,
        profile.department,
        profile.industry,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      return (
        matchesSearch &&
        (role === "all" || user.role === role) &&
        (status === "all" || user.verificationStatus === status)
      );
    });
  }, [role, search, status, users]);

  const pendingCompanies = useMemo(
    () => queue.filter((user) => user.role === "COMPANY"),
    [queue]
  );

  const updateVerification = async (user, action) => {
    const needsReason = ["REJECT", "SUSPEND", "REQUEST_MORE_INFO", "REVOKE"].includes(action);
    const reason = needsReason
      ? window.prompt(
          action === "REQUEST_MORE_INFO"
            ? "What information should this user provide?"
            : "Add a reason for this action"
        )
      : "";

    if (needsReason && reason === null) {
      return;
    }

    setIsUpdating(`${user._id}-${action}`);
    setMessage("");
    setError("");

    try {
      const response = await api.patch(`/api/admin/users/${user._id}/verification`, {
        action,
        reason: reason || "",
      });
      setMessage(response.data.message || "Verification status updated");
      await loadAdminData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update verification status.");
    } finally {
      setIsUpdating("");
    }
  };

  const actionButtons = (user) => (
    <div className="flex flex-wrap gap-2">
      {user.role !== "COMPANY" ? (
        <span className="text-sm text-slate-400">
          {user.role === "FACULTY"
            ? "Managed by company verification"
            : user.role === "STUDENT"
              ? "Managed by faculty verification"
              : "No verification actions"}
        </span>
      ) : (
        <>
      {user.verificationStatus !== "VERIFIED" && (
        <Button type="button" size="sm" variant="success" icon={CheckCircle2} onClick={() => updateVerification(user, "APPROVE")} disabled={Boolean(isUpdating)}>
          Approve
        </Button>
      )}
      {user.verificationStatus !== "REJECTED" && (
        <Button type="button" size="sm" variant="danger" icon={XCircle} onClick={() => updateVerification(user, "REJECT")} disabled={Boolean(isUpdating)}>
          Reject
        </Button>
      )}
      <Button type="button" size="sm" variant="outline" icon={FileText} onClick={() => updateVerification(user, "REQUEST_MORE_INFO")} disabled={Boolean(isUpdating)}>
        More Info
      </Button>
      {user.verificationStatus !== "SUSPENDED" && (
        <Button type="button" size="sm" variant="outline" icon={Ban} onClick={() => updateVerification(user, "SUSPEND")} disabled={Boolean(isUpdating)}>
          Suspend
        </Button>
      )}
      {user.verificationStatus === "VERIFIED" && (
        <Button type="button" size="sm" variant="outline" icon={RotateCcw} onClick={() => updateVerification(user, "REVOKE")} disabled={Boolean(isUpdating)}>
          Revoke
        </Button>
      )}
      {user.verificationStatus === "SUSPENDED" && (
        <Button type="button" size="sm" variant="secondary" icon={RotateCcw} onClick={() => updateVerification(user, "RESTORE")} disabled={Boolean(isUpdating)}>
          Restore
        </Button>
      )}
        </>
      )}
    </div>
  );

  const companyOnlyActionButtons = (user) => (
    <div className="flex flex-wrap gap-2">
      {user.verificationStatus !== "VERIFIED" && (
        <Button type="button" size="sm" variant="success" icon={CheckCircle2} onClick={() => updateVerification(user, "APPROVE")} disabled={Boolean(isUpdating)}>
          Approve
        </Button>
      )}
      {user.verificationStatus !== "REJECTED" && (
        <Button type="button" size="sm" variant="danger" icon={XCircle} onClick={() => updateVerification(user, "REJECT")} disabled={Boolean(isUpdating)}>
          Reject
        </Button>
      )}
        <Button type="button" size="sm" variant="outline" icon={FileText} onClick={() => updateVerification(user, "REQUEST_MORE_INFO")} disabled={Boolean(isUpdating)}>
          More Info
        </Button>
      {user.verificationStatus !== "SUSPENDED" && (
        <Button type="button" size="sm" variant="outline" icon={Ban} onClick={() => updateVerification(user, "SUSPEND")} disabled={Boolean(isUpdating)}>
          Suspend
        </Button>
      )}
      {user.verificationStatus === "VERIFIED" && (
        <Button type="button" size="sm" variant="outline" icon={RotateCcw} onClick={() => updateVerification(user, "REVOKE")} disabled={Boolean(isUpdating)}>
          Revoke
        </Button>
      )}
      {user.verificationStatus === "SUSPENDED" && (
        <Button type="button" size="sm" variant="secondary" icon={RotateCcw} onClick={() => updateVerification(user, "RESTORE")} disabled={Boolean(isUpdating)}>
          Restore
        </Button>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <PageShell>
        <LoadingSpinner label="Loading admin dashboard..." />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Admin"
        title="Trust & Verification"
        description="Review accounts, verify organizations, manage company suspensions, and monitor platform trust health."
      />

      {message && <Alert>{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Users" value={stats?.users || 0} helper="Registered accounts" icon={UserRound} />
        <StatCard title="Pending" value={stats?.verificationStatuses?.PENDING || 0} helper="Awaiting action" icon={Clock3} tone="warning" />
        <StatCard title="Verified" value={stats?.verificationStatuses?.VERIFIED || 0} helper="Trusted participants" icon={ShieldCheck} tone="success" />
        <StatCard title="Suspended" value={stats?.verificationStatuses?.SUSPENDED || 0} helper="Access blocked" icon={Ban} tone="danger" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card hover={false}>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Pending Companies</h2>
              <p className="mt-1 text-sm text-slate-500">Organizations waiting for administrator approval.</p>
            </div>
            <Badge tone="warning">{pendingCompanies.length}</Badge>
          </div>
          <div className="grid gap-4">
            {pendingCompanies.length === 0 ? (
              <EmptyState title="No pending companies" message="Company verification requests will appear here." />
            ) : (
              pendingCompanies.slice(0, 4).map((company) => (
                <div key={company._id} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-bold text-slate-950">{company.profile?.companyName || company.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{company.profile?.industry || company.email}</p>
                    </div>
                    <VerificationBadge role={company.role} status={company.verificationStatus} verifiedBy={company.verifiedBy} verifiedAt={company.verifiedAt} />
                  </div>
                  <div className="mt-3">
                    <DocumentLinks profile={company.profile} />
                  </div>
                  <div className="mt-4">{companyOnlyActionButtons(company)}</div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card hover={false}>
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Verification Ownership</h2>
              <p className="mt-1 text-sm text-slate-500">Admin verifies companies. Verified companies verify faculty. Faculty verify students from their college.</p>
            </div>
            <Badge tone="primary">Role scoped</Badge>
          </div>
          <div className="grid gap-3 text-sm text-slate-600">
            <p className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">Faculty verification requests are handled from verified company dashboards.</p>
            <p className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">Student verification requests are handled from faculty student dashboards.</p>
          </div>
        </Card>
      </div>

      <div className="mt-6">
        <DataTable
          rows={filteredUsers}
          search={search}
          setSearch={setSearch}
          searchPlaceholder="Search users, colleges, companies"
          filters={[
            { label: "Role", value: role, onChange: setRole, options: roleOptions },
            { label: "Status", value: status, onChange: setStatus, options: statusOptions },
          ]}
          emptyState={<EmptyState title="No users found" message="Try changing filters or search terms." />}
          columns={[
            {
              key: "user",
              header: "User",
              sortValue: (user) => user.name,
              render: (user) => (
                <div className="flex items-center gap-3">
                  <Avatar name={user.name} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-950">{user.name}</p>
                    <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                  </div>
                </div>
              ),
            },
            {
              key: "role",
              header: "Role",
              sortValue: (user) => user.role,
              render: (user) => <Badge tone={user.role === "COMPANY" ? "accent" : user.role === "FACULTY" ? "secondary" : "primary"}>{user.role}</Badge>,
            },
            {
              key: "status",
              header: "Verification",
              sortValue: (user) => user.verificationStatus,
              render: (user) => (
                <div>
                  <VerificationBadge
                    role={user.role}
                    status={user.verificationStatus}
                    verifiedCollege={user.profile?.verifiedCollege}
                    verifiedBy={user.verifiedBy}
                    verifiedAt={user.verifiedAt}
                  />
                  {user.verificationRemarks && (
                    <p className="mt-2 text-xs leading-5 text-slate-500">{user.verificationRemarks}</p>
                  )}
                </div>
              ),
            },
            {
              key: "profile",
              header: "Profile",
              sortValue: (user) => user.profile?.companyName || user.profile?.college || "",
              render: (user) => (
                <div>
                  <p className="font-semibold text-slate-700">
                    {user.profile?.companyName || user.profile?.college || user.profile?.department || "Not added"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {user.profile?.industry || user.profile?.department || user.profile?.semester || ""}
                  </p>
                </div>
              ),
            },
            {
              key: "documents",
              header: "Documents",
              sortValue: (user) => user.profile?.documents?.length || 0,
              render: (user) => <DocumentLinks profile={user.profile} />,
            },
            {
              key: "actions",
              header: "Actions",
              sortValue: (user) => user.verificationStatus,
              render: actionButtons,
            },
          ]}
        />
      </div>
    </PageShell>
  );
}

export default AdminDashboard;
