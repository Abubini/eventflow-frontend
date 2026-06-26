import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MessageSquare, ChevronRight } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Select } from "../../components/common/Input";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Badge } from "../../components/common/Badge";
import { Pagination } from "../../components/common/Pagination";
import { organizerService } from "../../services/organizer.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { requestStatusBadge } from "../../utils/badges";
import { formatEventDateTime } from "../../utils/date";
import type { OrganizerRequestDTO, RequestStatus } from "../../types";

export default function AdminOrganizerRequestsPage() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState<OrganizerRequestDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  // Default to showing the full history (all statuses) rather than just
  // pending ones, so approved/declined requests are visible without
  // switching filters first.
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "">("");

  const loadPage = (p: number) => {
    setLoading(true);
    organizerService
      .listAll(statusFilter || undefined, p, 20)
      .then((res) => {
        setRequests(res.content);
        setTotalPages(res.totalPages);
        setPage(res.number);
      })
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load requests."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  return (
    <DashboardLayout>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Organizer requests</h1>
          <p className="text-text-secondary mt-1">
            Full history of requests, with the details applicants submitted.
          </p>
        </div>
        <div className="w-48">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as RequestStatus | "")}>
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="DECLINED">Declined</option>
          </Select>
        </div>
      </div>

      {loading ? (
        <Loader label="Loading requests…" />
      ) : requests.length === 0 ? (
        <EmptyState icon={<Mail size={36} />} title="No requests found" description="Nothing matches this filter right now." />
      ) : (
        <>
          <div className="space-y-3">
            {requests.map((req) => {
              const badge = requestStatusBadge(req.status);
              return (
                <Link key={req.id} to={`/admin/organizer-requests/${req.id}`} className="block">
                  <Card className="p-5 hover:border-gold/40 transition-colors">
                    <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                      <div>
                        <p className="font-medium text-text">{req.name}</p>
                        <p className="text-xs text-text-secondary mt-0.5">
                          Submitted {formatEventDateTime(req.createdAt)} · Account: {req.userCurrentRole}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge label={badge.label} className={badge.className} />
                        <ChevronRight size={16} className="text-text-secondary/50" />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-text-secondary mb-3">
                      <span className="flex items-center gap-1.5">
                        <Mail size={13} className="text-gold/70" /> {req.email}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Phone size={13} className="text-gold/70" /> {req.phone}
                      </span>
                    </div>

                    <p className="text-sm text-text-secondary leading-relaxed line-clamp-3">{req.message}</p>

                    {req.status !== "PENDING" && req.reviewNote && (
                      <div className="mt-4 pt-4 border-t border-border flex gap-2">
                        <MessageSquare size={14} className="text-gold/70 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs text-text-secondary/70 uppercase tracking-wide mb-1">
                            Note from {req.reviewedByName ?? "the team"}
                          </p>
                          <p className="text-sm text-text-secondary line-clamp-2">{req.reviewNote}</p>
                        </div>
                      </div>
                    )}
                  </Card>
                </Link>
              );
            })}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={loadPage} />
        </>
      )}
    </DashboardLayout>
  );
}