import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ticket, QrCode, X, Download } from "lucide-react";
import { Card } from "../common/Card";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";
import { Loader } from "../common/Loader";
import { EmptyState } from "../common/EmptyState";
import { Modal } from "../common/Modal";
import { TicketCard } from "./TicketCard";
import { Pagination } from "../common/Pagination";
import { registrationService } from "../../services/registration.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { regStatusBadge } from "../../utils/badges";
import { formatEventDateTime } from "../../utils/date";
import type { RegistrationDTO, TicketDTO } from "../../types";

interface TicketsViewProps {
  /** Where the "Browse events" empty-state CTA should send the person. */
  browseEventsPath: string;
}

export function TicketsView({ browseEventsPath }: TicketsViewProps) {
  const { showToast } = useToast();
  const [registrations, setRegistrations] = useState<RegistrationDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [activeTicket, setActiveTicket] = useState<TicketDTO | null>(null);
  const [ticketLoading, setTicketLoading] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<RegistrationDTO | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadPage = (p: number) => {
    setLoading(true);
    registrationService
      .getMyRegistrations(p, 10)
      .then((res) => {
        setRegistrations(res.content);
        setTotalPages(res.totalPages);
        setPage(res.number);
      })
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load your tickets."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const viewTicket = async (reg: RegistrationDTO) => {
    setTicketLoading(reg.id);
    try {
      const ticket = await registrationService.getTicket(reg.eventId);
      setActiveTicket(ticket);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't load this ticket."), "error");
    } finally {
      setTicketLoading(null);
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await registrationService.cancel(cancelTarget.eventId);
      showToast("Registration cancelled.", "success");
      setCancelTarget(null);
      loadPage(page);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't cancel this registration."), "error");
    } finally {
      setCancelling(false);
    }
  };

  const downloadQr = () => {
    if (!activeTicket?.qrCodeBase64) return;
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${activeTicket.qrCodeBase64}`;
    link.download = `ticket-${activeTicket.ticketCode}.png`;
    link.click();
  };

  return (
    <>
      {loading ? (
        <Loader label="Loading your tickets…" />
      ) : registrations.length === 0 ? (
        <EmptyState
          icon={<Ticket size={36} />}
          title="No tickets yet"
          description="Once you register for an event, your tickets will show up here."
          action={
            <Link to={browseEventsPath} className="text-sm font-medium text-gold hover:underline">
              Browse events →
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {registrations.map((r) => {
              const badge = regStatusBadge(r.status);
              return (
                <Card key={r.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <p className="font-medium text-text">{r.eventTitle}</p>
                    <p className="text-xs text-text-secondary mt-1">
                      {r.attendeeCount} {r.attendeeCount === 1 ? "attendee" : "attendees"} · Registered{" "}
                      {formatEventDateTime(r.registeredAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge label={badge.label} className={badge.className} />
                    {r.status === "CONFIRMED" && (
                      <>
                        <Button
                          size="sm"
                          variant="secondary"
                          leftIcon={<QrCode size={15} />}
                          isLoading={ticketLoading === r.id}
                          onClick={() => viewTicket(r)}
                        >
                          Ticket
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={<X size={15} />}
                          onClick={() => setCancelTarget(r)}
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={loadPage} />
        </>
      )}

      <Modal isOpen={!!activeTicket} onClose={() => setActiveTicket(null)} title="Your ticket">
        {activeTicket && (
          <div className="flex flex-col items-center gap-4">
            <TicketCard ticket={activeTicket} />
            <Button variant="secondary" leftIcon={<Download size={16} />} onClick={downloadQr}>
              Download QR code
            </Button>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel registration">
        <p className="text-sm text-text-secondary mb-6">
          Are you sure you want to cancel your registration for{" "}
          <span className="text-text font-medium">{cancelTarget?.eventTitle}</span>? This can't be
          undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" onClick={() => setCancelTarget(null)}>
            Keep registration
          </Button>
          <Button variant="danger" isLoading={cancelling} onClick={confirmCancel}>
            Cancel registration
          </Button>
        </div>
      </Modal>
    </>
  );
}