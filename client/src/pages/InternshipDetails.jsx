import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, MapPin, Send, Timer, WalletCards } from "lucide-react";
import api from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { getStoredAuth } from "../utils/auth.js";
import { Alert, Badge, Button, Card, PageShell, VerificationBadge } from "../components/ui.jsx";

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
      <PageShell className="max-w-5xl">
        <LoadingSpinner label="Loading internship..." />
      </PageShell>
    );
  }

  if (error && !internship) {
    return (
      <PageShell className="max-w-5xl">
        <Alert type="error">{error}</Alert>
      </PageShell>
    );
  }

  return (
    <PageShell className="max-w-5xl">
      <Button as={Link} to="/internships" variant="ghost" icon={ArrowLeft}>
        Back to internships
      </Button>

      <Card hover={false} className="mt-6 overflow-hidden p-0">
        <div className="bg-brand-gradient p-8 text-white">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="accent" className="bg-white/15 text-white ring-white/20">
              {internship.company}
            </Badge>
            <VerificationBadge
              role="COMPANY"
              status={internship.createdBy?.verificationStatus}
              verifiedBy={internship.createdBy?.verifiedBy}
              verifiedAt={internship.createdBy?.verifiedAt}
              className="bg-white/15 text-white ring-white/25"
            />
          </div>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight">
            {internship.title}
          </h1>
          <p className="mt-4 max-w-2xl text-white/80">
            Review the role details and apply if it matches your profile.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: internship.location, icon: MapPin },
              { label: internship.duration, icon: Timer },
              { label: internship.stipend, icon: WalletCards },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">
                <item.icon className="h-5 w-5 text-highlight" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-slate-700">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <PageHeader
              eyebrow="Role brief"
              title="Description"
              description={internship.description}
            />
          </div>

          <div className="mt-2">
            <h2 className="text-lg font-bold text-slate-950">Skills Required</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {internship.skillsRequired?.length > 0 ? (
                internship.skillsRequired.map((skill) => (
                  <Badge key={skill} tone="primary">
                    {skill}
                  </Badge>
                ))
              ) : (
                <p className="text-slate-600">No specific skills listed.</p>
              )}
            </div>
          </div>

          {message && <Alert className="mt-6">{message}</Alert>}
          {error && <Alert type="error" className="mt-6">{error}</Alert>}

          {user?.role === "STUDENT" ? (
            <Button
              type="button"
              onClick={handleApply}
              disabled={isApplying}
              className="mt-8"
              icon={Send}
            >
              {isApplying ? "Applying..." : "Apply Now"}
            </Button>
          ) : (
            <div className="mt-8 rounded-xl border border-slate-300/15 bg-slate-100/55 p-5 text-sm text-slate-600">
              <BriefcaseBusiness className="mb-3 h-5 w-5 text-highlight" aria-hidden="true" />
              Login as a student to apply for this internship.
            </div>
          )}
        </div>
      </Card>
    </PageShell>
  );
}

export default InternshipDetails;
