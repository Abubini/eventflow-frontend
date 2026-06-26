import { useEffect, useMemo, useState } from "react";
import { Search, Users as UsersIcon } from "lucide-react";
import { DashboardLayout } from "../../components/layout/DashboardLayout";
import { Card } from "../../components/common/Card";
import { Input } from "../../components/common/Input";
import { Select } from "../../components/common/Input";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Pagination } from "../../components/common/Pagination";
import { Badge } from "../../components/common/Badge";
import { userService } from "../../services/user.service";
import { useToast } from "../../context/ToastContext";
import { getApiErrorMessage } from "../../lib/api";
import { roleLabel } from "../../utils/badges";
import { formatShortDate } from "../../utils/date";
import type { UserDTO, UserRole } from "../../types";

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadPage = (p: number) => {
    setLoading(true);
    userService
      .listAll(p, 20)
      .then((res) => {
        setUsers(res.content);
        setTotalPages(res.totalPages);
        setPage(res.number);
      })
      .catch(() => showToast(getApiErrorMessage(undefined, "Couldn't load users."), "error"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return users;
    const q = query.toLowerCase();
    return users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [users, query]);

  const changeRole = async (user: UserDTO, role: UserRole) => {
    if (role === user.role) return;
    setUpdatingId(user.id);
    try {
      const updated = await userService.updateRole(user.id, { role });
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      showToast(`${updated.name} is now ${roleLabel(role)}.`, "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Couldn't update this user's role."), "error");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-text">Users</h1>
        <p className="text-text-secondary mt-1">Search users and manage their role.</p>
      </div>

      <div className="mb-6 max-w-sm">
        <Input
          placeholder="Search by name or email…"
          leftIcon={<Search size={16} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <Loader label="Loading users…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<UsersIcon size={36} />}
          title={query ? "No matching users" : "No users found"}
          description={query ? "Try a different search term." : undefined}
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-text-secondary text-xs uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3 text-text font-medium">{u.name}</td>
                    <td className="px-5 py-3 text-text-secondary">{u.email}</td>
                    <td className="px-5 py-3 text-text-secondary">{formatShortDate(u.createdAt)}</td>
                    <td className="px-5 py-3">
                      <Badge
                        label={u.active ? "Active" : "Inactive"}
                        className={
                          u.active
                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                            : "bg-zinc-500/15 text-zinc-400 border-zinc-500/30"
                        }
                      />
                    </td>
                    <td className="px-5 py-3">
                      <Select
                        value={u.role}
                        disabled={updatingId === u.id}
                        onChange={(e) => changeRole(u, e.target.value as UserRole)}
                        className="h-9 text-xs min-w-[140px]"
                      >
                        <option value="ATTENDEE">Attendee</option>
                        <option value="ORGANIZER">Organizer</option>
                        <option value="STAFF">Staff</option>
                      </Select>
                    </td>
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
