import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LoadingSpinner from "./components/LoadingSpinner.jsx";
import { APP_ROLES } from "./utils/auth.js";

const Home = lazy(() => import("./pages/Home.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard.jsx"));
const CompanyApplicants = lazy(() => import("./pages/CompanyApplicants.jsx"));
const CompanyInternships = lazy(() => import("./pages/CompanyInternships.jsx"));
const InternshipDetails = lazy(() => import("./pages/InternshipDetails.jsx"));
const Internships = lazy(() => import("./pages/Internships.jsx"));
const MyApplications = lazy(() => import("./pages/MyApplications.jsx"));
const FacultyApplications = lazy(() => import("./pages/FacultyApplications.jsx"));
const FacultyStudents = lazy(() => import("./pages/FacultyStudents.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

function App(){
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <LoadingSpinner label="Preparing workspace..." />
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="internships" element={<Internships />} />
          <Route path="internships/:id" element={<InternshipDetails />} />
          <Route element={<ProtectedRoute allowedRoles={APP_ROLES} />}>
            <Route path="dashboard" element={<Dashboard />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
            <Route path="profile" element={<Profile />} />
            <Route path="my-applications" element={<MyApplications />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["COMPANY"]} />}>
            <Route path="company/internships" element={<CompanyInternships />} />
            <Route path="company/applicants" element={<CompanyApplicants />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["FACULTY"]} />}>
            <Route path="faculty/students" element={<FacultyStudents />} />
            <Route path="faculty/applications" element={<FacultyApplications />} />
          </Route>
          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route path="admin/verification" element={<AdminDashboard />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
