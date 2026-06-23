import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import CompanyApplicants from "./pages/CompanyApplicants.jsx";
import CompanyInternships from "./pages/CompanyInternships.jsx";
import InternshipDetails from "./pages/InternshipDetails.jsx";
import Internships from "./pages/Internships.jsx";
import MyApplications from "./pages/MyApplications.jsx";
import FacultyApplications from "./pages/FacultyApplications.jsx";
import FacultyStudents from "./pages/FacultyStudents.jsx";
import Profile from "./pages/Profile.jsx";
import NotFound from "./pages/NotFound.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { APP_ROLES } from "./utils/auth.js";

// App stores all application routes in one place.
function App() {
  return (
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
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
