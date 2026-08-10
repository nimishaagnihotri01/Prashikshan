import { useEffect, useMemo, useState } from "react";
import DataTable from "../components/DataTable.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import {
  ActivityTimeline,
  Alert,
  Avatar,
  PageShell,
  ReportDownload,
  StatusBadge,
  VerificationBadge,
  applicationStatusOptions,
} from "../components/ui.jsx";

function FacultyApplications() {
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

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
        application.student?.name,
        application.internship?.title,
        application.internship?.company,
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
        eyebrow="Faculty"
        title="Applications"
        description="Track internship applications and status across students."
      />

      {isLoading && <LoadingSpinner label="Loading applications..." />}
      {error && <Alert type="error">{error}</Alert>}

      {!isLoading && !error && (
        <DataTable
          rows={filteredApplications}
          search={search}
          setSearch={setSearch}
          searchPlaceholder="Search student, company, internship"
          filters={[
            {
              label: "Status",
              value: status,
              onChange: setStatus,
              options: [
                ...applicationStatusOptions,
              ],
            },
          ]}
          emptyState={<EmptyState title="No applications found" message="Applications submitted by students will appear here." />}
          columns={[
            {
              key: "student",
              header: "Student",
              sortValue: (application) => application.student?.name,
              render: (application) => (
                <div className="flex items-center gap-3">
                  <Avatar name={application.student?.name} size="sm" />
                  <div>
                    <p className="font-semibold text-slate-950">{application.student?.name}</p>
                    <div className="mt-2">
                      <VerificationBadge
                        role="STUDENT"
                        status={application.student?.verificationStatus}
                        verifiedBy={application.student?.verifiedBy}
                        verifiedAt={application.student?.verifiedAt}
                      />
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: "internship",
              header: "Internship",
              sortValue: (application) => application.internship?.title,
              render: (application) => application.internship?.title,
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
              key: "latest",
              header: "Latest Update",
              sortValue: (application) => application.statusHistory?.[application.statusHistory.length - 1]?.changedAt || application.appliedAt,
              render: (application) => {
                const latest = application.statusHistory?.[application.statusHistory.length - 1]?.changedAt || application.appliedAt;
                return latest ? new Date(latest).toLocaleString() : "Not updated";
              },
            },
            {
              key: "timeline",
              header: "Timeline",
              sortValue: (application) => application.activities?.[application.activities.length - 1]?.createdAt || "",
              render: (application) => (
                <div className="grid max-w-sm gap-3">
                  <ActivityTimeline activities={application.activities || []} />
                  <ReportDownload application={application} />
                </div>
              ),
            },
          ]}
        />
      )}
    </PageShell>
  );
}

export default FacultyApplications;
