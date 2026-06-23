import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardCard from "../components/DashboardCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import FacultyDashboard from "./FacultyDashboard.jsx";
import api from "../services/api.js";
import { clearStoredAuth, getStoredAuth } from "../utils/auth.js";

const countByStatus = (applications, status) =>
  applications.filter((application) => application.status === status).length;

// Dashboard renders a role-specific overview without changing authentication.
function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [internships, setInternships] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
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
          const response = await api.get("/api/applications/my");
          setApplications(response.data.applications || []);
        }

        if (currentUser.role === "COMPANY") {
          const [internshipResponse, applicantResponse] = await Promise.all([
            api.get("/api/company/internships"),
            api.get("/api/company/applicants"),
          ]);

          setInternships(internshipResponse.data.internships || []);
          setApplicants(applicantResponse.data.applications || []);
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

  if (!user || isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingSpinner label="Loading dashboard..." />
      </section>
    );
  }

  if (user.role === "FACULTY") {
    return <FacultyDashboard />;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow={user.role}
        title={`Welcome, ${user.name}`}
        description="Track your activity and next actions from one clean workspace."
        action={
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            Logout
          </button>
        }
      />

      {error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {user.role === "STUDENT" && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardCard
              title="Applications Submitted"
              value={applications.length}
              helper="Total internships applied"
            />
            <DashboardCard
              title="Pending"
              value={countByStatus(applications, "PENDING")}
              helper="Awaiting company review"
            />
            <DashboardCard
              title="Selected"
              value={countByStatus(applications, "SELECTED")}
              helper="Final selections"
            />
            <DashboardCard
              title="Rejected"
              value={countByStatus(applications, "REJECTED")}
              helper="Closed outcomes"
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/profile"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              Update Profile
            </Link>
            <Link
              to="/internships"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              Browse Internships
            </Link>
            <Link
              to="/my-applications"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              View Applications
            </Link>
          </div>

          <div className="mt-8 rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-secondary">
                Recent Applications
              </h2>
            </div>
            {applications.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No applications yet"
                  message="Browse internships and apply to start tracking progress here."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Internship</th>
                      <th className="px-6 py-3 font-semibold">Company</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold">Applied</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applications.slice(0, 5).map((application) => (
                      <tr key={application._id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium text-secondary">
                          {application.internship?.title}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {application.internship?.company}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {application.status}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {new Date(application.appliedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {user.role === "COMPANY" && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <DashboardCard
              title="Total Internships"
              value={internships.length}
              helper="Created by your account"
            />
            <DashboardCard
              title="Total Applicants"
              value={applicants.length}
              helper="Across all listings"
            />
            <DashboardCard
              title="Active Listings"
              value={internships.length}
              helper="Published opportunities"
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/company/internships"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              Manage Internships
            </Link>
            <Link
              to="/company/applicants"
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              Review Applicants
            </Link>
          </div>

          <div className="mt-8 rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-semibold text-secondary">
                Recent Applicants
              </h2>
            </div>
            {applicants.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No applicants yet"
                  message="Applications will appear here once students apply."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Student</th>
                      <th className="px-6 py-3 font-semibold">Internship</th>
                      <th className="px-6 py-3 font-semibold">Status</th>
                      <th className="px-6 py-3 font-semibold">Applied</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applicants.slice(0, 5).map((application) => (
                      <tr key={application._id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium text-secondary">
                          {application.student?.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {application.internship?.title}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {application.status}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {new Date(application.appliedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default Dashboard;
