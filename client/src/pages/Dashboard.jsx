import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FileCheck2,
  LogOut,
  UserRound,
  XCircle,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import AdminDashboard from "./AdminDashboard.jsx";
import FacultyDashboard from "./FacultyDashboard.jsx";
import api from "../services/api.js";
import { clearStoredAuth, getStoredAuth } from "../utils/auth.js";
import { Alert, Badge, Button, Card, PageShell, ProgressBar, ReportDownload, StatCard, StatusBadge, VerificationBadge, chartTooltipStyle } from "../components/ui.jsx";

const countByStatuses = (applications, statuses) =>
  applications.filter((application) => statuses.includes(application.status)).length;

const statusColors = {
  PENDING: "#F59E0B",
  Applied: "#F59E0B",
  SELECTED: "#22C55E",
  Selected: "#22C55E",
  REJECTED: "#EF4444",
  Rejected: "#EF4444",
};

function ActivityList({ items, emptyTitle, emptyMessage }) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <Card hover={false}>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-950">Recent activity</h2>
        <Badge tone="accent">Latest</Badge>
      </div>
      <div className="space-y-4">
        {items.slice(0, 5).map((item) => (
          <div key={item._id} className="flex gap-4">
            <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cyan-200 ring-1 ring-white/10">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
              <p className="font-semibold text-slate-950">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-500">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [internships, setInternships] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [facultyRequests, setFacultyRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifyingFaculty, setIsVerifyingFaculty] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const { token, user: currentUser } = getStoredAuth();

    if (!token || !currentUser) {
      navigate("/login");
      return;
    }

    setUser(currentUser);

    const loadDashboard = async () => {
      try {
        if (currentUser.role === "STUDENT") {
          const [response, notificationResponse] = await Promise.all([
            api.get("/api/applications/my"),
            api.get("/api/notifications"),
          ]);
          setApplications(response.data.applications || []);
          setNotifications(notificationResponse.data.notifications || []);
        }

        if (currentUser.role === "COMPANY") {
          const [internshipResponse, applicantResponse, notificationResponse, facultyResponse] = await Promise.all([
            api.get("/api/company/internships"),
            api.get("/api/company/applicants"),
            api.get("/api/notifications"),
            api.get("/api/company/verification/faculty"),
          ]);

          setInternships(internshipResponse.data.internships || []);
          setApplicants(applicantResponse.data.applications || []);
          setNotifications(notificationResponse.data.notifications || []);
          setFacultyRequests(facultyResponse.data.requests || []);
        }
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load dashboard."
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (currentUser.role === "FACULTY") {
      setIsLoading(false);
      return;
    }

    loadDashboard();
  }, [navigate]);

  const handleLogout = () => {
    clearStoredAuth();
    navigate("/login");
  };

  const studentChart = useMemo(
    () => [
      { name: "Applied", value: countByStatuses(applications, ["PENDING", "Applied"]), color: statusColors.Applied },
      { name: "Selected", value: countByStatuses(applications, ["SELECTED", "Selected"]), color: statusColors.SELECTED },
      { name: "Rejected", value: countByStatuses(applications, ["REJECTED", "Rejected"]), color: statusColors.REJECTED },
    ],
    [applications]
  );

  const updateFacultyVerification = async (faculty, action) => {
    const remarks = action === "APPROVE" ? "" : window.prompt("Add remarks");

    if (action !== "APPROVE" && remarks === null) {
      return;
    }

    setMessage("");
    setError("");
    setIsVerifyingFaculty(`${faculty._id}-${action}`);

    try {
      const updateResponse = await api.patch(`/api/company/verification/faculty/${faculty._id}`, {
        action,
        remarks: remarks || "",
      });
      const response = await api.get("/api/company/verification/faculty");
      setFacultyRequests(response.data.requests || []);
      setMessage(updateResponse.data.message || "Faculty verification updated");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update faculty verification.");
    } finally {
      setIsVerifyingFaculty("");
    }
  };

  const applicantChart = useMemo(
    () =>
      internships.slice(0, 6).map((internship) => ({
        name: internship.title?.slice(0, 14) || "Role",
        applicants: applicants.filter((application) => application.internship?._id === internship._id).length,
      })),
    [applicants, internships]
  );

  if (!user || isLoading) {
    return (
      <PageShell>
        <LoadingSpinner label="Loading dashboard..." />
      </PageShell>
    );
  }

  if (user.role === "FACULTY") {
    return <FacultyDashboard />;
  }

  if (user.role === "ADMIN") {
    return <AdminDashboard />;
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow={user.role}
        title={`Welcome, ${user.name}`}
        description="Track activity, momentum, and next actions from one premium workspace."
        action={
          <Button type="button" onClick={handleLogout} variant="outline" icon={LogOut}>
            Logout
          </Button>
        }
      />

      {error && <Alert type="error">{error}</Alert>}
      {message && <Alert>{message}</Alert>}

      <div className="mb-6">
        <VerificationBadge role={user.role} status={user.verificationStatus} />
      </div>

      {user.role === "STUDENT" && (
        <div className="grid gap-6">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Applications" value={applications.length} helper="Total submitted" icon={FileCheck2} />
            <StatCard title="Applied" value={countByStatuses(applications, ["PENDING", "Applied"])} helper="Awaiting review" icon={Clock3} tone="warning" />
            <StatCard title="Selected" value={countByStatuses(applications, ["SELECTED", "Selected"])} helper="Positive outcomes" icon={CheckCircle2} tone="success" />
            <StatCard title="Rejected" value={countByStatuses(applications, ["REJECTED", "Rejected"])} helper="Closed decisions" icon={XCircle} tone="danger" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <Card hover={false}>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-950">Application mix</h2>
                <Badge tone="primary">Status</Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={studentChart} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>
                      {studentChart.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={chartTooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid gap-3">
                {studentChart.map((item) => (
                  <div key={item.name}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-semibold text-slate-700">{item.name}</span>
                      <span className="text-slate-500">{item.value}</span>
                    </div>
                    <ProgressBar value={applications.length ? (item.value / applications.length) * 100 : 0} tone={item.name === "Selected" ? "success" : item.name === "Rejected" ? "danger" : "warning"} />
                  </div>
                ))}
              </div>
            </Card>

            <ActivityList
              emptyTitle="No applications yet"
              emptyMessage="Browse internships and apply to start tracking progress here."
              items={(notifications.length ? notifications : applications).map((item) =>
                item.application
                  ? {
                      ...item,
                      title: item.title,
                      description: `${item.message} - ${new Date(item.createdAt).toLocaleDateString()}`,
                    }
                  : {
                      ...item,
                      title: item.internship?.title || "Internship application",
                      description: `${item.internship?.company || "Company"} - ${item.status} - ${new Date(item.appliedAt).toLocaleDateString()}`,
                    }
              )}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/profile" variant="outline" icon={UserRound}>
              Update Profile
            </Button>
            <Button as={Link} to="/internships" icon={BriefcaseBusiness}>
              Browse Internships
            </Button>
            <Button as={Link} to="/my-applications" variant="secondary" icon={FileCheck2}>
              View Applications
            </Button>
          </div>

          <Card hover={false} className="p-0">
            <div className="border-b border-white/10 bg-white/[0.03] px-6 py-4">
              <h2 className="text-lg font-bold text-slate-950">Recent applications</h2>
            </div>
            {applications.length === 0 ? (
              <div className="p-6">
                <EmptyState title="No applications yet" message="Apply to internships to populate this table." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="bg-slate-100/90 text-slate-600">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Internship</th>
                      <th className="px-6 py-3 font-semibold">Company</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold">Applied</th>
                      <th className="px-6 py-3 font-semibold">Report</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {applications.slice(0, 5).map((application) => (
                      <tr key={application._id} className="transition hover:bg-white/[0.06]">
                        <td className="px-6 py-4 font-semibold text-slate-950">{application.internship?.title}</td>
                        <td className="px-6 py-4 text-slate-600">{application.internship?.company}</td>
                        <td className="px-6 py-4"><StatusBadge status={application.status} /></td>
                        <td className="px-6 py-4 text-slate-600">{new Date(application.appliedAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4"><ReportDownload application={application} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {user.role === "COMPANY" && (
        <div className="grid gap-6">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard title="Internships" value={internships.length} helper="Created by your account" icon={BriefcaseBusiness} />
            <StatCard title="Applicants" value={applicants.length} helper="Across all listings" icon={UserRound} tone="accent" />
            <StatCard title="Active listings" value={internships.length} helper="Published opportunities" icon={BarChart3} tone="success" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <Card hover={false}>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-950">Applicants by listing</h2>
                <Badge tone="accent">Pipeline</Badge>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={applicantChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.10)" />
                    <XAxis dataKey="name" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Bar dataKey="applicants" fill="#06B6D4" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <ActivityList
              emptyTitle="No applicants yet"
              emptyMessage="Applications will appear here once students apply."
              items={(notifications.length ? notifications : applicants).map((item) =>
                item.application
                  ? {
                      ...item,
                      title: item.title,
                      description: `${item.message} - ${new Date(item.createdAt).toLocaleDateString()}`,
                    }
                  : {
                      ...item,
                      title: item.student?.name || "Student applicant",
                      description: `${item.internship?.title || "Internship"} - ${item.status} - ${new Date(item.appliedAt).toLocaleDateString()}`,
                    }
              )}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button as={Link} to="/company/internships" icon={BriefcaseBusiness}>
              Manage Internships
            </Button>
            <Button as={Link} to="/company/applicants" variant="secondary" icon={UserRound}>
              Review Applicants
            </Button>
          </div>

          <Card hover={false}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Faculty Verification Queue</h2>
                <p className="mt-1 text-sm text-slate-500">Review faculty accounts awaiting company verification.</p>
              </div>
              <Badge tone="warning">{facultyRequests.length}</Badge>
            </div>
            {facultyRequests.length === 0 ? (
              <EmptyState title="No faculty requests" message="Pending faculty verification requests will appear here." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {facultyRequests.slice(0, 4).map((faculty) => (
                  <div key={faculty._id} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-bold text-slate-950">{faculty.name}</p>
                        <p className="mt-1 text-sm text-slate-500">{faculty.profile?.college} - {faculty.profile?.department}</p>
                      </div>
                      <VerificationBadge
                        role="FACULTY"
                        status={faculty.verificationStatus}
                        verifiedBy={faculty.verifiedBy}
                        verifiedAt={faculty.verifiedAt}
                      />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button type="button" size="sm" variant="success" icon={CheckCircle2} onClick={() => updateFacultyVerification(faculty, "APPROVE")} disabled={Boolean(isVerifyingFaculty)}>
                        {isVerifyingFaculty === `${faculty._id}-APPROVE` ? "Approving..." : "Approve"}
                      </Button>
                      <Button type="button" size="sm" variant="danger" icon={XCircle} onClick={() => updateFacultyVerification(faculty, "REJECT")} disabled={Boolean(isVerifyingFaculty)}>
                        {isVerifyingFaculty === `${faculty._id}-REJECT` ? "Rejecting..." : "Reject"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </PageShell>
  );
}

export default Dashboard;
