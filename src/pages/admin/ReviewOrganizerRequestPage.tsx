import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, Mail, Phone, User } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Textarea } from "../../components/common/Input";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { Badge } from "../../components/common/Badge";
import { organizerService } from "../../services/organizer.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { requestStatusBadge } from "../../utils/badges";
import { formatEventDateTime } from "../../utils/date";
import type { OrganizerRequestDTO } from "../../types";

export default function ReviewOrganizerRequestPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [request, setRequest] = useState<OrganizerRequestDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState<"APPROVED" | "DECLINED" | null>(null);

  useEffect(() => {
    if (!id) return;
    organizerService
      .getById(id)
      .then(setRequest)
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load this request."), "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const decide = async (decision: "APPROVED" | "DECLINED") => {
    if (!id) return;
    setSubmitting(decision);
    try {
      const updated = await organizerService.review(id, { decision, note: note || undefined });
      setRequest(updated);
      showToast(
        decision === "APPROVED" ? "Request approved — the user is now an organizer." : "Request declined.",
        "success"
      );
      setTimeout(() => navigate("/admin/organizer-requests"), 900);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't submit your decision."), "error");
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) return <DashboardLayout><Loader label="Loading request…" /></DashboardLayout>;
  if (!request) return <DashboardLayout><p className="text-text-secondary">Request not found.</p></DashboardLayout>;

  const badge = requestStatusBadge(request.status);
  const isPending = request.status === "PENDING";

  return (
    <DashboardLayout>
      <Link
        to="/admin/organizer-requests"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-gold transition-colors mb-6"
      >
        <ArrowLeft size={15} /> Back to requests
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h1 className="font-display text-xl font-bold text-text">{request.name}</h1>
              <p className="text-xs text-text-secondary mt-1">
                Submitted {formatEventDateTime(request.createdAt)} · Account role:{" "}
                {request.userCurrentRole}
              </p>
            </div>
            <Badge label={badge.label} className={badge.className} />
          </div>

          <div className="space-y-3 mb-6 text-sm">
            <p className="flex items-center gap-2 text-text-secondary">
              <Mail size={15} className="text-gold/70" /> {request.email}
            </p>
            <p className="flex items-center gap-2 text-text-secondary">
              <Phone size={15} className="text-gold/70" /> {request.phone}
            </p>
            <p className="flex items-center gap-2 text-text-secondary">
              <User size={15} className="text-gold/70" /> Account email: {request.userEmail}
            </p>
          </div>

          <div className="mb-6">
            <h2 className="text-xs uppercase tracking-wide text-text-secondary/70 mb-2">Message</h2>
            <p className="text-text-secondary leading-relaxed whitespace-pre-line">{request.message}</p>
          </div>

          {!isPending && request.reviewNote && (
            <div className="rounded-xl border border-border bg-bg p-4 mb-6">
              <p className="text-xs text-text-secondary/70 uppercase tracking-wide mb-1">
                Review note from {request.reviewedByName}
              </p>
              <p className="text-sm text-text-secondary">{request.reviewNote}</p>
              <p className="text-xs text-text-secondary/60 mt-2">
                Reviewed {formatEventDateTime(request.reviewedAt)}
              </p>
            </div>
          )}

          {isPending && (
            <div>
              <Textarea
                label="Note to applicant (optional)"
                rows={3}
                placeholder="Add context for your decision — this gets included in their notification email."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <div className="flex gap-3 mt-4">
                <Button
                  variant="primary"
                  leftIcon={<CheckCircle2 size={16} />}
                  isLoading={submitting === "APPROVED"}
                  disabled={submitting === "DECLINED"}
                  onClick={() => decide("APPROVED")}
                >
                  Approve
                </Button>
                <Button
                  variant="danger"
                  leftIcon={<XCircle size={16} />}
                  isLoading={submitting === "DECLINED"}
                  disabled={submitting === "APPROVED"}
                  onClick={() => decide("DECLINED")}
                >
                  Decline
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
