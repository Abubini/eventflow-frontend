import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MessageSquare, RotateCcw } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Badge } from "../../components/common/Badge";
import { OrganizerRequestForm } from "../../components/organizer-request/OrganizerRequestForm";
import { organizerService } from "../../services/organizer.service";
import { useAuth } from "../../context/AuthContext";
import { requestStatusBadge } from "../../utils/badges";
import { formatEventDateTime } from "../../utils/date";
import type { OrganizerRequestDTO } from "../../types";

export default function OrganizerRequestStatusPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<OrganizerRequestDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequestAgain, setShowRequestAgain] = useState(false);

  const load = () => {
    setLoading(true);
    organizerService
      .getMine(0, 20)
      .then((res) => setRequests(res.content))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  // Requests come back newest first; the backend only blocks a new
  // submission while a PENDING request exists, so "request again" is
  // available whenever the most recent request isn't still pending.
  const mostRecent = requests[0];
  const canRequestAgain = !mostRecent || mostRecent.status !== "PENDING";

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Organizer requests</h1>
        <p className="text-text-secondary mt-1">Track the status of your organizer access request.</p>
      </div>

      {loading ? (
        <Loader label="Loading your requests…" />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={<Mail size={36} />}
          title="No requests yet"
          description="You haven't applied for organizer access. Submit a request to start hosting your own events."
          action={
            <Link to="/become-organizer">
              <Button size="sm">Become an organizer</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const badge = requestStatusBadge(req.status);
            return (
              <Card key={req.id} className="p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                  <div>
                    <p className="font-medium text-text">{req.name}</p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Submitted {formatEventDateTime(req.createdAt)}
                    </p>
                  </div>
                  <Badge label={badge.label} className={badge.className} />
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{req.message}</p>
                {req.reviewNote && (
                  <div className="mt-4 pt-4 border-t border-border flex gap-2">
                    <MessageSquare size={15} className="text-gold/70 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-text-secondary/70 uppercase tracking-wide mb-1">
                        Note from {req.reviewedByName ?? "the team"}
                      </p>
                      <p className="text-sm text-text-secondary">{req.reviewNote}</p>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}

          {canRequestAgain && !showRequestAgain && (
            <div className="pt-2">
              <Button
                variant="secondary"
                leftIcon={<RotateCcw size={16} />}
                onClick={() => setShowRequestAgain(true)}
              >
                {mostRecent?.status === "DECLINED" ? "Submit a new request" : "Request again"}
              </Button>
            </div>
          )}

          {canRequestAgain && showRequestAgain && (
            <Card className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-display text-lg font-semibold text-text">New organizer request</h2>
                  <p className="text-sm text-text-secondary mt-1">
                    You can submit a new request any time your last one isn't still pending.
                  </p>
                </div>
              </div>
              <OrganizerRequestForm
                defaultValues={{ name: user?.name ?? "", email: user?.email ?? "" }}
                submitLabel="Submit new request"
                onSubmitted={() => {
                  setShowRequestAgain(false);
                  load();
                }}
              />
            </Card>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}