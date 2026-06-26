import { useEffect, useState, type FormEvent } from "react";
import { Search, MapPin, CalendarX } from "lucide-react";
import { EventCard } from "./EventCard";
import { Input } from "../common/Input";
import { Button } from "../common/Button";
import { Loader } from "../common/Loader";
import { EmptyState } from "../common/EmptyState";
import { Pagination } from "../common/Pagination";
import { eventService } from "../../services/event.service";
import type { EventDTO } from "../../types";

export function EventBrowser() {
  const [events, setEvents] = useState<EventDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [isSearchMode, setIsSearchMode] = useState(false);

  const loadList = (p: number) => {
    setLoading(true);
    eventService
      .list(p, 9, "dateTime")
      .then((res) => {
        setEvents(res.content);
        setTotalPages(res.totalPages);
        setPage(res.number);
      })
      .catch(() => {
        setEvents([]);
        setTotalPages(0);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadList(0);
  }, []);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!keyword.trim() && !location.trim()) {
      setIsSearchMode(false);
      loadList(0);
      return;
    }
    setLoading(true);
    setIsSearchMode(true);
    try {
      const results = await eventService.search({
        keyword: keyword.trim() || undefined,
        location: location.trim() || undefined,
        status: "PUBLISHED",
      });
      setEvents(results);
      setTotalPages(0);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setKeyword("");
    setLocation("");
    setIsSearchMode(false);
    loadList(0);
  };

  return (
    <>
      <form
        onSubmit={handleSearch}
        className="flex flex-col sm:flex-row gap-3 mb-10 bg-card border border-border rounded-2xl p-4"
      >
        <div className="flex-1">
          <Input
            placeholder="Search by keyword…"
            leftIcon={<Search size={16} />}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <Input
            placeholder="Filter by location…"
            leftIcon={<MapPin size={16} />}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <Button type="submit" leftIcon={<Search size={16} />}>
          Search
        </Button>
        {isSearchMode && (
          <Button type="button" variant="ghost" onClick={clearSearch}>
            Clear
          </Button>
        )}
      </form>

      {loading ? (
        <Loader label="Finding events…" />
      ) : events.length === 0 ? (
        <EmptyState
          icon={<CalendarX size={40} />}
          title="No events found"
          description={
            isSearchMode
              ? "Try a different keyword or location."
              : "There are no published events right now. Check back soon."
          }
          action={
            isSearchMode ? (
              <Button variant="secondary" onClick={clearSearch}>
                Clear search
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          {!isSearchMode && <Pagination page={page} totalPages={totalPages} onPageChange={loadList} />}
        </>
      )}
    </>
  );
}