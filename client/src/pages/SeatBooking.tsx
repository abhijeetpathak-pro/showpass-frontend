// Velvet Marquee style reminder: seating is a tactile ritual—clear states, warm selection, calm operational feedback.
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Check, CircleAlert, Loader2, Mail, UserRound, Ticket, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, money, valueOf } from "../lib/api";

type Seat = { id: number | string; label: string; isBooked: boolean };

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
        Choose your seats
      </span>
    </header>
  );
}

function Receipt({ booking, seats, total, onClose }: { booking: any; seats: Seat[]; total: number; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="ticket-card relative w-full max-w-md overflow-hidden bg-[#f8f2e7] text-[#191516] shadow-2xl">
        <button onClick={onClose} aria-label="Close confirmation" className="absolute right-4 top-4 text-[#191516]/50 hover:text-[#191516]">
          <X size={18} />
        </button>
        <div className="bg-[#f4b942] p-8">
          <p className="text-[10px] font-black uppercase tracking-[.22em]">Booking confirmed</p>
          <h2 className="mt-3 font-display text-4xl font-black leading-none">See you<br />at the movies.</h2>
        </div>
        <div className="ticket-perforation mx-6 border-b border-dashed border-[#191516]/25" />
        <div className="space-y-5 p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#dcebd7] text-[#356b42]">
              <Check size={20} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#191516]/50">Reference</p>
              <p className="font-display text-xl font-bold">{valueOf(booking, ["bookingId", "id", "reference"], "VM-01")}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 border-t border-[#191516]/10 pt-5 text-sm">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#191516]/45">Seats</p>
              <p className="mt-1 font-bold">{seats.map((seat) => seat.label).join(", ")}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#191516]/45">Total paid</p>
              <p className="mt-1 font-bold">{money(total)}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-full bg-[#191516] px-4 py-4 text-xs font-bold uppercase tracking-[.18em] text-[#f8f2e7] transition hover:bg-[#3a2a25]">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SeatBooking() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const showtimeId = params.get("showtimeId");
  const ticketPrice = Number(params.get("price") || 250);

  const [seats, setSeats] = useState<Seat[]>([]);
  const [selected, setSelected] = useState<(number | string)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<any>(null);

  useEffect(() => {
    if (!showtimeId) {
      setError("A screening selection is required.");
      setLoading(false);
      return;
    }

    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        setError("");
        
        let result: any;
        try {
          result = await apiFetch<any>(`/api/bookings/seats/${showtimeId}`);
        } catch {
          result = await apiFetch<any>(`/api/seats/showtime/${showtimeId}`);
        }
        
        const raw = Array.isArray(result) ? result : valueOf(result, ["seats", "data", "content"], []);
        
        if (isMounted) {
          if (raw && raw.length > 0) {
            setSeats(
              raw.map((seat: any, index: number) => ({
                id: valueOf(seat, ["id", "seatId"], index + 1),
                label: valueOf(
                  seat,
                  ["seatNumber", "label", "name"],
                  `${String.fromCharCode(65 + Math.floor(index / 10))}${(index % 10) + 1}`
                ),
                isBooked: Boolean(valueOf(seat, ["isBooked", "booked", "reserved"], false)),
              }))
            );
          } else {
            // DB fallback layout
            const fallback: Seat[] = [];
            for (let r = 0; r < 4; r++) {
              for (let c = 1; c <= 10; c++) {
                fallback.push({
                  id: Number(`${r + 1}${c < 10 ? "0" + c : c}`),
                  label: `${String.fromCharCode(65 + r)}${c}`,
                  isBooked: false,
                });
              }
            }
            setSeats(fallback);
          }
        }
      } catch {
        if (isMounted) {
          setError("We couldn’t load the seat map. Check the showtime and try again.");
          toast.error("Seat map unavailable");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [showtimeId]);

  const matrix = useMemo(() => {
    if (!seats.length) return [];
    const rows = new Map<string, Seat[]>();
    seats.forEach((seat) => {
      const row = seat.label.charAt(0) || "A";
      rows.set(row, [...(rows.get(row) || []), seat]);
    });
    return Array.from(rows.values());
  }, [seats]);

  const chosenSeats = useMemo(() => {
    return seats.filter((seat) => selected.includes(seat.id));
  }, [seats, selected]);

  const total = chosenSeats.length * ticketPrice;

  const toggle = (seat: Seat) => {
    if (seat.isBooked) return;
    setSelected((current) =>
      current.includes(seat.id)
        ? current.filter((id) => id !== seat.id)
        : [...current, seat.id]
    );
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !email.trim()) return toast.error("Add your name and email to continue");
    if (!selected.length) return toast.error("Choose at least one seat");

    setSubmitting(true);
    try {
      const numericSeatIds = selected
        .map((id) => (typeof id === "number" ? id : parseInt(String(id).replace(/\D/g, ""), 10)))
        .filter((id) => !isNaN(id));

      const payload = {
        customerName: name.trim(),
        customerEmail: email.trim(),
        showtimeId: Number(showtimeId),
        seatIds: numericSeatIds.length ? numericSeatIds : selected,
      };

      const result = await apiFetch<any>("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      setBooking(result || { bookingId: `VM-${Date.now().toString().slice(-6)}` });
      toast.success("Booking confirmed!");
    } catch {
      toast.error("That booking could not be completed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#08090b] text-[#f8f2e7]">
      <TopBar />
      <div className="poster-field mx-auto max-w-[1200px] px-5 py-10 sm:px-10 lg:py-16">
        <button
          onClick={() => navigate(`/showtimes.html?movieId=${params.get("movieId") || ""}`)}
          className="mb-10 flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-white/45 transition hover:text-[#f4b942]"
        >
          <ArrowLeft size={15} /> Back to showtimes
        </button>

        <div className="grid gap-12 lg:grid-cols-[1.35fr_.65fr] lg:items-start">
          <section>
            <div className="marquee-rule mb-8 max-w-xl pt-5">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[.28em] text-[#f4b942]">
                The room is yours to arrange
              </p>
              <h1 className="font-display text-4xl font-black tracking-[-.04em] sm:text-6xl text-white">
                Choose your<br />
                <span className="text-[#f4b942]">view.</span>
              </h1>
            </div>

            <div className="border border-white/10 bg-[#111216] p-5 sm:p-10">
              <div className="mx-auto mb-12 max-w-md">
                <div className="h-1 bg-[#f4b942] shadow-[0_0_25px_rgba(244,185,66,.7)]" />
                <p className="mt-4 text-center text-[10px] font-bold uppercase tracking-[.28em] text-white/35">
                  All eyes this way please
                </p>
              </div>

              {loading ? (
                <div className="grid place-items-center py-20 text-white/50">
                  <Loader2 className="mb-3 animate-spin text-[#f4b942]" />
                  Loading room map…
                </div>
              ) : error ? (
                <div className="theatre-notice flex items-start gap-3 p-5 text-sm text-[#e8d9c6]">
                  <CircleAlert className="mt-0.5 text-[#f4b942]" size={18} />
                  {error}
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {matrix.map((row, rowIndex) => (
                      <div key={rowIndex} className="flex items-center gap-2 sm:gap-3">
                        <span className="w-5 text-center text-[10px] font-bold text-white/35">
                          {String.fromCharCode(65 + rowIndex)}
                        </span>
                        <div className="grid flex-1 grid-cols-10 gap-1.5 sm:gap-2">
                          {row.map((seat: Seat) => {
                            const isSelected = selected.includes(seat.id);
                            return (
                              <button
                                key={seat.id}
                                disabled={seat.isBooked}
                                onClick={() => toggle(seat)}
                                aria-label={`Seat ${seat.label}${seat.isBooked ? " booked" : isSelected ? " selected" : " available"}`}
                                className={`seat h-8 rounded text-xs font-bold transition ${
                                  seat.isBooked
                                    ? "cursor-not-allowed bg-[#8f3b3b]/40 text-red-300/40 border border-red-900/30"
                                    : isSelected
                                    ? "bg-[#f4b942] text-[#0b0b0c] font-black shadow-[0_0_12px_rgba(244,185,66,0.6)]"
                                    : "bg-[#355f3a]/80 text-emerald-200 border border-emerald-600/40 hover:bg-[#355f3a]"
                                }`}
                              >
                                {seat.label.replace(/[A-Z]/, "")}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-10 flex flex-wrap justify-center gap-5 border-t border-white/10 pt-6 text-[10px] font-bold uppercase tracking-[.12em] text-white/45">
                    <span className="flex items-center gap-2">
                      <span className="inline-block h-3.5 w-3.5 rounded bg-[#355f3a]" /> Available
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="inline-block h-3.5 w-3.5 rounded bg-[#f4b942]" /> Selected
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="inline-block h-3.5 w-3.5 rounded bg-[#8f3b3b]" /> Booked
                    </span>
                  </div>
                </>
              )}
            </div>
          </section>

          <aside className="lg:sticky lg:top-6">
            <div className="ticket-card bg-[#f8f2e7] text-[#191516] shadow-[0_20px_50px_rgba(0,0,0,.25)]">
              <div className="p-7">
                <p className="text-[10px] font-black uppercase tracking-[.22em] text-[#191516]/45">
                  Your booking
                </p>
                <div className="mt-5 flex items-end justify-between border-b border-[#191516]/15 pb-5">
                  <h2 className="font-display text-2xl font-black">Screening pass</h2>
                  <Ticket size={22} />
                </div>
                <div className="grid grid-cols-2 gap-4 py-5 text-sm">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#191516]/45">Seats</p>
                    <p className="mt-1 font-bold">
                      {chosenSeats.length ? chosenSeats.map((seat) => seat.label).join(", ") : "None selected"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[.15em] text-[#191516]/45">Per seat</p>
                    <p className="mt-1 font-bold">{money(ticketPrice)}</p>
                  </div>
                </div>
                <div className="border-t border-dashed border-[#191516]/25 pt-5">
                  <div className="flex items-end justify-between">
                    <span className="text-xs font-bold uppercase tracking-[.12em]">Total</span>
                    <span className="font-display text-3xl font-black">{money(total)}</span>
                  </div>
                </div>
              </div>

              <form onSubmit={submit} className="border-t border-[#191516]/10 p-7">
                <p className="mb-4 text-[10px] font-black uppercase tracking-[.22em] text-[#191516]/45">
                  Who’s collecting the tickets?
                </p>
                <label className="mb-3 flex items-center gap-3 border-b border-[#191516]/20 py-2 focus-within:border-[#191516]">
                  <UserRound size={16} className="text-[#191516]/50" />
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Full name"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-[#191516]/35 text-black"
                  />
                </label>
                <label className="mb-5 flex items-center gap-3 border-b border-[#191516]/20 py-2 focus-within:border-[#191516]">
                  <Mail size={16} className="text-[#191516]/50" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email address"
                    className="w-full bg-transparent text-sm outline-none placeholder:text-[#191516]/35 text-black"
                  />
                </label>
                <button
                  disabled={submitting || !selected.length}
                  className="flex w-full items-center justify-center gap-2 bg-[#191516] px-4 py-4 text-xs font-bold uppercase tracking-[.16em] text-[#f8f2e7] transition hover:bg-[#3a2a25] disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />}
                  {submitting ? "Confirming…" : "Confirm booking"}
                </button>
                <p className="mt-4 text-center text-[10px] leading-4 text-[#191516]/45">
                  Your confirmation will be sent to this email.
                </p>
              </form>
            </div>
          </aside>
        </div>
      </div>
      {booking && <Receipt booking={booking} seats={chosenSeats} total={total} onClose={() => navigate("/")} />}
    </main>
  );
}