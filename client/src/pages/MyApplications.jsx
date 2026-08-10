import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import DataTable from "../components/DataTable.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";
import {
  ActivityTimeline,
  Alert,
  Button,
  PageShell,
  ReportDownload,
  StatusBadge,
  applicationStatusOptions,
} from "../components/ui.jsx";

function MyApplications() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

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

  const filteredApplications = useMemo(() => {
    const query = search.toLowerCase();
    const statusAliases = {
      Applied: ["Applied", "PENDING"],
      Shortlisted: ["Shortlisted", "SHORTLISTED"],
      Selected: ["Selected", "SELECTED"],
      Rejected: ["Rejected", "REJECTED"],
    };

    return applications.filter((application) => {
      const matchesSearch = [
        application.internship?.title,
        application.internship?.company,
        application.internship?.location,
        application.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
      const matchesStatus =
        status === "all" ||
        application.status === status ||
        (statusAliases[status] || []).includes(application.status);

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, status]);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Student"
        title="My Applications"
        description="Track every internship application and its current review status."
      />

      {isLoading && <LoadingSpinner label="Loading applications..." />}
      {error && <Alert type="error">{error}</Alert>}

      {!isLoading && !error && (
        <DataTable
          rows={filteredApplications}
          search={search}
          setSearch={setSearch}
          searchPlaceholder="Search applications"
          filters={[
            {
              label: "Status",
              value: status,
              onChange: setStatus,
              options: applicationStatusOptions,
            },
          ]}
          emptyState={<EmptyState title="No applications found" message="Apply to internships to track them from this page." />}
          columns={[
            {
              key: "title",
              header: "Internship",
              sortValue: (application) => application.internship?.title,
              render: (application) => (
                <div>
                  <p className="font-semibold text-slate-950">{application.internship?.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{application.internship?.location}</p>
                </div>
              ),
            },
            {
              key: "company",
              header: "Company",
              sortValue: (application) => application.internship?.company,
              render: (application) => application.internship?.company,
            },
            {
              key: "status",
              header: "Status",
              sortValue: (application) => application.status,
              render: (application) => <StatusBadge status={application.status} />,
            },
            {
              key: "applied",
              header: "Applied",
              sortValue: (application) => application.appliedAt,
              render: (application) => new Date(application.appliedAt).toLocaleDateString(),
            },
            {
              key: "action",
              header: "Progress",
              sortValue: () => "",
              render: (application) => (
                <div className="grid max-w-sm gap-3">
                  <ActivityTimeline activities={application.activities || []} />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      as={Link}
                      to={`/internships/${application.internship?._id}`}
                      variant="outline"
                      size="sm"
                      icon={ExternalLink}
                    >
                      View
                    </Button>
                    <ReportDownload application={application} />
                  </div>
                </div>
              ),
            },
          ]}
        />
      )}
    </PageShell>
  );
}

export default MyApplications;
