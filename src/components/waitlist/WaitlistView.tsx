import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, X, Bell } from "lucide-react";
import { Card } from "../common/Card";
import { Button } from "../common/Button";
import { Loader } from "../common/Loader";
import { EmptyState } from "../common/EmptyState";
import { registrationService } from "../../services/registration.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { formatEventDateTime } from "../../utils/date";
import type { WaitlistDTO } from "../../types";

interface WaitlistViewProps {
  /** Where the "Browse events" empty-state CTA should send the person. */
  browseEventsPath: string;
}

export function WaitlistView({ browseEventsPath }: WaitlistViewProps) {
  const { showToast } = useToast();
  const [entries, setEntries] = useState<WaitlistDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [leavingId, setLeavingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    registrationService
      .getMyWaitlist()
      .then(setEntries)
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load your waitlist."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leave = async (entry: WaitlistDTO) => {
    setLeavingId(entry.id);
    try {
      await registrationService.leaveWaitlist(entry.eventId);
      showToast("Left the waitlist.", "success");
      setEntries((prev) => prev.filter((e) => e.id !== entry.id));
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't leave the waitlist."), "error");
    } finally {
      setLeavingId(null);
    }
  };

  if (loading) return <Loader label="Loading your waitlist…" />;

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={<Clock size={36} />}
        title="You're not waiting on anything"
        description="When an event is full, you can join its waitlist and we'll email you if a seat opens up."
        action={
          <Link to={browseEventsPath} className="text-sm font-medium text-gold hover:underline">
            Browse events →
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <Card key={entry.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <p className="font-medium text-text">{entry.eventTitle}</p>
            <p className="text-xs text-text-secondary mt-1">
              Joined waitlist {formatEventDateTime(entry.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {entry.notified && (
              <span className="flex items-center gap-1 text-xs text-gold font-medium">
                <Bell size={13} /> Notified
              </span>
            )}
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<X size={15} />}
              isLoading={leavingId === entry.id}
              onClick={() => leave(entry)}
            >
              Leave waitlist
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}