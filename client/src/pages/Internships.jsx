import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";

// Internships lets students and guests browse all published internships.
function Internships() {
  const [internships, setInternships] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const response = await api.get("/api/internships");
        setInternships(response.data.internships || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load internships."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchInternships();
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Opportunities"
        title="Internships"
        description="Browse internships posted by company partners and open the details to apply."
      />

      {isLoading && <LoadingSpinner label="Loading internships..." />}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!isLoading && !error && internships.length === 0 && (
        <EmptyState
          title="No internships available"
          message="Company listings will appear here when they are published."
        />
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {internships.map((internship) => (
          <article
            key={internship._id}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex min-h-full flex-col">
              <p className="text-sm font-medium text-primary">{internship.company}</p>
              <h2 className="mt-2 text-xl font-semibold text-secondary">
                {internship.title}
              </h2>
              <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
                {internship.description}
              </p>

              <div className="mt-5 space-y-2 text-sm text-slate-600">
                <p>Location: {internship.location}</p>
                <p>Duration: {internship.duration}</p>
                <p>Stipend: {internship.stipend}</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {internship.skillsRequired?.slice(0, 4).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <Link
                to={`/internships/${internship._id}`}
                className="mt-6 rounded-md bg-primary px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                View Details
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Internships;
