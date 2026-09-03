// Velvet Marquee style reminder: editorial asymmetry, warm marquee amber, tactile cinema-lounge atmosphere.
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Film, MapPin, Search, Star, Ticket, ArrowUpRight, Loader2, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, valueOf } from "../lib/api";

const heroImage = "/manus-storage/velvet-marquee-hero_efd674d2.jpg";
const fallbackPosters = [
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=85",
];

function Header() {
  return <header className="relative z-10 flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-10 lg:px-16">
    <Link href="/" className="flex items-center gap-3" aria-label="Velvet Marquee home">
      <span className="grid h-10 w-10 place-items-center bg-[#f4b942] text-[#0b0b0c] shadow-[0_0_30px_rgba(244,185,66,.22)]"><img src="/manus-storage/velvet-marquee-mark_387b2d8a.png" alt="" className="brand-mark" /></span>
      <span className="font-display text-sm font-bold uppercase tracking-[0.24em]">Velvet<br/><span className="text-[#f4b942]">Marquee</span></span>
    </Link>
    <nav className="hidden items-center gap-8 text-[11px] font-bold uppercase tracking-[0.2em] text-white/60 md:flex">
      <a className="text-white" href="#now-showing">Now showing</a><a href="#how-it-works" className="transition-colors hover:text-[#f4b942]">How it works</a>
    </nav>
    <div className="flex items-center gap-2 text-xs text-white/50"><MapPin size={15} className="text-[#f4b942]"/> Mumbai <span className="hidden sm:inline">·</span><span className="hidden sm:inline">Select a city</span></div>
  </header>;
}

function MovieCard({ movie, index }: { movie: any; index: number }) {
  const title = valueOf(movie, ["title", "name"], "Untitled feature");
  const poster = valueOf(movie, ["posterUrl", "poster", "imageUrl", "image"], fallbackPosters[index % fallbackPosters.length]);
  const genre = valueOf(movie, ["genre", "genres", "category"], "Drama");
  const runtime = valueOf(movie, ["runtime", "duration", "durationMinutes"], "—");
  const rating = valueOf(movie, ["rating", "imdbRating", "score"], "—");
  const id = valueOf(movie, ["id", "movieId"], "");
  return <article className="group overflow-hidden border border-white/10 bg-[#111216] transition-all duration-200 hover:-translate-y-1 hover:border-[#f4b942]/50 hover:shadow-[0_16px_50px_rgba(0,0,0,.35)]">
    <div className="relative aspect-[4/5] overflow-hidden bg-[#18191d]">
      <img src={poster} alt={`${title} poster`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" onError={(event) => { event.currentTarget.src = fallbackPosters[index % fallbackPosters.length]; }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      <div className="absolute left-3 top-3 bg-[#08090b]/85 px-2 py-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#f4b942]">In cinemas</div>
      <div className="absolute bottom-3 left-4 flex items-center gap-1 text-xs font-bold"><Star size={13} fill="#f4b942" className="text-[#f4b942]"/> {rating}</div>
    </div>
    <div className="p-4"><div className="mb-2 flex items-start justify-between gap-3"><h3 className="font-display text-lg font-bold leading-tight">{title}</h3><ArrowUpRight size={17} className="shrink-0 text-white/30 transition group-hover:text-[#f4b942]"/></div>
      <p className="mb-4 text-xs text-white/50">{genre} <span className="px-1 text-white/20">·</span> {runtime}{String(runtime).match(/^\d+$/) ? " min" : ""}</p>
      <Link href={`/showtimes.html?movieId=${id}`} className="flex w-full items-center justify-center gap-2 bg-[#f4b942] px-4 py-3 text-xs font-extrabold uppercase tracking-[.16em] text-[#15100a] transition hover:bg-[#ffd36c] active:scale-[.98]"><Ticket size={15}/> Book tickets</Link>
    </div>
  </article>;
}

export default function Home() {
  const [movies, setMovies] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [query, setQuery] = useState(""); const [error, setError] = useState("");
  const fetchMovies = async () => { setLoading(true); setError(""); try { const result = await apiFetch<any>("/api/shows"); setMovies(Array.isArray(result) ? result : valueOf(result, ["content", "shows", "data"], [])); } catch (err) { setError("We couldn’t reach the show catalog. Check that Spring Boot is running on port 8085."); toast.error("Show catalog unavailable"); } finally { setLoading(false); } };
  useEffect(() => { fetchMovies(); }, []);
  const filtered = useMemo(() => movies.filter((movie) => String(valueOf(movie, ["title", "name"], "")).toLowerCase().includes(query.toLowerCase())), [movies, query]);
  return <main className="min-h-screen overflow-hidden"><Header/>
    <section className="relative min-h-[590px] border-b border-white/10"><img src={heroImage} alt="Velvet cinema seat under marquee light" className="absolute inset-0 h-full w-full object-cover opacity-65"/><div className="absolute inset-0 bg-gradient-to-r from-[#08090b] via-[#08090b]/75 to-transparent"/><div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_32%,rgba(244,185,66,.17),transparent_24%)]"/>
      <div className="relative mx-auto flex min-h-[590px] max-w-[1400px] items-center px-5 py-20 sm:px-10 lg:px-16"><div className="max-w-2xl"><p className="mb-6 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.3em] text-[#f4b942]"><span className="h-px w-10 bg-[#f4b942]"/> The city is watching</p><h1 className="font-display text-5xl font-black leading-[.94] tracking-[-.04em] sm:text-7xl lg:text-[7.2rem]">Tonight’s<br/><span className="text-[#f4b942]">stories.</span></h1><p className="mt-8 max-w-md text-base leading-7 text-white/65 sm:text-lg">Curated films, the best seats, and just enough anticipation. Your next cinema night starts here.</p><div className="mt-10 flex flex-wrap gap-4"><a href="#now-showing" className="bg-[#f4b942] px-6 py-4 text-xs font-extrabold uppercase tracking-[.18em] text-[#15100a] transition hover:bg-[#ffd36c] active:scale-[.98]">Browse films</a><div className="flex items-center gap-3 border border-white/15 px-5 py-4 text-xs text-white/55"><Film size={16} className="text-[#f4b942]"/> Book in under 2 minutes</div></div></div></div>
      <div className="absolute bottom-7 right-6 hidden text-right text-[10px] font-bold uppercase tracking-[.24em] text-white/40 md:block"><span className="text-[#f4b942]">01</span> / the opening frame<br/>Mumbai · India</div>
    </section>
    <section id="now-showing" className="mx-auto max-w-[1400px] px-5 py-20 sm:px-10 lg:px-16"><div className="mb-10 flex flex-col justify-between gap-5 border-b border-white/10 pb-7 sm:flex-row sm:items-end"><div><p className="mb-3 text-[11px] font-bold uppercase tracking-[.28em] text-[#f4b942]">The programme</p><h2 className="font-display text-4xl font-bold tracking-[-.03em] sm:text-5xl">Now showing</h2></div><label className="flex w-full max-w-xs items-center gap-3 border-b border-white/20 pb-3 text-white/50 focus-within:border-[#f4b942]"><Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search titles" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"/></label></div>
      {loading ? <div className="grid place-items-center py-24 text-white/50"><Loader2 className="mb-3 animate-spin text-[#f4b942]"/><p className="text-sm">Pulling tonight’s programme…</p></div> : error ? <div className="theatre-notice p-6 text-sm text-[#e8d9c6]"><p>{error}</p><button onClick={fetchMovies} className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-[#f4b942]"><RefreshCcw size={14}/> Try again</button></div> : filtered.length ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{filtered.map((movie, index) => <MovieCard key={valueOf(movie, ["id", "movieId"], index)} movie={movie} index={index}/>)}</div> : <div className="border border-dashed border-white/15 py-20 text-center text-white/50">No films match that search.</div>}
    </section>
    <section id="how-it-works" className="border-y border-white/10 bg-[#0d0e11] px-5 py-16 sm:px-10 lg:px-16"><div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-[1fr_2fr] md:items-end"><div><p className="mb-3 text-[11px] font-bold uppercase tracking-[.28em] text-[#f4b942]">Keep it simple</p><h2 className="font-display text-3xl font-bold">Choose your view.<br/>We’ll keep the lights low.</h2></div><div className="grid gap-7 sm:grid-cols-3">{[["01","Pick a film","Find the story that fits tonight."],["02","Choose a seat","See the room before you settle in."],["03","Show your ticket","A simple confirmation, no fuss."]].map(([number, title, text]) => <div key={number} className="border-t border-white/15 pt-4"><span className="text-xs font-bold text-[#f4b942]">{number}</span><h3 className="mt-4 font-display font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-white/45">{text}</p></div>)}</div></div></section>
    <footer className="flex flex-col justify-between gap-5 px-5 py-8 text-[10px] font-bold uppercase tracking-[.2em] text-white/30 sm:flex-row sm:px-10 lg:px-16"><span>© 2026 Velvet Marquee</span><span>Made for the big screen</span></footer>
  </main>;
}
