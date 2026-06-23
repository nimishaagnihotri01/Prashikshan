import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";
import { getStoredAuth } from "../utils/auth.js";

const emptyForm = {
  college: "",
  department: "",
  semester: "",
  skills: "",
  resumeLink: "",
  portfolioLink: "",
  githubLink: "",
  linkedinLink: "",
  bio: "",
};

// Profile lets student users view, edit, and save their academic profile.
function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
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

        setFormData({
          college: profile.college || "",
          department: profile.department || "",
          semester: profile.semester || "",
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setIsSaving(true);

    try {
      const payload = {
        ...formData,
        skills: formData.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };

      const response = await api.put("/api/profile/me", payload);
      const profile = response.data.profile;

      setFormData({
        college: profile.college || "",
        department: profile.department || "",
        semester: profile.semester || "",
        skills: (profile.skills || []).join(", "),
        resumeLink: profile.resumeLink || "",
        portfolioLink: profile.portfolioLink || "",
        githubLink: profile.githubLink || "",
        linkedinLink: profile.linkedinLink || "",
        bio: profile.bio || "",
      });
      setMessage(response.data.message || "Profile saved successfully");
      setIsEditing(false);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingSpinner label="Loading profile..." />
      </section>
    );
  }

  if (user?.role !== "STUDENT") {
    return (
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <EmptyState
          title="Student profile unavailable"
          message="Only student accounts can manage a student profile."
        />
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Student Profile"
        title={user.name}
        description="Keep your academic details, skills, and portfolio links ready for internship applications."
        action={
          <button
            type="button"
            onClick={() => setIsEditing((current) => !current)}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary hover:text-primary"
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        }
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

      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">College</span>
            <input
              name="college"
              value={formData.college}
              onChange={handleChange}
              disabled={!isEditing}
              className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 outline-none transition disabled:bg-slate-50 focus:border-primary focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Department</span>
            <input
              name="department"
              value={formData.department}
              onChange={handleChange}
              disabled={!isEditing}
              className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 outline-none transition disabled:bg-slate-50 focus:border-primary focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Semester</span>
            <input
              name="semester"
              value={formData.semester}
              onChange={handleChange}
              disabled={!isEditing}
              className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 outline-none transition disabled:bg-slate-50 focus:border-primary focus:ring-2 focus:ring-indigo-100"
            />
          </label>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="text-sm font-medium text-slate-700">
              Skills
            </span>
            <input
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              disabled={!isEditing}
              placeholder="React, Node.js, MongoDB"
              className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 outline-none transition disabled:bg-slate-50 focus:border-primary focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          {["resumeLink", "portfolioLink", "githubLink", "linkedinLink"].map(
            (field) => (
              <label key={field} className="block">
                <span className="text-sm font-medium capitalize text-slate-700">
                  {field.replace("Link", " link")}
                </span>
                <input
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 outline-none transition disabled:bg-slate-50 focus:border-primary focus:ring-2 focus:ring-indigo-100"
                />
              </label>
            )
          )}
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-medium text-slate-700">Bio</span>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            disabled={!isEditing}
            rows="5"
            className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 outline-none transition disabled:bg-slate-50 focus:border-primary focus:ring-2 focus:ring-indigo-100"
          />
        </label>

        {isEditing && (
          <button
            type="submit"
            disabled={isSaving}
            className="mt-6 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
          >
            {isSaving ? "Saving..." : "Save Profile"}
          </button>
        )}
      </form>
    </section>
  );
}

export default Profile;
