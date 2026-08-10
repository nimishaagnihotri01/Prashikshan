import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import DataTable from "../components/DataTable.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { Alert, Avatar, Badge, Button, Card, PageShell, VerificationBadge } from "../components/ui.jsx";

function FacultyStudents() {
  const [students, setStudents] = useState([]);
  const [verificationStudents, setVerificationStudents] = useState([]);
  const [college, setCollege] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const [studentsResponse, verificationResponse] = await Promise.all([
          api.get("/api/faculty/students"),
          api.get("/api/faculty/verification/students"),
        ]);
        setStudents(studentsResponse.data.students || []);
        setVerificationStudents(verificationResponse.data.students || []);
        setCollege(verificationResponse.data.college || "");
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || "Unable to load students."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadStudents();
  }, []);

  const updateStudentVerification = async (student, action) => {
    const note =
      ["REJECT", "REVOKE"].includes(action)
        ? window.prompt(action === "REVOKE" ? "Add a revocation remark" : "Add a rejection reason for this student")
        : "";

    if (["REJECT", "REVOKE"].includes(action) && note === null) {
      return;
    }

    setMessage("");
    setError("");
    setIsUpdating(`${student.user?._id}-${action}`);

    try {
      const response = await api.patch(`/api/faculty/verification/students/${student.user?._id}`, {
        action,
        note: note || "",
      });

      setMessage(response.data.message || "Student verification updated");
      const [studentsResponse, verificationResponse] = await Promise.all([
        api.get("/api/faculty/students"),
        api.get("/api/faculty/verification/students"),
      ]);
      setStudents(studentsResponse.data.students || []);
      setVerificationStudents(verificationResponse.data.students || []);
      setCollege(verificationResponse.data.college || "");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to update student verification.");
    } finally {
      setIsUpdating("");
    }
  };

  const departmentOptions = useMemo(() => {
    const uniqueDepartments = [...new Set(students.map((student) => student.profile?.department).filter(Boolean))];
    return [
      { value: "all", label: "All departments" },
      ...uniqueDepartments.map((item) => ({ value: item, label: item })),
    ];
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase();

    return students.filter((student) => {
      const matchesSearch = [
        student.name,
        student.email,
        student.profile?.college,
        student.profile?.department,
        student.profile?.semester,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
      const matchesDepartment = department === "all" || student.profile?.department === department;

      return matchesSearch && matchesDepartment;
    });
  }, [department, search, students]);

  const awaitingStudents = useMemo(
    () =>
      verificationStudents.filter(
        (student) => student.user?.verificationStatus !== "VERIFIED"
      ),
    [verificationStudents]
  );

  const verifiedStudents = useMemo(
    () =>
      verificationStudents.filter(
        (student) => student.user?.verificationStatus === "VERIFIED"
      ),
    [verificationStudents]
  );

  return (
    <PageShell>
      <PageHeader
        eyebrow="Faculty"
        title="Students"
        description="Review student registrations and verify students from your own college."
      />

      {isLoading && <LoadingSpinner label="Loading students..." />}
      {message && <Alert>{message}</Alert>}
      {error && <Alert type="error">{error}</Alert>}

      {!isLoading && !error && (
        <div className="grid gap-6">
          <Card hover={false}>
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Students Awaiting Verification</h2>
                <p className="mt-1 text-sm text-slate-500">{college || "Your college"} student documents awaiting faculty decision.</p>
              </div>
              <Badge tone="warning">{awaitingStudents.length} pending</Badge>
            </div>
            {awaitingStudents.length === 0 ? (
              <EmptyState title="No students awaiting verification" message="Students from your college will appear here after uploading profile details." />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {awaitingStudents.map((student) => (
                  <div key={student._id} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.user?.name} size="sm" />
                        <div>
                          <p className="font-bold text-slate-950">{student.user?.name}</p>
                          <p className="mt-1 text-sm text-slate-500">{student.user?.email}</p>
                        </div>
                      </div>
                      <VerificationBadge role="STUDENT" status={student.user?.verificationStatus} verifiedCollege={student.verifiedCollege} />
                    </div>
                    <div className="mt-4 grid gap-2 text-sm text-slate-600">
                      <p><span className="font-semibold text-slate-700">College:</span> {student.college || "Not added"}</p>
                      <p><span className="font-semibold text-slate-700">Department:</span> {student.department || "Not added"}</p>
                      <p><span className="font-semibold text-slate-700">Enrollment:</span> {student.enrollmentNumber || "Not added"}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button type="button" size="sm" variant="success" icon={CheckCircle2} disabled={Boolean(isUpdating)} onClick={() => updateStudentVerification(student, "APPROVE")}>
                        Approve Student
                      </Button>
                      <Button type="button" size="sm" variant="danger" icon={XCircle} disabled={Boolean(isUpdating)} onClick={() => updateStudentVerification(student, "REJECT")}>
                        Reject Student
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card hover={false}>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Verified Students</h2>
                <p className="mt-1 text-sm text-slate-500">Students verified by faculty from {college || "your college"}.</p>
              </div>
              <Badge tone="success">{verifiedStudents.length}</Badge>
            </div>
            {verifiedStudents.length === 0 ? (
              <EmptyState title="No verified students yet" message="Approved students will appear here." />
            ) : (
              <div className="flex flex-wrap gap-3">
                {verifiedStudents.slice(0, 12).map((student) => (
                  <div key={student._id} className="rounded-xl border border-slate-300/15 bg-slate-100/55 px-4 py-3">
                    <p className="font-semibold text-slate-950">{student.user?.name}</p>
                    <div className="mt-2">
                      <VerificationBadge role="STUDENT" status="VERIFIED" verifiedCollege={student.verifiedCollege || college} />
                    </div>
                    <div className="mt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        icon={RotateCcw}
                        disabled={Boolean(isUpdating)}
                        onClick={() => updateStudentVerification(student, "REVOKE")}
                      >
                        Revoke
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <DataTable
            rows={filteredStudents}
            search={search}
            setSearch={setSearch}
            searchPlaceholder="Search students"
            filters={[
              {
                label: "Department",
                value: department,
                onChange: setDepartment,
                options: departmentOptions,
              },
            ]}
            emptyState={<EmptyState title="No students found" message="Student records will appear here." />}
            columns={[
              {
                key: "name",
                header: "Name",
                sortValue: (student) => student.name,
                render: (student) => (
                  <div className="flex items-center gap-3">
                    <Avatar name={student.name} size="sm" />
                    <div>
                      <p className="font-semibold text-slate-950">{student.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{student.email}</p>
                    </div>
                  </div>
                ),
              },
              {
                key: "college",
                header: "College",
                sortValue: (student) => student.profile?.college,
                render: (student) => student.profile?.college || "Not added",
              },
              {
                key: "department",
                header: "Department",
                sortValue: (student) => student.profile?.department,
                render: (student) =>
                  student.profile?.department ? <Badge tone="primary">{student.profile.department}</Badge> : "Not added",
              },
              {
                key: "verification",
                header: "Verification",
                sortValue: (student) => student.verificationStatus,
                render: (student) => <VerificationBadge role="STUDENT" status={student.verificationStatus} verifiedCollege={student.profile?.verifiedCollege} />,
              },
              {
                key: "semester",
                header: "Semester",
                sortValue: (student) => student.profile?.semester,
                render: (student) => student.profile?.semester || "Not added",
              },
            ]}
          />
        </div>
      )}
    </PageShell>
  );
}

export default FacultyStudents;
