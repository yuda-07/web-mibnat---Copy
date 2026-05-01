import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Star,
  Users,
  Calendar,
  Trophy,
  Music,
  Gamepad2,
  Dumbbell,
  Palette,
  Code2,
  ChevronRight,
  Zap,
  Shield,
  Globe,
  Play,
  Rocket,
  MonitorPlay,
  Camera,
  Loader2,
} from "lucide-react";
import { apiUrl } from "../api";

// Import all hero backgrounds
import bg1 from "../assets/hero-bg-1.jpg";
import bg2 from "../assets/hero-bg-2.jpg";
import bg3 from "../assets/hero-bg-3.jpg";
import bg4 from "../assets/hero-bg-4.jpg";
import bg5 from "../assets/hero-bg-5.jpg";
import bg6 from "../assets/hero-bg-6.jpg";

const HERO_BGS = [bg1, bg2, bg3, bg4, bg5, bg6];

/* ─── Static Data ───────────────────────────────── */
const STATS = [
  { num: "20+", label: "Klub Aktif" },
  { num: "1.2K", label: "Anggota" },
  { num: "50+", label: "Event / Tahun" },
  { num: "8", label: "Cabang Olahraga" },
];

const FEATURES = [
  {
    icon: <Rocket className="w-6 h-6 text-primary" />,
    title: "Beragam Klub",
    desc: "Dari Olahraga, Seni, hingga E-Sports. Kami punya tempat untuk semua bakatmu.",
    cta: "Lihat semua klub",
    href: "/clubs",
  },
  {
    icon: <Users className="w-6 h-6 text-secondary" />,
    title: "Komunitas Solid",
    desc: "Bertemu dan berkolaborasi dengan mahasiswa dari berbagai latar belakang.",
    cta: "Gabung sekarang",
    href: "/clubs",
  },
  {
    icon: <Calendar className="w-6 h-6 text-accent" />,
    title: "Event Rutin",
    desc: "Ikuti kompetisi, workshop, dan pagelaran seni yang diselenggarakan setiap bulan.",
    cta: "Lihat jadwal",
    href: "/events",
  },
];

const CLUB_ICON_MAP = {
  Olahraga: <Dumbbell className="w-5 h-5" />,
  Kesenian:  <Music className="w-5 h-5" />,
  Kreatif:   <Camera className="w-5 h-5" />,
  Games:     <Gamepad2 className="w-5 h-5" />,
};
const CLUB_COLOR_MAP = {
  Olahraga: "text-orange-400",
  Kesenian:  "text-pink-400",
  Kreatif:   "text-purple-400",
  Games:     "text-blue-400",
};

const EVENT_BG_MAP = {
  Rekrutmen:   "bg-primary",
  Workshop:    "bg-secondary",
  Kompetisi:   "bg-accent",
  Sosialisasi: "bg-purple-500",
  Lainnya:     "bg-slate-600",
};

/* ─── Reveal on Scroll Hook ─────────────────────── */
function RevealSection({ className, children, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 transform ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
      } ${className || ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ─── Component ─────────────────────────────────── */
export default function Home() {
  const [activeBg, setActiveBg]     = useState(0);
  const [mousePos, setMousePos]     = useState({ x: 0, y: 0 });
  const [achievements, setAchievements]     = useState([]);
  const [events, setEvents]         = useState([]);
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(true);

  // ── Background Slider ───────────────────────────
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBg((prev) => (prev + 1) % HERO_BGS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // ── Mouse Parallax ──────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      setMousePos({ x: (e.clientX / window.innerWidth - 0.5) * 20, y: (e.clientY / window.innerHeight - 0.5) * 20 });
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  // ── Fetch Achievements from API ─────────────────
  useEffect(() => {
    fetch(apiUrl("/api/achievements"))
      .then((r) => r.json())
      .then((data) => setAchievements(Array.isArray(data) ? data.slice(0, 6) : []))
      .catch(() => {})
      .finally(() => setLoadingAchievements(false));
  }, []);

  // ── Fetch Events from API ───────────────────────
  useEffect(() => {
    fetch(apiUrl("/api/events"))
      .then((r) => r.json())
      .then((data) => setEvents(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch(() => {})
      .finally(() => setLoadingEvents(false));
  }, []);

  return (
    <div className="space-y-32">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="relative min-h-[95vh] flex items-center overflow-hidden">
        {/* Background Slider */}
        <div className="absolute inset-0 -z-20">
          {HERO_BGS.map((bg, idx) => (
            <img
              key={idx}
              src={bg}
              alt={`Hero Background ${idx + 1}`}
              loading={idx === 0 ? "eager" : "lazy"}
              className={`absolute inset-0 w-full h-full object-cover object-[50%_35%] transition-all duration-1000 ease-in-out ${
                activeBg === idx ? "opacity-80 scale-100" : "opacity-0 scale-105"
              }`}
              style={{ filter: "contrast(1.05) saturate(1.1)" }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/60 to-transparent"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 flex flex-col items-start justify-center">
          <div className="space-y-8 z-10 max-w-4xl">
            <RevealSection>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Divisi Minat &amp; Bakat HMJ TI
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold leading-tight font-heading">
                Wujudkan <span className="text-primary italic">Passion</span> &amp; <br />
                <span className="text-secondary underline decoration-secondary/30">Prestasi</span> Anda
              </h1>
              <p className="text-lg text-slate-400 max-w-xl mt-6">
                Wadah bagi mahasiswa TI untuk berekspresi, berprestasi, dan menemukan komunitas
                yang sefrekuensi — dari Olahraga, Seni, hingga E-Sports.
              </p>
            </RevealSection>

            <RevealSection delay={200} className="flex flex-wrap gap-4">
              <Link to="/achievements" className="btn btn-primary px-8 py-4 text-lg group">
                Jelajahi Penghargaan
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/organization" className="btn btn-secondary px-8 py-4 text-lg">
                <Play className="w-5 h-5 fill-current" />
                Struktur Kami
              </Link>
            </RevealSection>

            <RevealSection delay={400} className="grid grid-cols-2 sm:grid-cols-4 gap-8 pt-8 border-t border-white/5">
              {STATS.map((s, i) => (
                <div key={i}>
                  <div className="text-3xl font-bold text-white">{s.num}</div>
                  <div className="text-sm text-slate-500">{s.label}</div>
                </div>
              ))}
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURES
      ══════════════════════════════════════ */}
      <section className="container mx-auto px-4">
        <RevealSection className="text-center mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold mb-4">Temukan Tempatmu</h2>
          <p className="text-slate-400 max-w-2xl mx-auto">Kami menyediakan berbagai platform untuk mendukung setiap langkah perkembangan bakatmu.</p>
        </RevealSection>
        <div className="grid md:grid-cols-3 gap-8">
          {FEATURES.map((f, i) => (
            <RevealSection key={i} delay={i * 100}>
              <div className="glass-panel p-8 h-full flex flex-col hover:border-primary/50 transition-colors group">
                <div className="p-4 bg-white/5 rounded-2xl w-fit mb-6 group-hover:bg-primary/10 transition-colors">
                  {f.icon}
                </div>
                <h3 className="text-2xl font-bold mb-4">{f.title}</h3>
                <p className="text-slate-400 mb-8 flex-grow">{f.desc}</p>
                <Link to={f.href} className="flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all">
                  {f.cta} <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </RevealSection>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          PENGHARGAAN (dari Database)
      ══════════════════════════════════════ */}
      <section className="bg-primary/5 py-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div>
              <h2 className="text-3xl font-bold mb-2">Penghargaan</h2>
              <p className="text-slate-400">Prestasi terbaik yang telah diraih divisi kami.</p>
            </div>
            <Link to="/achievements" className="btn btn-secondary">Lihat Semua Penghargaan</Link>
          </div>

          {loadingAchievements ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((item, i) => (
                <RevealSection key={item.id} delay={i * 50}>
                  <Link to="/achievements" className="glass-panel p-6 flex items-center gap-5 hover:bg-white/5 transition-colors border-white/5 group">
                    <div className="p-3 rounded-xl bg-yellow-400/10 text-yellow-400 group-hover:scale-110 transition-transform shrink-0">
                      <Trophy className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate group-hover:text-yellow-400 transition-colors">{item.title}</div>
                      <div className="text-xs text-slate-500 truncate">{item.event}</div>
                      {item.level && <span className="text-xs text-primary font-semibold">{item.level}</span>}
                    </div>
                  </Link>
                </RevealSection>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════
          PENGHARGAAN & EVENT MENDATANG
      ══════════════════════════════════════ */}
      <section className="container mx-auto px-4 grid lg:grid-cols-2 gap-16">

        {/* Penghargaan */}
        <div className="space-y-8">
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <Trophy className="text-primary" /> Penghargaan
          </h2>
          <div className="space-y-4">
            {[
              { title: "Juara 1 Nasional",    event: "Kompetisi E-Sports 2024",   icon: <Trophy className="text-yellow-400" /> },
              { title: "Penampilan Terbaik",  event: "Festival Seni Kampus 2024", icon: <Star className="text-slate-300" /> },
              { title: "Tim Terbaik",         event: "Liga Futsal Regional 2024", icon: <Shield className="text-amber-600" /> },
            ].map((a, i) => (
              <RevealSection key={i} delay={i * 100}>
                <div className="glass-panel p-6 flex items-center gap-6 border-white/5">
                  <div className="p-4 bg-white/5 rounded-xl">{a.icon}</div>
                  <div>
                    <h4 className="font-bold text-lg">{a.title}</h4>
                    <p className="text-slate-500 text-sm">{a.event}</p>
                  </div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>

        {/* Event Mendatang dari API */}
        <div className="space-y-8">
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <Calendar className="text-secondary" /> Event Mendatang
          </h2>
          {loadingEvents ? (
            <div className="flex items-center gap-3 text-slate-400 py-8">
              <Loader2 className="w-6 h-6 animate-spin" /> Memuat event...
            </div>
          ) : events.length === 0 ? (
            <p className="text-slate-500 py-8">Belum ada event mendatang.</p>
          ) : (
            <div className="space-y-4">
              {events.map((ev, i) => {
                const parts = (ev.date || "").split(" ");
                const bgColor = EVENT_BG_MAP[ev.category] || EVENT_BG_MAP.Lainnya;
                return (
                  <RevealSection key={ev.id} delay={i * 100}>
                    <div className="glass-panel p-6 flex items-center gap-6 border-white/5">
                      <div className={`${bgColor} w-16 h-16 rounded-xl flex flex-col items-center justify-center text-white shrink-0`}>
                        <span className="text-xl font-bold">{parts[0]}</span>
                        <span className="text-xs uppercase font-semibold">{parts[1]}</span>
                      </div>
                      <div>
                        <span className="text-xs font-bold text-primary uppercase tracking-widest">{ev.category}</span>
                        <h4 className="font-bold text-lg leading-tight">{ev.title}</h4>
                        {ev.location && <p className="text-slate-500 text-sm">{ev.location}</p>}
                      </div>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          )}
          <Link to="/events" className="flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all w-fit">
            Lihat Semua Event <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ══════════════════════════════════════
          CTA
      ══════════════════════════════════════ */}
      <section className="container mx-auto px-4 pb-24">
        <div className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-primary to-primary-dark p-12 lg:p-24 text-center">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full -mr-32 -mt-32 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/20 blur-3xl rounded-full -ml-32 -mb-32"></div>
          <div className="relative z-10 max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl lg:text-6xl font-bold text-white">Siap Untuk Menjadi Bagian Dari Kami?</h2>
            <p className="text-xl text-primary-light">
              Temukan minatmu, kembangkan bakatmu, dan raih prestasi bersama keluarga besar HMJ Teknologi Informasi.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <Link to="/achievements" className="btn bg-white text-primary hover:bg-slate-100 px-10 py-4 text-xl">
                Jelajahi Prestasi
              </Link>
              <Link to="/events" className="btn border border-white/30 text-white hover:bg-white/10 px-10 py-4 text-xl">
                Lihat Event
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}