import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, Building2, ExternalLink, MapPin, Sparkles, Timer, WalletCards } from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";
import { Alert, Badge, Button, Card, Field, PageShell, SearchBar, StatCard, VerificationBadge, inputClass, cn } from "../components/ui.jsx";

const initialFormData = {
  title: "",
  company: "",
  description: "",
  location: "",
  stipend: "",
  duration: "",
  skillsRequired: "",
};

function CompanyInternships() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [internships, setInternships] = useState([]);
  const [formData, setFormData] = useState(initialFormData);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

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

  const filteredInternships = useMemo(() => {
    const query = search.toLowerCase();

    return internships.filter((internship) =>
      [internship.title, internship.location, internship.duration, internship.stipend, ...(internship.skillsRequired || [])]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [internships, search]);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Company"
        title="Company Internships"
        description="Create internship opportunities and review the internships your company posted."
      />

      {message && <Alert>{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {user?.role === "COMPANY" && (
        <div className="grid gap-8 xl:grid-cols-[0.92fr_1.08fr]">
          <form onSubmit={handleSubmit}>
            <Card hover={false}>
              <div className="mb-6 flex items-start gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-cyan-200 ring-1 ring-white/10">
                  <Sparkles className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-slate-950">Create Internship</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">Publish a polished opportunity for student applicants.</p>
                </div>
              </div>

              <div className="grid gap-5">
                <Field label="Internship title" icon={BriefcaseBusiness}>
                  <input name="title" type="text" placeholder="Frontend Developer Intern" value={formData.title} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                </Field>
                <Field label="Company name" icon={Building2}>
                  <input name="company" type="text" placeholder="Company name" value={formData.company} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                </Field>
                <Field label="Description">
                  <textarea name="description" placeholder="Describe responsibilities, outcomes, and expectations" value={formData.description} onChange={handleChange} required rows="5" className={inputClass} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-3">
                  <Field label="Location" icon={MapPin}>
                    <input name="location" type="text" placeholder="Remote" value={formData.location} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Stipend" icon={WalletCards}>
                    <input name="stipend" type="text" placeholder="Rs 10,000/mo" value={formData.stipend} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Duration" icon={Timer}>
                    <input name="duration" type="text" placeholder="8 weeks" value={formData.duration} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                </div>
                <Field label="Skills required">
                  <input name="skillsRequired" type="text" placeholder="React, Node.js, MongoDB" value={formData.skillsRequired} onChange={handleChange} className={inputClass} />
                </Field>
              </div>

              <Button type="submit" disabled={isSubmitting} className="mt-6 w-full" size="lg">
                {isSubmitting ? "Creating..." : "Create Internship"}
              </Button>
            </Card>
          </form>

          <div className="grid gap-5 content-start">
            <div className="grid gap-5 sm:grid-cols-2">
              <StatCard title="Posted roles" value={internships.length} helper="Created by your company" icon={BriefcaseBusiness} />
              <StatCard title="Visible listings" value={filteredInternships.length} helper="Matching current search" icon={ExternalLink} tone="accent" />
            </div>

            <Card hover={false} className="p-4">
              <SearchBar value={search} onChange={setSearch} placeholder="Search your internships" />
            </Card>

            {isLoading && <LoadingSpinner label="Loading internships..." />}
            {!isLoading && filteredInternships.length === 0 && (
              <EmptyState title="No internships found" message="Create your first internship using the form." />
            )}
            <div className="grid gap-4">
              {filteredInternships.map((internship) => (
                <Card key={internship._id} className="p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-950">{internship.title}</h3>
                      <p className="mt-2 text-sm text-slate-600">
                        {internship.location} - {internship.duration} - {internship.stipend}
                      </p>
                      <div className="mt-3">
                        <VerificationBadge
                          role="COMPANY"
                          status={internship.createdBy?.verificationStatus || user?.verificationStatus}
                          verifiedBy={internship.createdBy?.verifiedBy}
                          verifiedAt={internship.createdBy?.verifiedAt}
                        />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {internship.skillsRequired?.slice(0, 4).map((skill) => (
                          <Badge key={skill} tone="default">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                    <Button as={Link} to={`/internships/${internship._id}`} variant="outline" size="sm" icon={ExternalLink}>
                      View
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

export default CompanyInternships;
