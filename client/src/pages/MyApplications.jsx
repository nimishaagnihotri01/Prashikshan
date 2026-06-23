import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";

// MyApplications shows applications submitted by the logged-in student.
function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const { token, user } = getStoredAuth();

    if (!token || !user) {
      navigate("/login");
      return;
    }

    const fetchApplications = async () => {
      try {
        const response = await api.get("/api/applications/my");
        setApplications(response.data.applications || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load applications."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, [navigate]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Student"
        title="My Applications"
        description="Track every internship application and its current review status."
      />

      {isLoading && <LoadingSpinner label="Loading applications..." />}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!isLoading && !error && applications.length === 0 && (
        <EmptyState
          title="No applications yet"
          message="Apply to internships to track them from this page."
        />
      )}

      <div className="grid gap-5">
        {applications.map((application) => (
          <article
            key={application._id}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-secondary">
                  {application.internship?.title}
                </h2>
                <p className="mt-2 text-slate-600">
                  {application.internship?.company} -{" "}
                  {application.internship?.location}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Applied on{" "}
                  {new Date(application.appliedAt).toLocaleDateString()}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                {application.status}
              </span>
            </div>

            <Link
              to={`/internships/${application.internship?._id}`}
              className="mt-5 inline-flex rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
            >
              View Internship
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

export default MyApplications;
