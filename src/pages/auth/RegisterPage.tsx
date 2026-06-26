import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Mail, Lock, User } from "lucide-react";
import { Logo } from "../../components/layout/Logo";
import { Input } from "../../components/common/Input";
import { Button } from "../../components/common/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import type { RegisterRequest } from "../../types";

interface RegisterFormValues extends RegisterRequest {
  confirmPassword: string;
}

export default function RegisterPage() {
  const { register: registerUser, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>();

  const onSubmit = async (data: RegisterFormValues) => {
    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = data;
      void confirmPassword;
      await registerUser(payload);
      await login({ email: data.email, password: data.password });
      showToast("Account created. Welcome to EventFlow!", "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't create your account."), "error");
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
          <h1 className="font-display text-2xl font-bold text-text mb-1">Create your account</h1>
          <p className="text-sm text-text-secondary mb-6">Start discovering and registering for events.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full name"
              autoComplete="name"
              leftIcon={<User size={16} />}
              placeholder="Jane Doe"
              error={errors.name?.message}
              {...register("name", { required: "Name is required", maxLength: { value: 100, message: "Name is too long" } })}
            />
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
              autoComplete="new-password"
              leftIcon={<Lock size={16} />}
              placeholder="At least 8 characters"
              error={errors.password?.message}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "Password must be at least 8 characters" },
              })}
            />
            <Input
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              leftIcon={<Lock size={16} />}
              placeholder="Repeat your password"
              error={errors.confirmPassword?.message}
              {...register("confirmPassword", {
                validate: (value) => value === watch("password") || "Passwords don't match",
              })}
            />
            <Button type="submit" fullWidth isLoading={submitting}>
              Create account
            </Button>
          </form>

          <p className="text-sm text-text-secondary text-center mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-gold hover:underline font-medium">
              Log in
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
