import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DashboardCard from "../components/DashboardCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";

// FacultyDashboard gives faculty users a high-level academic oversight view.
function FacultyDashboard() {
  const [students, setStudents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [internships, setInternships] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFacultyDashboard = async () => {
      try {
        const [studentsResponse, applicationsResponse, internshipsResponse] =
          await Promise.all([
            api.get("/api/faculty/students"),
            api.get("/api/faculty/applications"),
            api.get("/api/internships"),
          ]);

        setStudents(studentsResponse.data.students || []);
        setApplications(applicationsResponse.data.applications || []);
        setInternships(internshipsResponse.data.internships || []);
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

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingSpinner label="Loading faculty dashboard..." />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Faculty"
        title="Faculty Dashboard"
        description="Monitor student participation, internship activity, and application status."
      />

      {error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardCard
          title="Students"
          value={students.length}
          helper="Registered student users"
        />
        <DashboardCard
          title="Applications"
          value={applications.length}
          helper="Total internship applications"
        />
        <DashboardCard
          title="Internships"
          value={internships.length}
          helper="Active platform listings"
        />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/faculty/students"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
        >
          View Students
        </Link>
        <Link
          to="/faculty/applications"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
        >
          View Applications
        </Link>
      </div>

      <div className="mt-8 rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-secondary">Recent Activity</h2>
        </div>
        {applications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No application activity"
              message="Student application activity will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Student</th>
                  <th className="px-6 py-3 font-semibold">Internship</th>
                  <th className="px-6 py-3 font-semibold">Company</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.slice(0, 5).map((application) => (
                  <tr key={application._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-secondary">
                      {application.student?.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {application.internship?.title}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {application.internship?.company}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {application.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default FacultyDashboard;
