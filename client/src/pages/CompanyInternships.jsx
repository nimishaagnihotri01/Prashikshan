import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";

const initialFormData = {
  title: "",
  company: "",
  description: "",
  location: "",
  stipend: "",
  duration: "",
  skillsRequired: "",
};

// CompanyInternships lets company users create and view their internships.
function CompanyInternships() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [internships, setInternships] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadInternships = async () => {
    const response = await api.get("/api/company/internships");
    setInternships(response.data.internships || []);
  };

  useEffect(() => {
    const { token, user: currentUser } = getStoredAuth();

    if (!token || !currentUser) {
      navigate("/login");
      return;
    }

    setUser(currentUser);

    if (currentUser.role !== "COMPANY") {
      setError("Only company users can manage internships.");
      setIsLoading(false);
      return;
    }

    loadInternships()
      .catch((requestError) => {
        setError(
          requestError.response?.data?.message || "Unable to load internships."
        );
      })
      .finally(() => setIsLoading(false));
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        skillsRequired: formData.skillsRequired
          .split(",")
          .map((skill) => skill.trim())
          .filter((skill) => skill.length > 0),
      };

      const response = await api.post("/api/internships", payload);

      setMessage(response.data.message || "Internship created successfully");
      setFormData(initialFormData);
      await loadInternships();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to create internship."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Company"
        title="Company Internships"
        description="Create internship opportunities and review the internships your company posted."
      />

      {message && (
        <div className="mb-6 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {user?.role === "COMPANY" && (
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-semibold text-secondary">
              Create Internship
            </h2>

            <div className="mt-6 grid gap-5">
              <input
                name="title"
                type="text"
                placeholder="Internship title"
                value={formData.title}
                onChange={handleChange}
                required
                className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
              />
              <input
                name="company"
                type="text"
                placeholder="Company name"
                value={formData.company}
                onChange={handleChange}
                required
                className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
              />
              <textarea
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="5"
                className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
              />
              <div className="grid gap-5 sm:grid-cols-3">
                <input
                  name="location"
                  type="text"
                  placeholder="Location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
                />
                <input
                  name="stipend"
                  type="text"
                  placeholder="Stipend"
                  value={formData.stipend}
                  onChange={handleChange}
                  required
                  className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
                />
                <input
                  name="duration"
                  type="text"
                  placeholder="Duration"
                  value={formData.duration}
                  onChange={handleChange}
                  required
                  className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <input
                name="skillsRequired"
                type="text"
                placeholder="Skills, comma separated"
                value={formData.skillsRequired}
                onChange={handleChange}
                className="rounded-md border border-slate-300 px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 w-full rounded-md bg-primary px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
            >
              {isSubmitting ? "Creating..." : "Create Internship"}
            </button>
          </form>

          <div>
            <h2 className="text-xl font-semibold text-secondary">
              Your Internships
            </h2>
            {isLoading && (
              <div className="mt-4">
                <LoadingSpinner label="Loading internships..." />
              </div>
            )}
            {!isLoading && internships.length === 0 && (
              <div className="mt-4">
                <EmptyState
                  title="No internships yet"
                  message="Create your first internship using the form."
                />
              </div>
            )}
            <div className="mt-4 grid gap-4">
              {internships.map((internship) => (
                <article
                  key={internship._id}
                  className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <h3 className="text-lg font-semibold text-secondary">
                    {internship.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    {internship.location} - {internship.duration} -{" "}
                    {internship.stipend}
                  </p>
                  <Link
                    to={`/internships/${internship._id}`}
                    className="mt-4 inline-flex rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
                  >
                    View
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CompanyInternships;
