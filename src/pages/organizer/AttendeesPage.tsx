import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Search, Download, Users2 } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Input } from "../../components/common/Input";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Pagination } from "../../components/common/Pagination";
import { eventService } from "../../services/event.service";
import { registrationService } from "../../services/registration.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import type { EventDTO, UserDTO } from "../../types";

export default function AttendeesPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [event, setEvent] = useState<EventDTO | null>(null);
  const [attendees, setAttendees] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState("");

  const loadPage = (p: number) => {
    if (!id) return;
    setLoading(true);
    registrationService
      .getAttendees(id, p, 20)
      .then((res) => {
        setAttendees(res.content);
        setTotalPages(res.totalPages);
        setPage(res.number);
      })
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load attendees."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!id) return;
    eventService.getById(id).then(setEvent).catch(() => {});
    loadPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const filtered = useMemo(() => {
    if (!query.trim()) return attendees;
    const q = query.toLowerCase();
    return attendees.filter((a) => a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q));
  }, [attendees, query]);

  const exportCsv = () => {
    const rows = [["Name", "Email", "Role", "Active"], ...filtered.map((a) => [a.name, a.email, a.role, a.active ? "Yes" : "No"])];
    const csv = rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendees-${event?.title?.replace(/\s+/g, "-").toLowerCase() ?? id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Attendees</h1>
        <p className="text-text-secondary mt-1">{event?.title}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Search by name or email…"
            leftIcon={<Search size={16} />}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <Button variant="secondary" leftIcon={<Download size={16} />} onClick={exportCsv}>
          Export CSV
        </Button>
      </div>

      {loading ? (
        <Loader label="Loading attendees…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users2 size={36} />}
          title={query ? "No matching attendees" : "No attendees yet"}
          description={query ? "Try a different search term." : "Once people register, they'll show up here."}
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-text-secondary text-xs uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id} className="border-b border-border last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3 text-text font-medium">{a.name}</td>
                    <td className="px-5 py-3 text-text-secondary">{a.email}</td>
                    <td className="px-5 py-3 text-text-secondary">{a.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          {!query && <Pagination page={page} totalPages={totalPages} onPageChange={loadPage} />}
        </>
      )}
    </DashboardLayout>
  );
}
