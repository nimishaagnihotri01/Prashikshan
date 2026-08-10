import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import api from "../services/api.js";
import { Alert, Badge, Button, Card, Field, PageShell, inputClass, cn } from "../components/ui.jsx";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    setIsSubmitting(true);

    try {
      const response = await api.post("/api/auth/login", formData);
      const { token, user } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setMessage("Login successful");
      navigate(redirectTo, { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to login. Please check your details."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-premium-radial">
      <PageShell className="grid min-h-[calc(100vh-150px)] items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="hidden lg:block">
          <Badge tone="primary">Secure access</Badge>
          <h1 className="mt-5 max-w-xl text-5xl font-extrabold tracking-tight text-slate-950">
            Welcome back to your Prashikshan workspace.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
            Continue managing internships, applications, student profiles, and academic oversight from a polished role-based dashboard.
          </p>
          <div className="mt-8 grid max-w-lg gap-4">
            {["JWT-backed authentication", "Role-aware navigation", "Responsive SaaS dashboard"].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/8 p-4 shadow-soft backdrop-blur-xl">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-cyan-200 ring-1 ring-white/10">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-semibold text-slate-700">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <Card hover={false} className="mx-auto w-full max-w-md p-7 sm:p-8">
          <div className="mb-8">
            <Badge tone="secondary">Login</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
              Sign in
            </h2>
            <p className="mt-3 leading-7 text-slate-600">
              Use your registered email and password to access your dashboard.
            </p>
          </div>

          {message && <Alert>{message}</Alert>}
          {error && <Alert type="error">{error}</Alert>}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <Field label="Email address" icon={Mail}>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="student@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                className={cn(inputClass, "pl-11")}
              />
            </Field>

            <Field label="Password" icon={LockKeyhole}>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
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

            <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
              {isSubmitting ? "Logging in..." : "Login"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to Prashikshan?{" "}
            <Link to="/register" className="font-semibold text-highlight hover:text-accent">
              Create an account
            </Link>
          </p>
        </Card>
      </PageShell>
    </div>
  );
}

export default Login;
