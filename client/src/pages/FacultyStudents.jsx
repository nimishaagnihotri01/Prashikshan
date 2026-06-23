import { useEffect, useState } from "react";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import PageHeader from "../components/PageHeader.jsx";
import api from "../services/api.js";

// FacultyStudents lists registered students and their available profile details.
function FacultyStudents() {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStudents = async () => {
      try {
        const response = await api.get("/api/faculty/students");
        setStudents(response.data.students || []);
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

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="Faculty"
        title="Students"
        description="Review student registrations and academic profile details."
      />

      {isLoading && <LoadingSpinner label="Loading students..." />}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {!isLoading && !error && students.length === 0 && (
        <EmptyState title="No students found" message="Student records will appear here." />
      )}

      {!isLoading && !error && students.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Name</th>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">College</th>
                  <th className="px-6 py-3 font-semibold">Department</th>
                  <th className="px-6 py-3 font-semibold">Semester</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-secondary">
                      {student.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{student.email}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {student.profile?.college || "Not added"}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {student.profile?.department || "Not added"}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {student.profile?.semester || "Not added"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

export default FacultyStudents;
