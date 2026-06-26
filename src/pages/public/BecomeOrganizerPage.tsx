import { Link, useNavigate } from "react-router-dom";
import { Megaphone } from "lucide-react";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { Card } from "../../components/common/Card";
import { OrganizerRequestForm } from "../../components/organizer-request/OrganizerRequestForm";
import { useAuth } from "../../context/AuthContext";

export default function BecomeOrganizerPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  return (
    <PublicLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="text-center mb-10">
          <div className="w-12 h-12 rounded-xl bg-gold/15 text-gold flex items-center justify-center mx-auto mb-4">
            <Megaphone size={22} />
          </div>
          <h1 className="font-display text-3xl font-bold text-text mb-2">Become an organizer</h1>
          <p className="text-text-secondary max-w-md mx-auto">
            Tell us about what you'd like to host. Our team reviews every request personally.
          </p>
        </div>

        {isAuthenticated ? (
          <Card className="p-6 sm:p-8">
            <OrganizerRequestForm
              defaultValues={{ name: user?.name ?? "", email: user?.email ?? "" }}
              onSubmitted={() => navigate("/organizer/request-status")}
            />
          </Card>
        ) : (
          <div className="rounded-xl border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-text-secondary">
            You'll need an account to submit a request.{" "}
            <Link to="/login" state={{ from: { pathname: "/become-organizer" } }} className="text-gold hover:underline">
              Log in
            </Link>{" "}
            or{" "}
            <Link to="/register" className="text-gold hover:underline">
              sign up
            </Link>{" "}
            first.
          </div>
        )}
      </div>
    </PublicLayout>
  );
}