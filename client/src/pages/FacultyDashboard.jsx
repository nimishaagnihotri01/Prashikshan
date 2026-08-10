import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, BriefcaseBusiness, ClipboardList, Clock3, GraduationCap, ShieldCheck, UsersRound } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import {
  ActivityTimeline,
  Alert,
  Badge,
  Button,
  Card,
  PageShell,
  ReportDownload,
  StatCard,
  StatusBadge,
  VerificationBadge,
  chartTooltipStyle,
} from "../components/ui.jsx";

function FacultyDashboard() {
  const [students, setStudents] = useState([]);
  const [verificationStudents, setVerificationStudents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [progress, setProgress] = useState([]);
  const [internships, setInternships] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFacultyDashboard = async () => {
      try {
        const [studentsResponse, applicationsResponse, internshipsResponse, verificationResponse, progressResponse, notificationResponse] =
          await Promise.all([
            api.get("/api/faculty/students"),
            api.get("/api/faculty/applications"),
            api.get("/api/internships"),
            api.get("/api/faculty/verification/students"),
            api.get("/api/faculty/progress"),
            api.get("/api/notifications"),
          ]);

        setStudents(studentsResponse.data.students || []);
        setApplications(applicationsResponse.data.applications || []);
        setInternships(internshipsResponse.data.internships || []);
        setVerificationStudents(verificationResponse.data.students || []);
        setProgress(progressResponse.data.progress || []);
        setNotifications(notificationResponse.data.notifications || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            "Unable to load faculty dashboard."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadFacultyDashboard();
  }, []);

  const statusChart = useMemo(() => {
    const statuses = ["Applied", "Under Review", "Selected", "Internship Started", "Internship Completed", "Rejected"];
    return statuses.map((status) => ({
      status,
      total: applications.filter((application) => application.status === status).length,
    }));
  }, [applications]);

  const awaitingVerification = useMemo(
    () =>
      verificationStudents.filter(
        (student) => student.user?.verificationStatus !== "VERIFIED"
      ).length,
    [verificationStudents]
  );

  const verifiedStudents = useMemo(
    () =>
      verificationStudents.filter(
        (student) => student.user?.verificationStatus === "VERIFIED"
      ).length,
    [verificationStudents]
  );

  const recentActivity = useMemo(() => {
    if (notifications.length > 0) {
      return notifications.map((notification) => ({
        _id: notification._id,
        title: notification.title,
        description: `${notification.message || "Notification"} - ${new Date(notification.createdAt).toLocaleDateString()}`,
        status: notification.application?.status,
      }));
    }

    return applications.map((application) => ({
      _id: application._id,
      title: application.student?.name,
      description: `${application.internship?.title || "Internship"} at ${application.internship?.company || "Company"}`,
      status: application.status,
    }));
  }, [applications, notifications]);

  if (isLoading) {
    return (
      <PageShell>
        <LoadingSpinner label="Loading faculty dashboard..." />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Faculty"
        title="Faculty Dashboard"
        description="Monitor student participation, internship activity, and application status."
      />

      {error && <Alert type="error">{error}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Students" value={students.length} helper="Registered student users" icon={GraduationCap} />
        <StatCard title="Applications" value={applications.length} helper="Total internship applications" icon={ClipboardList} tone="accent" />
        <StatCard title="Internships" value={internships.length} helper="Active platform listings" icon={BriefcaseBusiness} tone="success" />
        <StatCard title="Awaiting" value={awaitingVerification} helper="Need verification" icon={Clock3} tone="warning" />
        <StatCard title="Verified" value={verifiedStudents} helper="Approved students" icon={ShieldCheck} tone="success" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card hover={false}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-950">Application status overview</h2>
            <Badge tone="primary">Live</Badge>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.10)" />
                <XAxis dataKey="status" tick={{ fill: "#94A3B8", fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Bar dataKey="total" fill="#7C3AED" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card hover={false}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-950">Recent activity</h2>
            <Badge tone="accent">Latest</Badge>
          </div>
          {recentActivity.length === 0 ? (
            <EmptyState title="No application activity" message="Student application activity will appear here." />
          ) : (
            <div className="space-y-4">
              {recentActivity.slice(0, 5).map((item) => (
                <div key={item._id} className="flex gap-4 border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-cyan-200 ring-1 ring-white/10">
                    <UsersRound className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-950">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      {item.description}
                    </p>
                    {item.status && (
                      <div className="mt-2">
                        <StatusBadge status={item.status} />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <Card hover={false} className="p-0">
          <div className="border-b border-slate-300/15 bg-slate-100/35 px-6 py-4">
            <h2 className="text-lg font-bold text-slate-950">Verified Student Internship Progress</h2>
            <p className="mt-1 text-sm text-slate-500">Current internship state for verified students in your institute.</p>
          </div>
          {progress.length === 0 ? (
            <div className="p-6">
              <EmptyState title="No verified student progress" message="Verified student internship progress will appear here." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-slate-100/90 text-slate-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Student</th>
                    <th className="px-5 py-3 font-semibold">Company</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Applied</th>
                    <th className="px-5 py-3 font-semibold">Latest</th>
                    <th className="px-5 py-3 font-semibold">Timeline</th>
                    <th className="px-5 py-3 font-semibold">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-300/12">
                  {progress.slice(0, 8).map((item) => (
                    <tr key={item._id} className="transition hover:bg-slate-100/45">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-950">{item.student?.name}</p>
                        <div className="mt-2">
                          <VerificationBadge role="STUDENT" status={item.student?.verificationStatus} />
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">{item.company || "No company yet"}</td>
                      <td className="px-5 py-4"><StatusBadge status={item.currentStatus} /></td>
                      <td className="px-5 py-4 text-slate-600">{item.appliedAt ? new Date(item.appliedAt).toLocaleDateString() : "Not applied"}</td>
                      <td className="px-5 py-4 text-slate-600">{item.latestUpdate ? new Date(item.latestUpdate).toLocaleString() : "No updates"}</td>
                      <td className="px-5 py-4"><div className="max-w-xs"><ActivityTimeline activities={item.timeline || []} /></div></td>
                      <td className="px-5 py-4"><ReportDownload application={item.application} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button as={Link} to="/faculty/students" icon={GraduationCap}>
          View Students
        </Button>
        <Button as={Link} to="/faculty/applications" variant="secondary" icon={BarChart3}>
          View Applications
        </Button>
      </div>
    </PageShell>
  );
}

export default FacultyDashboard;
