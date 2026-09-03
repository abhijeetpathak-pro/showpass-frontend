// Velvet Marquee style reminder: treat each theater listing like an editorial programme card with clear amber actions.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Clock3, MapPin, Ticket, Loader2, CircleAlert, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatTime, money, valueOf } from "../lib/api";

function TopBar() {
  return (
    <header className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-10 lg:px-16">
      <Link href="/" className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center bg-[#f4b942] text-[#0b0b0c]">
          <Ticket size={18} />
        </span>
        <span className="font-display text-xs font-bold uppercase tracking-[.2em]">
          Velvet <span className="text-[#f4b942]">Marquee</span>
        </span>
      </Link>
      <span className="text-[10px] font-bold uppercase tracking-[.2em] text-white/35">
        Select a screening
      </span>
    </header>
  );
}

export default function Showtimes() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get("movieId");

  const [showtimes, setShowtimes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!movieId) {
      setError("A movie selection is required.");
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const result = await apiFetch<any>(`/api/showtimes/movie/${movieId}`);
        setShowtimes(
          Array.isArray(result)
            ? result
            : valueOf(result, ["content", "showtimes", "data"], [])
        );
      } catch {
        setError(
          "We couldn’t load screenings for this film. Make sure the API is available and try again."
        );
        toast.error("Showtimes unavailable");
      } finally {
        setLoading(false);
      }
    })();
  }, [movieId]);

  // Group showtimes by Theater Name safely
  const groups = useMemo(() => {
    const map = new Map<string, any[]>();
    showtimes.forEach((item) => {
      // Theater object check: string hai ya object
      let theaterName = "Cinema location";
      if (item.theater && typeof item.theater === "object") {
        theaterName = item.theater.name || item.theater.theaterName || "Cinema location";
      } else if (item.theaterName) {
        theaterName = item.theaterName;
      } else if (typeof item.theater === "string") {
        theaterName = item.theater;
      }

      map.set(theaterName, [...(map.get(theaterName) || []), item]);
    });
    return Array.from(map.entries());
  }, [showtimes]);

  return (
    <main className="min-h-screen">
      <TopBar />
      <div className="poster-field mx-auto max-w-[1100px] px-5 py-12 sm:px-10 lg:py-20">
        <button
          onClick={() => navigate("/")}
          className="mb-12 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-white/45 transition hover:text-[#f4b942]"
        >
          <ArrowLeft size={15} /> Back to films
        </button>

        <div className="marquee-rule mb-12 max-w-2xl pt-5">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[.28em] text-[#f4b942]">
            The house lights are down
          </p>
          <h1 className="font-display text-5xl font-black tracking-[-.04em] sm:text-7xl">
            Pick a<br />
            <span className="text-[#f4b942]">screening.</span>
          </h1>
          <p className="mt-6 text-sm leading-7 text-white/50">
            Choose a cinema and time. Prices are shown per seat and confirmed
            before you book.
          </p>
        </div>

        {loading ? (
          <div className="grid place-items-center py-24 text-white/50">
            <Loader2 className="mb-3 animate-spin text-[#f4b942]" />
            <p className="text-sm">Finding the best rooms…</p>
          </div>
        ) : error ? (
          <div className="theatre-notice p-6 text-sm text-[#e8d9c6]">
            <div className="flex items-center gap-3">
              <CircleAlert className="text-[#f4b942]" size={18} />
              {error}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 text-xs font-bold uppercase tracking-[.16em] text-[#f4b942]"
            >
              Reload screenings
            </button>
          </div>
        ) : groups.length ? (
          <div className="space-y-5">
            {groups.map(([theaterName, items]) => {
              const firstItem = items[0];
              const locationStr =
                firstItem?.theater?.address ||
                firstItem?.theater?.city ||
                valueOf(firstItem, ["address", "city", "location"], "Location details unavailable");

              return (
                <section
                  key={theaterName}
                  className="border border-white/10 bg-[#111216] p-5 sm:p-7"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start">
                    <div>
                      <h2 className="font-display text-2xl font-bold">
                        {theaterName}
                      </h2>
                      <p className="mt-2 flex items-center gap-2 text-xs text-white/45">
                        <MapPin size={14} className="text-[#f4b942]" />
                        {locationStr}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-[.18em] text-white/35">
                      Screen{" "}
                      {valueOf(firstItem, ["screenNumber", "screen", "auditorium"], "—")}
                    </span>
                  </div>

                  <div className="grid gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((item: any, index: number) => {
                      const id = valueOf(item, ["id", "showtimeId"], index);
                      const price = valueOf(item, ["ticketPrice", "price", "amount"], 0);

                      return (
                        <Link
  key={id}
  href={`/seat-booking.html?showtimeId=${id}&price=${price}`}
  className="group flex items-center justify-between border border-white/10 px-4 py-4 transition hover:border-[#f4b942] hover:bg-[#f4b942]/10"
>
                          <span>
                            <span className="flex items-center gap-2 font-display text-lg font-bold">
                              <Clock3 size={16} className="text-[#f4b942]" />
                              {formatTime(
                                valueOf(item, ["showtime", "startTime", "time"], "")
                              )}
                            </span>
                            <span className="mt-1 block text-[11px] text-white/40">
                              {money(price)} · Screen{" "}
                              {valueOf(item, ["screenNumber", "screen", "auditorium"], "—")}
                            </span>
                          </span>
                          <ChevronRight
                            size={17}
                            className="text-white/25 transition group-hover:translate-x-1 group-hover:text-[#f4b942]"
                          />
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="border border-dashed border-white/15 py-20 text-center text-white/50">
            No screenings are listed for this film yet.
          </div>
        )}
      </div>
    </main>
  );
}