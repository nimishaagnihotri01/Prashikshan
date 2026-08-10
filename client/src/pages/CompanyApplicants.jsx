import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import DataTable from "../components/DataTable.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";
import {
  ActivityTimeline,
  Alert,
  Avatar,
  Badge,
  Button,
  PageShell,
  ReportDownload,
  StatusBadge,
  VerificationBadge,
  applicationStatusOptions,
  cn,
  inputClass,
} from "../components/ui.jsx";

function CompanyApplicants() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [drafts, setDrafts] = useState({});
  const [isUpdating, setIsUpdating] = useState("");
  const [verification, setVerification] = useState("all");
  const [college, setCollege] = useState("all");
  const [department, setDepartment] = useState("all");
  const [skill, setSkill] = useState("all");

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

  const filteredApplications = useMemo(() => {
    const query = search.toLowerCase();
    const statusAliases = {
      Applied: ["Applied", "PENDING"],
      Shortlisted: ["Shortlisted", "SHORTLISTED"],
      Selected: ["Selected", "SELECTED"],
      Rejected: ["Rejected", "REJECTED"],
    };

    return applications.filter((application) => {
      const profile = application.studentProfile || {};
      const skills = profile.skills || [];
      const matchesSearch = [
        application.student?.name,
        application.student?.email,
        application.internship?.title,
        application.status,
        profile.college,
        profile.department,
        ...skills,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
      const matchesStatus =
        status === "all" ||
        application.status === status ||
        (statusAliases[status] || []).includes(application.status);
      const matchesVerification =
        verification === "all" ||
        (verification === "verified" && application.student?.verificationStatus === "VERIFIED") ||
        (verification === "public" && application.student?.verificationStatus !== "VERIFIED");
      const matchesCollege = college === "all" || profile.college === college;
      const matchesDepartment = department === "all" || profile.department === department;
      const matchesSkill = skill === "all" || skills.includes(skill);

      return matchesSearch && matchesStatus && matchesVerification && matchesCollege && matchesDepartment && matchesSkill;
    });
  }, [applications, college, department, search, skill, status, verification]);

  const collegeOptions = useMemo(() => {
    const values = [...new Set(applications.map((application) => application.studentProfile?.college).filter(Boolean))];
    return [{ value: "all", label: "All colleges" }, ...values.map((value) => ({ value, label: value }))];
  }, [applications]);

  const departmentOptions = useMemo(() => {
    const values = [...new Set(applications.map((application) => application.studentProfile?.department).filter(Boolean))];
    return [{ value: "all", label: "All departments" }, ...values.map((value) => ({ value, label: value }))];
  }, [applications]);

  const skillOptions = useMemo(() => {
    const values = [...new Set(applications.flatMap((application) => application.studentProfile?.skills || []))];
    return [{ value: "all", label: "All skills" }, ...values.map((value) => ({ value, label: value }))];
  }, [applications]);

  const updateDraft = (applicationId, key, value) => {
    setDrafts((current) => ({
      ...current,
      [applicationId]: {
        ...(current[applicationId] || {}),
        [key]: value,
      },
    }));
  };

  const collectCompletionEvaluation = () => ({
    mentorName: window.prompt("Mentor name") || "",
    mentorEmail: window.prompt("Mentor email") || "",
    technicalSkills: window.prompt("Technical skills rating (0-10)") || "",
    communication: window.prompt("Communication rating (0-10)") || "",
    teamwork: window.prompt("Teamwork rating (0-10)") || "",
    discipline: window.prompt("Discipline rating (0-10)") || "",
    initiative: window.prompt("Initiative rating (0-10)") || "",
    strengths: window.prompt("Strengths") || "",
    areasForImprovement: window.prompt("Areas for improvement") || "",
    overallRating: window.prompt("Overall rating (0-10)") || "",
    mentorRemarks: window.prompt("Mentor remarks") || "",
  });

  const updateApplicationStatus = async (application) => {
    const draft = drafts[application._id] || {};
    const nextStatus = draft.status || application.status || "Applied";

    setMessage("");
    setError("");
    setIsUpdating(application._id);

    try {
      const payload = {
        status: nextStatus,
        remarks: draft.remarks || "",
      };

      if (nextStatus === "Interview Scheduled") {
        payload.interview = {
          scheduledAt: window.prompt("Interview date/time") || "",
          mode: window.prompt("Interview mode") || "",
          meetingLink: window.prompt("Meeting link") || "",
        };
      }

      if (nextStatus === "Internship Completed") {
        payload.mentorEvaluation = collectCompletionEvaluation();
      }

      const response = await api.patch(`/api/applications/${application._id}/status`, payload);
      setApplications((current) =>
        current.map((item) =>
          item._id === application._id ? response.data.application : item
        )
      );
      setMessage(response.data.message || "Application status updated");
      setDrafts((current) => ({ ...current, [application._id]: {} }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update application status.");
    } finally {
      setIsUpdating("");
    }
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Company"
        title="Applicants"
        description="Review student applications for internships posted by your company."
      />

      {isLoading && <LoadingSpinner label="Loading applicants..." />}
      {message && <Alert>{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {!isLoading && !error && (
        <DataTable
          rows={filteredApplications}
          search={search}
          setSearch={setSearch}
          searchPlaceholder="Search applicants"
          filters={[
            {
              label: "Status",
              value: status,
              onChange: setStatus,
              options: [
                ...applicationStatusOptions,
              ],
            },
            {
              label: "Verification",
              value: verification,
              onChange: setVerification,
              options: [
                { value: "all", label: "All students" },
                { value: "verified", label: "Verified students" },
                { value: "public", label: "Public students" },
              ],
            },
            {
              label: "College",
              value: college,
              onChange: setCollege,
              options: collegeOptions,
            },
            {
              label: "Department",
              value: department,
              onChange: setDepartment,
              options: departmentOptions,
            },
            {
              label: "Skills",
              value: skill,
              onChange: setSkill,
              options: skillOptions,
            },
          ]}
          emptyState={<EmptyState title="No applicants found" message="Applicants will appear here once students apply." />}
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
                    <p className="mt-1 text-sm text-slate-500">{application.student?.email}</p>
                    <div className="mt-2">
                      <VerificationBadge
                        role="STUDENT"
                        status={application.student?.verificationStatus}
                        verifiedCollege={application.studentProfile?.verifiedCollege}
                      />
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: "profile",
              header: "Profile",
              sortValue: (application) => application.studentProfile?.college,
              render: (application) => (
                <div>
                  <p className="font-semibold text-slate-700">{application.studentProfile?.college || "College not added"}</p>
                  <p className="mt-1 text-sm text-slate-500">{application.studentProfile?.department || "Department not added"}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(application.studentProfile?.skills || []).slice(0, 3).map((item) => (
                      <Badge key={item} tone="default">{item}</Badge>
                    ))}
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
              key: "timeline",
              header: "Timeline",
              sortValue: (application) => application.activities?.[application.activities.length - 1]?.createdAt || "",
              render: (application) => (
                <div className="max-w-sm">
                  <ActivityTimeline activities={application.activities || []} />
                </div>
              ),
            },
            {
              key: "update",
              header: "Update",
              sortValue: (application) => application.status,
              render: (application) => (
                <div className="grid min-w-[16rem] gap-2">
                  <select
                    value={drafts[application._id]?.status || application.status || "Applied"}
                    onChange={(event) => updateDraft(application._id, "status", event.target.value)}
                    className={cn(inputClass, "py-2")}
                    aria-label="Update application status"
                  >
                    {applicationStatusOptions.filter((option) => option.value !== "all").map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <textarea
                    value={drafts[application._id]?.remarks || ""}
                    onChange={(event) => updateDraft(application._id, "remarks", event.target.value)}
                    placeholder="Remarks"
                    rows="2"
                    className={cn(inputClass, "py-2")}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      icon={CheckCircle2}
                      onClick={() => updateApplicationStatus(application)}
                      disabled={isUpdating === application._id}
                    >
                      {isUpdating === application._id ? "Saving..." : "Save"}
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

export default CompanyApplicants;
