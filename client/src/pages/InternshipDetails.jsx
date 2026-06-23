import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { getStoredAuth } from "../utils/auth.js";

// InternshipDetails shows one internship and lets students apply.
function InternshipDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [internship, setInternship] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setUser(getStoredAuth().user);

    const fetchInternship = async () => {
      try {
        const response = await api.get(`/api/internships/${id}`);
        setInternship(response.data.internship);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load internship."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchInternship();
  }, [id]);

  const handleApply = async () => {
    const { token } = getStoredAuth();

    if (!token) {
      navigate("/login");
      return;
    }

    setMessage("");
    setError("");
    setIsApplying(true);

    try {
      const response = await api.post("/api/applications", {
        internship: id,
      });

      setMessage(response.data.message || "Application submitted successfully");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit your application."
      );
    } finally {
      setIsApplying(false);
    }
  };

  if (isLoading) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingSpinner label="Loading internship..." />
      </section>
    );
  }

  if (error && !internship) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link to="/internships" className="text-sm font-semibold text-primary">
        Back to internships
      </Link>

      <article className="mt-6 rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <PageHeader
          eyebrow={internship.company}
          title={internship.title}
          description="Review the role details and apply if it matches your profile."
        />

        <div className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-3">
          <p>Location: {internship.location}</p>
          <p>Duration: {internship.duration}</p>
          <p>Stipend: {internship.stipend}</p>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-secondary">Description</h2>
          <p className="mt-3 leading-7 text-slate-600">{internship.description}</p>
        </div>

        <div className="mt-8">
          <h2 className="text-lg font-semibold text-secondary">Skills Required</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {internship.skillsRequired?.length > 0 ? (
              internship.skillsRequired.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-slate-600">No specific skills listed.</p>
            )}
          </div>
        </div>

        {message && (
          <div className="mt-6 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {user?.role === "STUDENT" ? (
          <button
            type="button"
            onClick={handleApply}
            disabled={isApplying}
            className="mt-8 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {isApplying ? "Applying..." : "Apply Now"}
          </button>
        ) : (
          <p className="mt-8 text-sm text-slate-600">
            Login as a student to apply for this internship.
          </p>
        )}
      </article>
    </section>
  );
}

export default InternshipDetails;
