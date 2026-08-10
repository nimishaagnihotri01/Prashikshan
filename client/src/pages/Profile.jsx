import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  BriefcaseBusiness,
  Code2,
  ExternalLink,
  FileText,
  GraduationCap,
  Hash,
  Link2,
  Pencil,
  Save,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";
import { Alert, Avatar, Badge, Button, Card, Field, PageShell, ProgressBar, StatCard, VerificationBadge, inputClass, cn } from "../components/ui.jsx";

const emptyForm = {
  college: "",
  department: "",
  semester: "",
  enrollmentNumber: "",
  skills: "",
  resumeLink: "",
  portfolioLink: "",
  githubLink: "",
  linkedinLink: "",
  bio: "",
};

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [files, setFiles] = useState({ collegeIdCard: null, resume: null });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const { token, user: currentUser } = getStoredAuth();

    if (!token || !currentUser) {
      navigate("/login");
      return;
    }

    setUser(currentUser);

    if (currentUser.role !== "STUDENT") {
      setIsLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await api.get("/api/profile/me");
        const profile = response.data.profile;

        setProfile(profile);
        setFormData({
          college: profile.college || "",
          department: profile.department || "",
          semester: profile.semester || "",
          enrollmentNumber: profile.enrollmentNumber || "",
          skills: (profile.skills || []).join(", "),
          resumeLink: profile.resumeLink || "",
          portfolioLink: profile.portfolioLink || "",
          githubLink: profile.githubLink || "",
          linkedinLink: profile.linkedinLink || "",
          bio: profile.bio || "",
        });
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to load profile.");
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleFileChange = (event) => {
    const { name, files: selectedFiles } = event.target;
    setFiles((currentFiles) => ({
      ...currentFiles,
      [name]: selectedFiles?.[0] || null,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSaving(true);

    try {
      const payload = new window.FormData();

      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value || "");
      });
      payload.set(
        "skills",
        formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean)
          .join(",")
      );
      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          payload.append(key, file);
        }
      });

      const response = await api.put("/api/profile/me", payload);
      const profile = response.data.profile;

      setProfile(profile);
      setFormData({
        college: profile.college || "",
        department: profile.department || "",
        semester: profile.semester || "",
        enrollmentNumber: profile.enrollmentNumber || "",
        skills: (profile.skills || []).join(", "),
        resumeLink: profile.resumeLink || "",
        portfolioLink: profile.portfolioLink || "",
        githubLink: profile.githubLink || "",
        linkedinLink: profile.linkedinLink || "",
        bio: profile.bio || "",
      });
      setFiles({ collegeIdCard: null, resume: null });
      setMessage(response.data.message || "Profile saved successfully");
      setIsEditing(false);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const skills = useMemo(
    () =>
      formData.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    [formData.skills]
  );

  const completion = useMemo(() => {
    const fields = Object.values(formData);
    const filled = fields.filter((value) => String(value || "").trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  }, [formData]);

  const verificationUser = profile?.user || user || {};
  const verificationDate = verificationUser.verifiedAt || profile?.verificationDate;

  if (isLoading) {
    return (
      <PageShell className="max-w-6xl">
        <LoadingSpinner label="Loading profile..." />
      </PageShell>
    );
  }

  if (user?.role !== "STUDENT") {
    return (
      <PageShell className="max-w-5xl">
        <EmptyState
          title="Student profile unavailable"
          message="Only student accounts can manage a student profile."
        />
      </PageShell>
    );
  }

  return (
    <PageShell className="max-w-6xl">
      <Card hover={false} className="overflow-hidden p-0">
        <div className="bg-brand-gradient p-8 text-white">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-center gap-5">
              <Avatar name={user.name} size="lg" className="rounded-full ring-4 ring-white/30" />
              <div>
                <Badge tone="accent" className="bg-white/15 text-white ring-white/20">
                  Student Profile
                </Badge>
                <h1 className="mt-3 text-4xl font-extrabold tracking-tight">{user.name}</h1>
                <p className="mt-2 text-white/80">{user.email}</p>
                <div className="mt-3">
                  <VerificationBadge
                    role="STUDENT"
                    status={verificationUser.verificationStatus}
                    verifiedCollege={profile?.verifiedCollege}
                    className="bg-white/15 text-white ring-white/25"
                  />
                </div>
              </div>
            </div>
            <Button
              type="button"
              onClick={() => setIsEditing((current) => !current)}
              variant="outline"
              icon={Pencil}
              className="border-white/30 bg-white/15 text-white hover:bg-white hover:text-primary"
            >
              {isEditing ? "Cancel" : "Edit Profile"}
            </Button>
          </div>
        </div>
      </Card>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <StatCard title="Profile readiness" value={`${completion}%`} helper="Fields completed" icon={UserRound} />
        <StatCard title="Skills" value={skills.length} helper="Listed capabilities" icon={BookOpen} tone="accent" />
        <StatCard title="Semester" value={formData.semester || "NA"} helper="Academic progress" icon={GraduationCap} tone="success" />
        <StatCard title="Verification" value={verificationUser.verificationStatus || "PENDING"} helper={profile?.verifiedCollege || "Public student"} icon={ShieldCheck} tone={verificationUser.verificationStatus === "VERIFIED" ? "success" : "warning"} />
      </div>

      {message && <Alert className="mt-6">{message}</Alert>}
      {error && <Alert type="error" className="mt-6">{error}</Alert>}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_0.75fr]">
        <form onSubmit={handleSubmit}>
          <Card hover={false}>
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-950">Academic details</h2>
                <p className="mt-1 text-sm text-slate-500">Keep this ready for internship applications.</p>
              </div>
              {isEditing && (
                <Button type="submit" disabled={isSaving} icon={Save}>
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              )}
            </div>

            <div className="grid gap-5 md:grid-cols-4">
              <Field label="College" icon={GraduationCap}>
                <input name="college" value={formData.college} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="Department" icon={BookOpen}>
                <input name="department" value={formData.department} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="Semester" icon={BriefcaseBusiness}>
                <input name="semester" value={formData.semester} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="Enrollment" icon={Hash}>
                <input name="enrollmentNumber" value={formData.enrollmentNumber} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <Field label="Skills" className="md:col-span-2">
                <input name="skills" value={formData.skills} onChange={handleChange} disabled={!isEditing} placeholder="React, Node.js, MongoDB" className={inputClass} />
              </Field>
              <Field label="Resume link" icon={FileText}>
                <input name="resumeLink" value={formData.resumeLink} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="Portfolio link" icon={ExternalLink}>
                <input name="portfolioLink" value={formData.portfolioLink} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="GitHub link" icon={Code2}>
                <input name="githubLink" value={formData.githubLink} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="LinkedIn link" icon={Link2}>
                <input name="linkedinLink" value={formData.linkedinLink} onChange={handleChange} disabled={!isEditing} className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="Resume upload" icon={Upload}>
                <input name="resume" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={handleFileChange} disabled={!isEditing} className={cn(inputClass, "pl-11 file:mr-3 file:rounded-xl file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-700")} />
                {files.resume?.name && <span className="mt-2 block text-xs text-slate-500">{files.resume.name}</span>}
              </Field>
              <Field label="College ID upload" icon={Upload}>
                <input name="collegeIdCard" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" onChange={handleFileChange} disabled={!isEditing} className={cn(inputClass, "pl-11 file:mr-3 file:rounded-xl file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-700")} />
                {files.collegeIdCard?.name && <span className="mt-2 block text-xs text-slate-500">{files.collegeIdCard.name}</span>}
              </Field>
            </div>

            <Field label="Bio" className="mt-5">
              <textarea name="bio" value={formData.bio} onChange={handleChange} disabled={!isEditing} rows="5" className={inputClass} />
            </Field>
          </Card>
        </form>

        <div className="grid gap-5 content-start">
          <Card hover={false}>
            <h2 className="text-lg font-bold text-slate-950">Verification status</h2>
            <div className="mt-4">
              <VerificationBadge role="STUDENT" status={verificationUser.verificationStatus} verifiedCollege={profile?.verifiedCollege} />
            </div>
            <div className="mt-4 grid gap-3 text-sm text-slate-600">
              <p><span className="font-semibold text-slate-700">College:</span> {formData.college || "Not added"}</p>
              <p><span className="font-semibold text-slate-700">Faculty verifier:</span> {profile?.verifiedByFaculty?.name || verificationUser.verifiedBy?.name || "Not verified"}</p>
              <p><span className="font-semibold text-slate-700">Verification date:</span> {verificationDate ? new Date(verificationDate).toLocaleDateString() : "Not verified"}</p>
              {verificationUser.rejectionReason && (
                <p><span className="font-semibold text-slate-700">Rejection reason:</span> {verificationUser.rejectionReason}</p>
              )}
            </div>
          </Card>

          <Card hover={false}>
            <h2 className="text-lg font-bold text-slate-950">Skill chips</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.length > 0 ? (
                skills.map((skill) => <Badge key={skill} tone="primary">{skill}</Badge>)
              ) : (
                <p className="text-sm text-slate-500">No skills added yet.</p>
              )}
            </div>
          </Card>

          <Card hover={false}>
            <h2 className="text-lg font-bold text-slate-950">Verification timeline</h2>
            <div className="mt-4 grid gap-3">
              {(profile?.verificationHistory || []).length === 0 ? (
                <p className="text-sm text-slate-500">No faculty verification decision has been recorded yet.</p>
              ) : (
                profile.verificationHistory.slice().reverse().map((item) => (
                  <div key={`${item.status}-${item.changedAt}`} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <VerificationBadge role="STUDENT" status={item.status} verifiedCollege={profile?.verifiedCollege} />
                      <span className="text-xs font-semibold text-slate-500">{new Date(item.changedAt).toLocaleDateString()}</span>
                    </div>
                    {item.note && <p className="mt-2 text-sm leading-6 text-slate-600">{item.note}</p>}
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card hover={false}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Profile progress</h2>
                <p className="mt-1 text-sm text-slate-500">Readiness score for applications.</p>
              </div>
              <Badge tone={completion > 70 ? "success" : "warning"}>{completion}%</Badge>
            </div>
            <div className="mt-5">
              <ProgressBar value={completion} tone={completion > 70 ? "success" : "warning"} />
            </div>
          </Card>

          <Card hover={false}>
            <h2 className="text-lg font-bold text-slate-950">Resume and social links</h2>
            <div className="mt-4 grid gap-3">
              {[
                ["Resume", formData.resumeLink, FileText],
                ["Portfolio", formData.portfolioLink, ExternalLink],
                ["GitHub", formData.githubLink, Code2],
                ["LinkedIn", formData.linkedinLink, Link2],
              ].map(([label, href, Icon]) => (
                <a
                  key={label}
                  href={href || undefined}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    "flex items-center justify-between rounded-xl border border-slate-300/15 bg-slate-100/55 p-4 text-sm font-semibold transition",
                    href ? "text-slate-700 hover:border-highlight/45 hover:bg-slate-100/75 hover:text-highlight" : "pointer-events-none text-slate-400"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </Card>

          <Card hover={false}>
            <h2 className="text-lg font-bold text-slate-950">Achievements</h2>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              {[
                ["Readiness", "Profile readiness calculated from your saved academic fields."],
                ["Skills", "Skill chips update automatically from comma-separated skills."],
                ["Resume", formData.resumeLink ? "Resume link is ready for applications." : "Add a resume link to complete this widget."],
              ].map(([title, description]) => (
                <div key={title} className="rounded-xl border border-slate-300/15 bg-slate-100/55 p-4">
                  <p className="font-semibold text-slate-950">{title}</p>
                  <p className="mt-1 leading-6">{description}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}

export default Profile;
