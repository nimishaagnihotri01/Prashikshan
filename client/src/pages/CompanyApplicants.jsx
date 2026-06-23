import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";

// CompanyApplicants shows students who applied to the company's internships.
function CompanyApplicants() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const { token, user: currentUser } = getStoredAuth();

    if (!token || !currentUser) {
      navigate("/login");
      return;
    }

    if (currentUser.role !== "COMPANY") {
      setError("Only company users can view applicants.");
      setIsLoading(false);
      return;
    }

    const fetchApplicants = async () => {
      try {
        const response = await api.get("/api/company/applicants");
        setApplications(response.data.applications || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load applicants."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplicants();
  }, [navigate]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Company"
        title="Applicants"
        description="Review student applications for internships posted by your company."
      />

      {isLoading && <LoadingSpinner label="Loading applicants..." />}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!isLoading && !error && applications.length === 0 && (
        <EmptyState
          title="No applicants yet"
          message="Applicants will appear here once students apply."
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
                  {application.student?.name}
                </h2>
                <p className="mt-2 text-slate-600">
                  {application.student?.email}
                </p>
                <p className="mt-3 text-sm text-slate-600">
                  Applied for:{" "}
                  <span className="font-semibold text-secondary">
                    {application.internship?.title}
                  </span>
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Applied on{" "}
                  {new Date(application.appliedAt).toLocaleDateString()}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                {application.status}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default CompanyApplicants;
