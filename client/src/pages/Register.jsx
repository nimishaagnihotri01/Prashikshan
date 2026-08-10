import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  BriefcaseBusiness,
  Building2,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Hash,
  IdCard,
  Image,
  Link2,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Upload,
  UserRound,
  UsersRound,
} from "lucide-react";
import api from "../services/api.js";
import { Alert, Badge, Button, Card, Field, PageShell, inputClass, cn } from "../components/ui.jsx";

const roles = [
  { value: "STUDENT", label: "Student", icon: GraduationCap },
  { value: "COMPANY", label: "Company", icon: Building2 },
  { value: "FACULTY", label: "Faculty", icon: UsersRound },
];

const initialFormData = {
  name: "",
  email: "",
  password: "",
  role: "STUDENT",
  college: "",
  department: "",
  semester: "",
  enrollmentNumber: "",
  skills: "",
  portfolioLink: "",
  githubLink: "",
  linkedinLink: "",
  companyName: "",
  industry: "",
  website: "",
  linkedinPage: "",
  officialEmail: "",
  hrContactName: "",
  hrContactNumber: "",
  address: "",
  gstNumber: "",
  cinNumber: "",
  employeeId: "",
};

const initialFiles = {
  collegeIdCard: null,
  resume: null,
  registrationCertificate: null,
  companyLogo: null,
  facultyIdCard: null,
  appointmentLetter: null,
};

function FileInput({ label, name, file, onChange, required = false, icon: Icon = Upload }) {
  return (
    <Field label={label} icon={Icon}>
      <input
        name={name}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
        onChange={onChange}
        required={required}
        className={cn(inputClass, "pl-11 file:mr-3 file:rounded-xl file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-slate-700")}
      />
      {file?.name && <span className="mt-2 block text-xs font-medium text-slate-500">{file.name}</span>}
    </Field>
  );
}

function Register() {
  const [formData, setFormData] = useState(initialFormData);
  const [files, setFiles] = useState(initialFiles);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedRole = useMemo(
    () => roles.find((role) => role.value === formData.role) || roles[0],
    [formData.role]
  );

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

  const handleRoleChange = (role) => {
    setMessage("");
    setError("");
    setFormData((currentData) => ({
      ...currentData,
      role,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSubmitting(true);

    try {
      const payload = new window.FormData();

      Object.entries(formData).forEach(([key, value]) => {
        if (value !== null && value !== undefined && String(value).trim() !== "") {
          payload.append(key, value);
        }
      });

      Object.entries(files).forEach(([key, file]) => {
        if (file) {
          payload.append(key, file);
        }
      });

      const response = await api.post("/api/auth/register", payload);
      const roleMessage =
        formData.role === "COMPANY"
          ? "Company registered. Your organization is currently under administrator verification."
          : formData.role === "FACULTY"
            ? "Faculty registered. Your faculty account is awaiting company verification."
            : "Student registered successfully. You can login immediately.";

      setMessage(response.data.message ? `${response.data.message}. ${roleMessage}` : roleMessage);
      setFormData(initialFormData);
      setFiles(initialFiles);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to register. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-premium-radial">
      <PageShell className="grid min-h-[calc(100vh-150px)] items-start gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <Card hover={false} className="mx-auto w-full max-w-4xl p-7 sm:p-8">
          <div className="mb-8">
            <Badge tone="primary">Create account</Badge>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
              Join Prashikshan
            </h1>
            <p className="mt-3 leading-7 text-slate-600">
              Student accounts open immediately. Companies enter administrator verification, and faculty accounts enter company verification.
            </p>
          </div>

          {message && <Alert>{message}</Alert>}
          {error && <Alert type="error">{error}</Alert>}

          <form className="grid gap-6" onSubmit={handleSubmit}>
            <div>
              <span className="mb-2 block text-sm font-semibold text-slate-700">Role</span>
              <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Choose role">
                {roles.map((role) => (
                  <button
                    type="button"
                    key={role.value}
                    onClick={() => handleRoleChange(role.value)}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition",
                      formData.role === role.value
                        ? "border-highlight/60 bg-slate-100/80 text-slate-950 shadow-cyan"
                        : "border-slate-300/15 bg-slate-100/45 text-slate-600 hover:border-highlight/40 hover:bg-slate-100/65 hover:text-slate-950"
                    )}
                    role="radio"
                    aria-checked={formData.role === role.value}
                  >
                    <role.icon className="h-5 w-5" aria-hidden="true" />
                    <span className="mt-3 block font-semibold">{role.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={formData.role === "COMPANY" ? "Account contact name" : "Full name"} icon={UserRound}>
                <input name="name" type="text" placeholder="Your name" value={formData.name} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
              </Field>
              <Field label="Login email address" icon={Mail}>
                <input name="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
              </Field>
            </div>

            <Field label="Password" icon={LockKeyhole}>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 6 characters"
                value={formData.password}
                onChange={handleChange}
                minLength="6"
                required
                className={cn(inputClass, "pl-11 pr-12")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100/60 hover:text-highlight"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </Field>

            {formData.role === "STUDENT" && (
              <div className="grid gap-5 rounded-xl border border-slate-300/15 bg-slate-100/35 p-5">
                <div className="flex items-center gap-3">
                  <selectedRole.icon className="h-5 w-5 text-highlight" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-950">Student profile</h2>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="College" icon={GraduationCap}>
                    <input name="college" value={formData.college} onChange={handleChange} className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Department" icon={BookOpen}>
                    <input name="department" value={formData.department} onChange={handleChange} className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Semester" icon={BriefcaseBusiness}>
                    <input name="semester" value={formData.semester} onChange={handleChange} className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Enrollment number" icon={Hash}>
                    <input name="enrollmentNumber" value={formData.enrollmentNumber} onChange={handleChange} className={cn(inputClass, "pl-11")} />
                  </Field>
                </div>
                <Field label="Skills">
                  <input name="skills" placeholder="React, Node.js, MongoDB" value={formData.skills} onChange={handleChange} className={inputClass} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Portfolio" icon={Link2}>
                    <input name="portfolioLink" value={formData.portfolioLink} onChange={handleChange} className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="GitHub" icon={Link2}>
                    <input name="githubLink" value={formData.githubLink} onChange={handleChange} className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="LinkedIn" icon={Link2}>
                    <input name="linkedinLink" value={formData.linkedinLink} onChange={handleChange} className={cn(inputClass, "pl-11")} />
                  </Field>
                  <FileInput label="Resume" name="resume" file={files.resume} onChange={handleFileChange} icon={FileText} />
                  <FileInput label="College ID card" name="collegeIdCard" file={files.collegeIdCard} onChange={handleFileChange} icon={IdCard} />
                </div>
              </div>
            )}

            {formData.role === "COMPANY" && (
              <div className="grid gap-5 rounded-xl border border-slate-300/15 bg-slate-100/35 p-5">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-highlight" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-950">Company verification</h2>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Company name" icon={Building2}>
                    <input name="companyName" value={formData.companyName} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Industry" icon={BriefcaseBusiness}>
                    <input name="industry" value={formData.industry} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Official website" icon={Link2}>
                    <input name="website" value={formData.website} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="LinkedIn company page" icon={Link2}>
                    <input name="linkedinPage" value={formData.linkedinPage} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Official company email" icon={Mail}>
                    <input name="officialEmail" type="email" value={formData.officialEmail} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="HR contact name" icon={UserRound}>
                    <input name="hrContactName" value={formData.hrContactName} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="HR contact number" icon={Phone}>
                    <input name="hrContactNumber" value={formData.hrContactNumber} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="GST number" icon={Hash}>
                    <input name="gstNumber" value={formData.gstNumber} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="CIN number" icon={Hash}>
                    <input name="cinNumber" value={formData.cinNumber} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <FileInput label="Company registration certificate" name="registrationCertificate" file={files.registrationCertificate} onChange={handleFileChange} required icon={FileText} />
                  <FileInput label="Company logo" name="companyLogo" file={files.companyLogo} onChange={handleFileChange} icon={Image} />
                </div>
                <Field label="Company address" icon={MapPin}>
                  <textarea name="address" value={formData.address} onChange={handleChange} required rows="3" className={cn(inputClass, "pl-11")} />
                </Field>
              </div>
            )}

            {formData.role === "FACULTY" && (
              <div className="grid gap-5 rounded-xl border border-slate-300/15 bg-slate-100/35 p-5">
                <div className="flex items-center gap-3">
                  <UsersRound className="h-5 w-5 text-highlight" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-950">Faculty verification</h2>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="College" icon={GraduationCap}>
                    <input name="college" value={formData.college} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Department" icon={BookOpen}>
                    <input name="department" value={formData.department} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Employee ID" icon={IdCard}>
                    <input name="employeeId" value={formData.employeeId} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <Field label="Official college email" icon={Mail}>
                    <input name="officialEmail" type="email" value={formData.officialEmail} onChange={handleChange} required className={cn(inputClass, "pl-11")} />
                  </Field>
                  <FileInput label="Faculty ID card" name="facultyIdCard" file={files.facultyIdCard} onChange={handleFileChange} required icon={IdCard} />
                  <FileInput label="Appointment letter" name="appointmentLetter" file={files.appointmentLetter} onChange={handleFileChange} required icon={FileText} />
                </div>
              </div>
            )}

            <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
              {isSubmitting ? "Creating account..." : "Register"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already registered?{" "}
            <Link to="/login" className="font-semibold text-highlight hover:text-accent">
              Sign in
            </Link>
          </p>
        </Card>

        <div className="hidden lg:block">
          <Badge tone="accent">Trust workflow</Badge>
          <h2 className="mt-5 max-w-xl text-5xl font-extrabold tracking-tight text-slate-950">
            Verification now follows every participant.
          </h2>
          <div className="mt-8 grid gap-4">
            {[
              ["Companies", "Admin approval is required before login."],
              ["Faculty", "Verified companies review faculty accounts before faculty can verify students."],
              ["Students", "Public by default, verified by their own college faculty."],
            ].map(([title, description]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/8 p-5 shadow-soft backdrop-blur-xl">
                <p className="font-bold text-slate-950">{title}</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </PageShell>
    </div>
  );
}

export default Register;
