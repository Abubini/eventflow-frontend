import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Mail, Lock } from "lucide-react";
import { Logo } from "../../components/layout/Logo";
import { Input } from "../../components/common/Input";
import { Button } from "../../components/common/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import type { LoginRequest } from "../../types";

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>();

  const redirectByRole = (role: string) => {
    const from = (location.state as { from?: Location })?.from;
    if (from?.pathname) {
      navigate(from.pathname, { replace: true });
      return;
    }
    if (role === "STAFF") navigate("/admin/dashboard", { replace: true });
    else if (role === "ORGANIZER") navigate("/organizer/dashboard", { replace: true });
    else navigate("/dashboard", { replace: true });
  };

  const onSubmit = async (data: LoginRequest) => {
    setSubmitting(true);
    try {
      const user = await login(data);
      showToast(`Welcome back, ${user.name.split(" ")[0]}.`, "success");
      redirectByRole(user.role);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't log you in. Check your email and password."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Logo />
        </div>
        <div className="rounded-2xl border border-border bg-card p-7 sm:p-8 animate-rise">
          <h1 className="font-display text-2xl font-bold text-text mb-1">Welcome back</h1>
          <p className="text-sm text-text-secondary mb-6">Log in to manage your events and tickets.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              leftIcon={<Mail size={16} />}
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register("email", { required: "Email is required" })}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              leftIcon={<Lock size={16} />}
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password", { required: "Password is required" })}
            />
            <Button type="submit" fullWidth isLoading={submitting}>
              Log in
            </Button>
          </form>

          <p className="text-sm text-text-secondary text-center mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-gold hover:underline font-medium">
              Sign up
            </Link>
          </p>
        </div>
        <p className="text-center text-xs text-text-secondary/60 mt-6">
          <Link to="/" className="hover:text-gold transition-colors">
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
