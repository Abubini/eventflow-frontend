import { useState } from "react";
import { useForm } from "react-hook-form";
import { UserCircle, Mail, ShieldCheck } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Input } from "../../components/common/Input";
import { Button } from "../../components/common/Button";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { userService } from "../../services/user.service";
import { getApiErrorMessage } from "../../lib/api";
import { roleLabel } from "../../utils/badges";
import { formatShortDate } from "../../utils/date";
import type { UpdateProfileRequest } from "../../types";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileRequest>({ defaultValues: { name: user?.name ?? "" } });

  const onSubmit = async (data: UpdateProfileRequest) => {
    setSubmitting(true);
    try {
      const updated = await userService.updateProfile(data);
      setUser(updated);
      showToast("Profile updated.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't update your profile."), "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Profile</h1>
        <p className="text-text-secondary mt-1">Manage your personal information.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-1 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-gold/15 text-gold flex items-center justify-center font-display text-2xl font-bold mb-3">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <p className="font-medium text-text">{user?.name}</p>
          <p className="text-sm text-text-secondary mt-0.5">{user?.email}</p>
          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-gold bg-gold/10 border border-gold/20 rounded-full px-3 py-1">
            <ShieldCheck size={13} /> {roleLabel(user?.role ?? "")}
          </span>
          <p className="text-xs text-text-secondary/60 mt-4">
            Member since {formatShortDate(user?.createdAt)}
          </p>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-text mb-5">Personal information</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-md">
            <Input
              label="Full name"
              leftIcon={<UserCircle size={16} />}
              error={errors.name?.message}
              {...register("name", { required: "Name is required", maxLength: { value: 100, message: "Too long" } })}
            />
            <Input label="Email" leftIcon={<Mail size={16} />} value={user?.email ?? ""} disabled readOnly />
            <p className="text-xs text-text-secondary/60">Email addresses can't be changed yet.</p>
            <Button type="submit" isLoading={submitting} disabled={!isDirty}>
              Save changes
            </Button>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
}
