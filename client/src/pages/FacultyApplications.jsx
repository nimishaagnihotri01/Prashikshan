import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";

// FacultyApplications shows all student internship applications and statuses.
function FacultyApplications() {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadApplications = async () => {
      try {
        const response = await api.get("/api/faculty/applications");
        setApplications(response.data.applications || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load applications."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadApplications();
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Faculty"
        title="Applications"
        description="Track internship applications and status across students."
      />

      {isLoading && <LoadingSpinner label="Loading applications..." />}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!isLoading && !error && applications.length === 0 && (
        <EmptyState
          title="No applications found"
          message="Applications submitted by students will appear here."
        />
      )}

      {!isLoading && !error && applications.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Student</th>
                  <th className="px-6 py-3 font-semibold">Internship</th>
                  <th className="px-6 py-3 font-semibold">Company</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold">Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((application) => (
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
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(application.appliedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default FacultyApplications;
