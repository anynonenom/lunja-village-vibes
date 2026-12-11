import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  BedDouble,
  Check,
  Disc3,
  Home,
  Mail,
  Minus,
  Phone,
  Plus,
  Smartphone,
  UtensilsCrossed,
  Users,
  type LucideIcon,
} from "lucide-react";
import { WHATSAPP } from "@/components/chrome";
import { PRICE, saveReveillonBooking, type Formula } from "@/lib/reveillon-booking";
import lunjaLogo from "@/assets/lunja-logo.png";
import party from "@/assets/party.jpg";
import heroPhoto from "@/assets/nye-hero.jpg";
import heroPhotoMobile from "@/assets/nye-hero-mobile.jpg";
import bungalowImg from "@/assets/bungalow.jpg";
import apartmentImg from "@/assets/apartment.jpg";

const RES_EMAIL = "reservations@lunjavillage.com";
const RES_PHONE = "0528296767";
const RES_PHONE_INTL = "+212528296767";
// Midnight in Morocco (UTC+1).
const MIDNIGHT = new Date("2027-01-01T00:00:00+01:00").getTime();

export const Route = createFileRoute("/reveillon")({
  head: () => ({
    meta: [
      { title: "Réveillon 31 décembre · Lunja Village" },
      {
        name: "description",
        content:
          "New Year's Eve à Lunja Village : dîner buffet, animation DJ, nuit en appartement ou bungalow. Réservez votre réveillon à Imi Ouaddar.",
      },
      { property: "og:title", content: "New Year's Eve · 31 décembre · Lunja Village" },
      {
        property: "og:description",
        content:
          "Dîner buffet 250 MAD, soirée dansante, appartement & bungalow. Réservez votre réveillon.",
      },
    ],
  }),
  component: ReveillonPage,
});

const FORMULAS: {
  id: Formula;
  title: string;
  line: string;
  img: string;
  from: string;
  cta: string;
}[] = [
  {
    id: "diner",
    title: "La fête",
    line: "Dîner buffet + soirée DJ",
    img: party,
    from: `${PRICE.dinner} MAD / pers.`,
    cta: "Je viens faire la fête",
  },
  {
    id: "appartement",
    title: "Fête + appartement",
    line: "On dîne, on danse, on dort sur place",
    img: apartmentImg,
    from: `+ ${PRICE.apartment} MAD`,
    cta: "Je dors sur place",
  },
  {
    id: "bungalow",
    title: "Fête + bungalow",
    line: "La version cocon, au calme du village",
    img: bungalowImg,
    from: `+ ${PRICE.apartment + PRICE.bungalowExtra} MAD`,
    cta: "Je prends le bungalow",
  },
];

/* ------------------------------------------------------------------ */
/* Fireworks canvas: ambient bursts + tap-to-launch                    */
/* ------------------------------------------------------------------ */
type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  hue: string;
};
type Rocket = { x: number; y: number; ty: number };

const COLORS = ["255,230,0", "255,244,170", "255,255,255", "255,196,60", "251,243,4"];

function Fireworks({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0,
      h = 0,
      dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];

    const burst = (x: number, y: number) => {
      const n = 70 + Math.floor(Math.random() * 40);
      const hue = COLORS[Math.floor(Math.random() * COLORS.length)];
      const speed = 2.2 + Math.random() * 2;
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.1;
        const s = speed * (0.55 + Math.random() * 0.45);
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 0,
          max: 55 + Math.random() * 35,
          hue,
        });
      }
    };
    const launch = (x?: number, ty?: number) => {
      rockets.push({
        x: x ?? w * (0.15 + Math.random() * 0.7),
        y: h,
        ty: ty ?? h * (0.1 + Math.random() * 0.28),
      });
    };

    if (reduce) {
      // One still frame of bursts, no animation.
      for (let i = 0; i < 3; i++) {
        const x = w * (0.2 + i * 0.3),
          y = h * (0.2 + (i % 2) * 0.12);
        for (let k = 0; k < 60; k++) {
          const a = (Math.PI * 2 * k) / 60,
            r = 30 + Math.random() * 40;
          ctx.fillStyle = `rgba(${COLORS[i]},0.8)`;
          ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2);
        }
      }
      return;
    }

    let raf = 0,
      t = 0,
      running = true;
    const tick = () => {
      t++;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      if (t % 70 === 0 || (t % 33 === 0 && Math.random() < 0.35)) launch();

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        // Ease toward the target height, never slower than a steady climb.
        r.y += Math.min(-2.5, (r.ty - r.y) * 0.045);
        ctx.fillStyle = "rgba(255,240,180,0.9)";
        ctx.fillRect(r.x - 1, r.y, 2, 6);
        if (r.y - r.ty < 6) {
          burst(r.x, r.y);
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life++;
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.035;
        s.x += s.vx;
        s.y += s.vy;
        const k = 1 - s.life / s.max;
        if (k <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(${s.hue},${k})`;
        ctx.fillRect(s.x, s.y, 1.8, 1.8);
      }
      if (running) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([e]) => {
      const vis = e.isIntersecting && !document.hidden;
      if (vis && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      }
      if (!vis) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);

    const onClick = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      launch(ev.clientX - rect.left, ev.clientY - rect.top);
    };
    const host = canvas.parentElement;
    host?.addEventListener("pointerdown", onClick);
    window.addEventListener("resize", resize);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      host?.removeEventListener("pointerdown", onClick);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Countdown                                                            */
/* ------------------------------------------------------------------ */
function useCountdown(target: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (now == null) return null;
  const diff = Math.max(0, target - now);
  return {
    done: diff === 0,
    d: Math.floor(diff / 86_400_000),
    h: Math.floor(diff / 3_600_000) % 24,
    m: Math.floor(diff / 60_000) % 60,
    s: Math.floor(diff / 1000) % 60,
  };
}

function Countdown() {
  const c = useCountdown(MIDNIGHT);
  const cells: [string, number | undefined][] = [
    ["jours", c?.d],
    ["heures", c?.h],
    ["min", c?.m],
    ["sec", c?.s],
  ];
  if (c?.done) {
    return (
      <div className="font-display text-4xl font-black uppercase text-[#FFE600]">
        Bonne année 2027 !
      </div>
    );
  }
  return (
    <div
      className="flex items-end gap-2 sm:gap-3"
      aria-label="Compte à rebours jusqu'à minuit le 31 décembre"
    >
      {cells.map(([label, v], i) => (
        <div key={label} className="flex items-end gap-2 sm:gap-3">
          <div className="text-center">
            <div className="min-w-[3.2rem] rounded-md border border-white/15 bg-white/[0.06] px-2 py-1.5 font-display text-4xl font-black tabular-nums leading-none text-white backdrop-blur sm:min-w-[4.5rem] sm:text-6xl">
              {v == null ? "--" : String(v).padStart(2, "0")}
            </div>
            <div className="mt-1.5 font-display text-[10px] uppercase tracking-[0.3em] text-white/50">
              {label}
            </div>
          </div>
          {i < 3 && (
            <span className="pb-7 font-display text-3xl text-[#FFE600]/70 sm:text-5xl">:</span>
          )}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                         */
/* ------------------------------------------------------------------ */
function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 font-display text-xs uppercase tracking-[0.35em] text-neutral-600">
      <span className="h-[3px] w-8 bg-[#FFE600]" /> {children}
    </div>
  );
}

function PriceTag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-block -skew-x-6 rounded-[4px] bg-[#FFE600] px-3 py-1.5 text-center font-display font-black italic leading-none text-neutral-900 shadow-[3px_3px_0_rgba(0,0,0,0.35)] ${className}`}
    >
      {children}
    </span>
  );
}

const NIGHT_ROWS: { Icon: LucideIcon; title: string; sub?: string; tag: React.ReactNode }[] = [
  {
    Icon: UtensilsCrossed,
    title: "Dîner buffet",
    sub: "(hors boissons)",
    tag: (
      <>
        250 MAD<span className="block text-xs not-italic">/ personne</span>
      </>
    ),
  },
  {
    Icon: Disc3,
    title: "Animation DJ",
    tag: (
      <>
        Soirée
        <br />
        dansante
      </>
    ),
  },
  { Icon: BedDouble, title: "Appartement", sub: "Chambre double en B.O.", tag: "600 MAD" },
  { Icon: Home, title: "Bungalow", tag: "+100 MAD" },
  { Icon: Users, title: "Supplément 3ᵉ & 4ᵉ pax", tag: "70 MAD" },
];

/* ------------------------------------------------------------------ */
/* Page                                                                 */
/* ------------------------------------------------------------------ */
function ReveillonPage() {
  const [formula, setFormula] = useState<Formula>("diner");
  const ticketRef = useRef<HTMLDivElement>(null);

  const pick = (f: Formula) => {
    setFormula(f);
    ticketRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="nye min-h-screen overflow-x-hidden bg-white font-sans text-neutral-900 antialiased">
      {/* ---------- Header ---------- */}
      <header className="absolute inset-x-0 top-0 z-30 text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:h-20 sm:px-8">
          <Link to="/lunja-map" className="group flex items-center gap-3">
            <span className="grid size-11 place-items-center overflow-hidden rounded-full border-2 border-white/80 bg-[#FFE600] transition-transform group-hover:-rotate-6 sm:size-12">
              <img src={lunjaLogo} alt="Lunja Village" className="h-full w-full object-contain" />
            </span>
            <span className="font-display text-xl font-black tracking-tight">
              LUNJA{" "}
              <span className="rounded-[3px] bg-[#FFE600] px-1.5 text-neutral-900">VILLAGE</span>
            </span>
          </Link>
          <a
            href="#ticket"
            className="hidden rounded-full bg-[#FFE600] px-5 py-2.5 font-display text-sm font-black uppercase tracking-widest text-neutral-900 transition-transform hover:-translate-y-0.5 sm:inline-flex"
          >
            Mon réveillon →
          </a>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="relative isolate flex min-h-[100svh] cursor-crosshair items-center overflow-hidden bg-[#07091A] text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_70%_10%,#1B2350_0%,#0B0F2A_45%,#07091A_80%)]" />
        <div className="nye-stars absolute inset-0 -z-10" aria-hidden />
        {/* party photo, full-bleed */}
        <div className="absolute inset-0 -z-10" aria-hidden>
          <picture>
            <source media="(min-width: 768px)" srcSet={heroPhoto} />
            <img
              src={heroPhotoMobile}
              alt=""
              className="h-full w-full object-cover object-[center_35%] md:object-[60%_center]"
              fetchPriority="high"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-b from-[#07091A]/55 via-[#07091A]/45 to-[#07091A]/90 lg:hidden" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-[#07091A]/90 via-[#07091A]/45 to-transparent lg:block" />
          <div className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-[#07091A]/80 to-transparent lg:block" />
        </div>
        {/* hills silhouette */}
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 -z-10 h-40 w-full sm:h-56"
          aria-hidden
        >
          <path
            d="M0,180 C200,150 380,175 560,160 C760,145 900,185 1100,165 C1260,150 1360,160 1440,170 L1440,220 L0,220 Z"
            fill="#FFFFFF"
          />
        </svg>
        <Fireworks />

        <div className="relative mx-auto w-full max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pt-36">
          <div className="font-script text-3xl text-[#FFE600] -rotate-2 sm:text-4xl">
            Réveillon au village
          </div>
          <h1 className="mt-2 font-display text-[clamp(4.2rem,17vw,11rem)] font-black uppercase leading-[0.82] tracking-tight">
            New
            <br />
            Year's
            <br />
            Eve
          </h1>
          <div className="mt-5">
            <PriceTag className="px-5 py-2.5 text-3xl not-italic sm:text-5xl">31 Décembre</PriceTag>
          </div>

          <div className="mt-10">
            <div className="mb-3 font-display text-xs uppercase tracking-[0.35em] text-white/55">
              Minuit dans
            </div>
            <Countdown />
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#ticket"
              className="inline-flex items-center gap-2 rounded-full bg-[#FFE600] px-7 py-4 font-display text-lg font-black uppercase tracking-wider text-neutral-900 shadow-[0_10px_40px_-10px_rgba(255,230,0,0.6)] transition-transform hover:-translate-y-0.5"
            >
              Je réserve ma soirée <ArrowDown className="size-5" />
            </a>
            <a
              href="#programme"
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 px-6 py-[0.85rem] font-display text-base font-black uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-neutral-900"
            >
              Voir le programme
            </a>
          </div>
        </div>
      </section>

      {/* ---------- The night, line by line ---------- */}
      <section id="programme" className="scroll-mt-6 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div>
            <Kicker>Au programme</Kicker>
            <h2 className="mt-3 font-display text-5xl font-black uppercase leading-[0.9] sm:text-7xl">
              La nuit, ligne par ligne
            </h2>

            <ul className="mt-10 divide-y divide-neutral-900/15 border-y-2 border-neutral-900">
              {NIGHT_ROWS.map(({ Icon, title, sub, tag }, i) => (
                <li
                  key={title}
                  className="nye-row flex items-center gap-4 py-5 sm:gap-6"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <Icon className="size-9 shrink-0 text-neutral-900 sm:size-11" strokeWidth={1.4} />
                  <span className="h-10 w-[3px] shrink-0 rounded bg-[#FFE600]" />
                  <div className="min-w-0 flex-1">
                    <div className="font-display text-2xl font-black leading-tight sm:text-3xl">
                      {title}
                    </div>
                    {sub && <div className="text-sm italic text-neutral-600">{sub}</div>}
                  </div>
                  <PriceTag className="min-w-[7.5rem] text-xl sm:min-w-[9rem] sm:text-2xl">
                    {tag}
                  </PriceTag>
                </li>
              ))}
            </ul>
            <a
              href="#formules"
              className="mt-8 inline-flex items-center gap-2 border-b-2 border-neutral-900 pb-1 font-display text-lg font-black uppercase tracking-wider transition-colors hover:border-[#E0C800] hover:text-neutral-600"
            >
              Choisir ma formule <ArrowDown className="size-5" />
            </a>
          </div>
          <figure className="relative mx-auto w-full max-w-sm rotate-2 border-2 border-neutral-900 bg-white p-3 pb-4 shadow-[8px_8px_0_#141010]">
            <span
              className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-3 bg-[#FFE600]/90"
              aria-hidden
            />
            <img
              src={party}
              alt="Soirée dansante au village"
              className="aspect-[4/5] w-full object-cover"
            />
            <figcaption className="mt-3 text-center font-script text-2xl">
              on danse jusqu'en 2027
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- Choose your night ---------- */}
      <section id="formules" className="scroll-mt-6 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Kicker>Choisissez votre nuit</Kicker>
          <h2 className="mt-3 font-display text-5xl font-black uppercase leading-[0.9] sm:text-7xl">
            Trois façons de passer minuit
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {FORMULAS.map((f, i) => {
              const active = formula === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => pick(f.id)}
                  aria-pressed={active}
                  className={`group relative overflow-hidden rounded-2xl border-2 border-neutral-900 text-left text-white transition-all duration-300 hover:-translate-y-1 ${
                    active ? "shadow-[8px_8px_0_#FFE600]" : "shadow-[6px_6px_0_#141010]"
                  }`}
                  style={{ transform: `rotate(${(i - 1) * 0.8}deg)` }}
                >
                  <img
                    src={f.img}
                    alt=""
                    className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <PriceTag className="mb-3 text-base">{f.from}</PriceTag>
                    <div className="font-display text-3xl font-black uppercase leading-none">
                      {f.title}
                    </div>
                    <div className="mt-1 text-sm text-white/85">{f.line}</div>
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-display text-sm font-black uppercase tracking-wider text-neutral-900 transition-colors group-hover:bg-[#FFE600]">
                      {active ? "Formule choisie ✓" : `${f.cta} →`}
                    </span>
                  </div>
                  {active && (
                    <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[#FFE600] text-neutral-900">
                      <Check className="size-5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- The golden ticket ---------- */}
      <section id="ticket" className="scroll-mt-6 pb-24 pt-6 sm:pb-32">
        <div ref={ticketRef} className="mx-auto max-w-6xl scroll-mt-6 px-5 sm:px-8">
          <div className="mb-8 text-center">
            <div className="font-script text-3xl text-[#B5850F] -rotate-1">
              votre ticket pour 2027
            </div>
            <h2 className="mt-1 font-display text-5xl font-black uppercase leading-[0.9] sm:text-7xl">
              Réservez votre réveillon
            </h2>
          </div>
          <BookingTicket formula={formula} setFormula={setFormula} />
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Link to="/lunja-map" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center overflow-hidden rounded-full bg-[#FFE600]">
              <img src={lunjaLogo} alt="" className="h-full w-full object-contain" />
            </span>
            <span className="font-display text-lg font-black tracking-tight">
              LUNJA <span className="rounded-[3px] bg-[#FFE600] px-1.5">VILLAGE</span>
            </span>
          </Link>
          <nav className="flex flex-col gap-3 text-sm text-neutral-700 sm:flex-row sm:gap-6">
            <a
              href={`mailto:${RES_EMAIL}`}
              className="inline-flex items-center gap-2 hover:text-neutral-900 hover:underline"
            >
              <Mail className="size-4" /> {RES_EMAIL}
            </a>
            <a
              href={`tel:${RES_PHONE_INTL}`}
              className="inline-flex items-center gap-2 hover:text-neutral-900 hover:underline"
            >
              <Phone className="size-4" /> {RES_PHONE}
            </a>
            <a
              href={`https://wa.me/${WHATSAPP.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 hover:text-neutral-900 hover:underline"
            >
              <Smartphone className="size-4" /> WhatsApp
            </a>
          </nav>
        </div>
        <div className="border-t border-neutral-100">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-1 px-5 py-4 text-xs text-neutral-500 sm:flex-row sm:px-8">
            <span>© {new Date().getFullYear()} Lunja Village · Imi Ouaddar, Agadir</span>
            <span>
              Made by <span className="font-semibold text-neutral-800">Eiden Group</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Booking ticket with live receipt                                     */
/* ------------------------------------------------------------------ */
function BookingTicket({
  formula,
  setFormula,
}: {
  formula: Formula;
  setFormula: (f: Formula) => void;
}) {
  const [guests, setGuests] = useState(2);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [doneTicket, setDoneTicket] = useState("");
  const [serial, setSerial] = useState("2027-····");
  useEffect(() => setSerial(`2027-${String(Math.floor(1000 + Math.random() * 9000))}`), []);

  const lodging = formula !== "diner";
  const maxGuests = lodging ? 4 : 30;
  useEffect(() => {
    if (guests > maxGuests) setGuests(maxGuests);
  }, [maxGuests, guests]);

  const lines = useMemo(() => {
    const out: { label: string; amount: number }[] = [
      { label: `Dîner buffet × ${guests}`, amount: PRICE.dinner * guests },
    ];
    if (lodging) {
      out.push({ label: "Appartement · chambre double", amount: PRICE.apartment });
      if (formula === "bungalow")
        out.push({ label: "Option bungalow", amount: PRICE.bungalowExtra });
      const extra = Math.max(0, guests - 2);
      if (extra)
        out.push({
          label: `Supplément ${extra === 1 ? "3ᵉ pax" : "3ᵉ & 4ᵉ pax"}`,
          amount: PRICE.extraPax * extra,
        });
    }
    return out;
  }, [guests, formula, lodging]);
  const total = lines.reduce((s, l) => s + l.amount, 0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    const v = (k: string) => String(fd.get(k) || "").trim();
    setStatus("sending");
    try {
      await saveReveillonBooking({
        data: {
          formula,
          guests,
          name: v("name"),
          phone: v("phone"),
          email: v("email"),
          message: v("msg"),
          ticket: serial,
          website: v("website"),
        },
      });
      setDoneTicket(serial);
      setStatus("done");
      form.reset();
      setSerial(`2027-${String(Math.floor(1000 + Math.random() * 9000))}`);
    } catch {
      setStatus("error");
    }
  }

  const input =
    "mt-1.5 w-full rounded-lg border-2 border-neutral-900/15 bg-neutral-50 px-3.5 py-3 text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none";
  const lbl = "font-display text-[11px] font-black uppercase tracking-[0.2em] text-neutral-600";

  return (
    <form
      onSubmit={submit}
      className="nye-ticket relative mx-auto grid max-w-5xl overflow-hidden rounded-3xl border-2 border-neutral-900 bg-white text-neutral-900 shadow-[10px_10px_0_#141010] lg:grid-cols-[1fr_20rem]"
    >
      {/* main */}
      <div className="relative p-6 sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <span className="font-display text-xs font-black uppercase tracking-[0.3em] text-neutral-500">
            Admit · Réveillon
          </span>
          <span className="font-display text-xs font-black uppercase tracking-[0.3em] text-neutral-500">
            31.12 · Imi Ouaddar
          </span>
        </div>

        <fieldset className="mt-6">
          <legend className={lbl}>Formule</legend>
          {/* honeypot for bots */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {FORMULAS.map((f) => (
              <label
                key={f.id}
                className={`cursor-pointer rounded-xl border-2 px-4 py-3 transition-colors ${formula === f.id ? "border-neutral-900 bg-[#FFE600]" : "border-neutral-900/15 bg-white hover:border-neutral-900/50"}`}
              >
                <input
                  type="radio"
                  name="formula"
                  value={f.id}
                  checked={formula === f.id}
                  onChange={() => setFormula(f.id)}
                  className="sr-only"
                />
                <span className="block font-display text-lg font-black uppercase leading-tight">
                  {f.title}
                </span>
                {f.id === "diner" && <span className="text-xs text-neutral-600">{f.from}</span>}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6">
          <span className={lbl}>Nombre de personnes</span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-label="Retirer une personne"
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-neutral-900 bg-white transition-transform active:scale-90"
            >
              <Minus className="size-5" />
            </button>
            <output
              aria-live="polite"
              className="w-16 text-center font-display text-5xl font-black tabular-nums"
            >
              {guests}
            </output>
            <button
              type="button"
              aria-label="Ajouter une personne"
              onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
              className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-neutral-900 bg-[#FFE600] transition-transform active:scale-90"
            >
              <Plus className="size-5" />
            </button>
            {lodging && (
              <span className="ml-2 text-xs text-neutral-500">
                4 pers. max par logement. Plus ? Dites-le dans le message.
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={lbl}>Nom complet</span>
            <input
              name="name"
              required
              autoComplete="name"
              placeholder="Prénom Nom"
              className={input}
            />
          </label>
          <label className="block">
            <span className={lbl}>Téléphone</span>
            <input
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="06 ·· ·· ·· ··"
              className={input}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className={lbl}>Email (facultatif)</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="vous@exemple.com"
              className={input}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className={lbl}>Message</span>
            <textarea
              name="msg"
              rows={3}
              placeholder="Allergies, enfants, heure d'arrivée, table entre amis…"
              className={input}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={status === "sending"}
          className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 px-6 py-4 font-display text-lg font-black uppercase tracking-wider text-[#FFE600] transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0"
        >
          {status === "sending" ? "Envoi en cours…" : `Réserver · ${total} MAD`}
        </button>
        <div aria-live="polite">
          {status === "done" && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-[#FFE600] px-4 py-3 text-sm font-medium">
              <Check className="mt-0.5 size-4 shrink-0" />
              <span>
                Demande reçue ! Ticket N° {doneTicket}. Notre équipe vous appelle pour confirmer
                votre place.
              </span>
            </p>
          )}
          {status === "error" && (
            <p className="mt-4 rounded-xl border-2 border-red-600 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              L'envoi n'a pas marché. Vérifiez vos informations et réessayez, ou appelez-nous au{" "}
              <a href={`tel:${RES_PHONE_INTL}`} className="underline">
                {RES_PHONE}
              </a>
              .
            </p>
          )}
        </div>
      </div>

      {/* stub */}
      <aside className="nye-stub relative flex flex-col bg-neutral-900 p-6 text-white sm:p-8">
        <div className="font-script text-2xl text-[#FFE600]">votre addition</div>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((l) => (
            <li
              key={l.label}
              className="flex items-baseline justify-between gap-3 border-b border-dashed border-white/20 pb-2"
            >
              <span className="text-white/80">{l.label}</span>
              <span className="font-display text-lg font-black tabular-nums">{l.amount}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-baseline justify-between">
          <span className="font-display text-xs uppercase tracking-[0.3em] text-white/60">
            Total estimé
          </span>
          <span
            key={total}
            className="nye-pop font-display text-5xl font-black tabular-nums text-[#FFE600]"
          >
            {total}
            <span className="ml-1 text-base text-white">MAD</span>
          </span>
        </div>
        <p className="mt-2 text-xs text-white/50">
          Hors boissons. Montant confirmé par notre équipe à la réservation.
        </p>

        <div className="mt-auto pt-8">
          <div className="nye-barcode h-14 w-full" aria-hidden />
          <div className="mt-2 flex justify-between font-display text-[11px] uppercase tracking-[0.25em] text-white/50">
            <span>N° {serial}</span>
            <span>Lunja Village</span>
          </div>
        </div>
      </aside>
    </form>
  );
}
