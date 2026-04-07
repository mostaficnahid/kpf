import { useRef, useEffect } from "react";
import { useLocation } from "wouter";
import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  useInView,
} from "framer-motion";
import { useAuth } from "@/lib/auth";
import {
  ShoppingCart,
  Users,
  Truck,
  FileText,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Zap,
  Globe,
  Shield,
  Clock,
  TrendingUp,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";

/* ── Scroll-triggered fade-up wrapper ── */
function FadeUp({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ── Ambient glowing orb ── */
function Orb({
  className = "",
  delay = 0,
}: {
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
      animate={{ scale: [1, 1.2, 1], opacity: [0.12, 0.22, 0.12] }}
      transition={{ duration: 7, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

/* ── Glassmorphism floating card (hero) ── */
function FloatingCard({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.82, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1, delay, ease: "easeOut" }}
      className={`absolute backdrop-blur-md bg-white/8 border border-white/15 rounded-2xl p-4 shadow-2xl ${className}`}
      style={{
        boxShadow:
          "0 8px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {children}
    </motion.div>
  );
}

/* ── Service card with 3D tilt on hover ── */
function ServiceCard({
  icon: Icon,
  title,
  badge,
  glowColor,
  iconBg,
  description,
  features,
}: {
  icon: React.ElementType;
  title: string;
  badge: string;
  glowColor: string;
  iconBg: string;
  description: string;
  features: string[];
}) {
  return (
    <motion.div
      className="relative group h-full"
      whileHover={{ y: -10, rotateX: 4, rotateY: -2 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      style={{ transformStyle: "preserve-3d", perspective: 1200 }}
    >
      <div
        className="h-full rounded-3xl border border-white/10 p-8 relative overflow-hidden transition-colors duration-300 group-hover:border-white/20"
        style={{
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
          boxShadow:
            "0 4px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {/* Corner glow */}
        <div
          className={`absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-0 group-hover:opacity-25 transition-opacity duration-500 ${glowColor}`}
        />

        <div
          className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-6 ${iconBg}`}
        >
          <Icon className="w-7 h-7 text-white" />
        </div>

        <p className="text-xs font-semibold tracking-widest uppercase text-white/35 mb-3">
          {badge}
        </p>
        <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
        <p className="text-white/55 text-sm leading-relaxed mb-6">
          {description}
        </p>

        <ul className="space-y-2.5">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm text-white/65">
              <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

/* ── Feature pill ── */
function FeaturePill({
  icon: Icon,
  label,
}: {
  icon: React.ElementType;
  label: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.04, y: -2 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="flex items-center gap-3 px-5 py-4 rounded-2xl cursor-default"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/15 flex items-center justify-center shrink-0">
        <Icon className="w-4.5 h-4.5 text-[#F59E0B]" />
      </div>
      <span className="text-white/75 text-sm font-medium">{label}</span>
    </motion.div>
  );
}

/* ── "How it works" left steps ── */
function WorkflowStep({
  num,
  title,
  sub,
  delay,
}: {
  num: string;
  title: string;
  sub: string;
  delay: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -28 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
      className="flex items-start gap-5"
    >
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-lg shadow-amber-500/25">
        {num}
      </div>
      <div>
        <h4 className="text-white font-semibold text-base mb-1">{title}</h4>
        <p className="text-white/45 text-sm leading-relaxed">{sub}</p>
      </div>
    </motion.div>
  );
}

/* ── Pipeline step (used inside a map with its own hook) ── */
function PipelineStep({
  icon: Icon,
  label,
  colorClass,
  index,
  total,
}: {
  icon: React.ElementType;
  label: string;
  colorClass: string;
  index: number;
  total: number;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: 28 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="flex items-center gap-4 relative"
    >
      {index < total - 1 && (
        <div className="absolute left-5 top-10 bottom-0 w-px bg-white/8" />
      )}
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div
        className={`flex-1 py-3.5 ${index < total - 1 ? "border-b border-white/5" : ""}`}
      >
        <span className="text-white/75 text-sm font-medium">{label}</span>
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                           */
/* ══════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  /* Redirect already-logged-in users straight to their dashboard */
  useEffect(() => {
    if (!user) return;
    const role = user.roleName;
    if (role === "buyer") setLocation("/buyer/dashboard");
    else if (role === "supplier") setLocation("/supplier/dashboard");
    else setLocation("/admin/dashboard");
  }, [user, setLocation]);

  /* Mouse-parallax for hero card */
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 55, damping: 18 });
  const springY = useSpring(mouseY, { stiffness: 55, damping: 18 });
  const rotateX = useTransform(springY, [-280, 280], [9, -9]);
  const rotateY = useTransform(springX, [-280, 280], [-9, 9]);

  const heroRef = useRef<HTMLElement>(null);
  const onMouseMove = (e: React.MouseEvent) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  const pipelineSteps = [
    { icon: FileText, label: "Request Received", colorClass: "text-slate-400 bg-slate-500/20" },
    { icon: Users, label: "RFQ Sent to Suppliers", colorClass: "text-blue-400 bg-blue-500/20" },
    { icon: Package, label: "Quotes Received", colorClass: "text-violet-400 bg-violet-500/20" },
    { icon: CheckCircle2, label: "Best Quote Approved", colorClass: "text-amber-400 bg-amber-500/20" },
    { icon: Truck, label: "Order Dispatched", colorClass: "text-cyan-400 bg-cyan-500/20" },
    { icon: ShoppingCart, label: "Delivered & Confirmed ✓", colorClass: "text-green-400 bg-green-500/20" },
  ];

  return (
    <div
      className="min-h-screen text-white overflow-x-hidden"
      style={{ background: "#0C0C0E" }}
    >
      {/* ───────── NAV ───────── */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
        style={{ backdropFilter: "blur(20px)", background: "rgba(12,12,14,0.85)" }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center shadow-md shadow-amber-500/30">
              <span className="text-white font-black text-xs">K</span>
            </div>
            <span className="font-black text-lg tracking-tight">KOMEKINI</span>
          </div>

          {/* Nav links */}
          <div className="hidden md:flex items-center gap-7 text-sm text-white/50">
            {["#services", "#how-it-works", "#features"].map((href) => (
              <a
                key={href}
                href={href}
                className="hover:text-white transition-colors duration-200 capitalize"
              >
                {href.slice(1).replace(/-/g, " ")}
              </a>
            ))}
          </div>

          <Button
            onClick={() => setLocation("/login")}
            className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-white border-0 shadow-lg shadow-amber-500/20 text-sm font-semibold"
          >
            Sign In <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </div>
      </motion.nav>

      {/* ══════════════════════════════════════════════════ */}
      {/* HERO                                              */}
      {/* ══════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        onMouseMove={onMouseMove}
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      >
        {/* Ambient orbs */}
        <Orb className="w-[700px] h-[700px] bg-amber-500 -top-20 -left-40 opacity-15" delay={0} />
        <Orb className="w-[500px] h-[500px] bg-orange-600 top-10 -right-20 opacity-12" delay={2.5} />
        <Orb className="w-[350px] h-[350px] bg-yellow-400 bottom-0 left-1/3 opacity-10" delay={5} />

        {/* Fine dot grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        {/* 3D container */}
        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative z-10 max-w-5xl mx-auto px-6 text-center"
        >
          {/* Eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-8"
            style={{
              background: "rgba(245,158,11,0.10)",
              border: "1px solid rgba(245,158,11,0.28)",
              color: "#FCD34D",
            }}
          >
            <Zap className="w-3.5 h-3.5" />
            Bangladesh's Digital B2B Foodservice Procurement Network
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1 }}
            className="text-7xl md:text-9xl font-black tracking-tight leading-none mb-6 select-none"
          >
            <span
              style={{
                backgroundImage:
                  "linear-gradient(130deg,#FBBF24 0%,#F59E0B 35%,#ffffff 65%,#FDE68A 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              KOME
            </span>
            <span className="text-white">KINI</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="text-xl md:text-2xl max-w-2xl mx-auto mb-10 font-light leading-relaxed"
            style={{ color: "rgba(255,255,255,0.55)" }}
          >
            Connect buyers, suppliers and operations in one intelligent platform
            — built for Dhaka's foodservice industry.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex items-center justify-center gap-4 flex-wrap mb-16"
          >
            <Button
              onClick={() => setLocation("/login")}
              size="lg"
              className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-white border-0 shadow-xl shadow-amber-500/30 px-8 h-12 font-semibold text-base"
            >
              Access Portal <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="ghost"
              onClick={() =>
                document
                  .getElementById("services")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="text-white/70 hover:text-white hover:bg-white/8 border border-white/12 px-8 h-12 text-base backdrop-blur-sm"
            >
              Our Services <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="flex items-center justify-center gap-10 md:gap-16 flex-wrap"
          >
            {[
              { val: "৳50M+", label: "Monthly GMV" },
              { val: "200+", label: "Active Buyers" },
              { val: "50+", label: "Verified Suppliers" },
              { val: "7", label: "Dhaka Zones" },
            ].map(({ val, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl md:text-3xl font-black text-[#FBBF24]">
                  {val}
                </div>
                <div
                  className="text-xs mt-1 uppercase tracking-widest"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                >
                  {label}
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* ── Floating UI cards ── */}
        {/* Order delivered */}
        <FloatingCard className="top-28 left-[4%] w-52 hidden xl:block" delay={0.8}>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-green-500/25 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
            </div>
            <span className="text-white/70 text-xs font-medium">Order Delivered</span>
          </div>
          <p className="text-white font-semibold text-sm">50 kg Chicken Breast</p>
          <p className="text-white/35 text-xs mt-1">Gulshan-2 · just now</p>
          <div className="mt-3 h-1.5 bg-white/8 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, delay: 1.8, ease: "easeOut" }}
            />
          </div>
        </FloatingCard>

        {/* Quote comparison */}
        <FloatingCard className="top-36 right-[4%] w-56 hidden xl:block" delay={1.0}>
          <p className="text-white/35 text-xs uppercase tracking-widest mb-2">
            Quotes Received
          </p>
          <p className="text-white font-semibold text-sm mb-3">RFQ-0012 · 3 suppliers</p>
          {[
            { price: "৳4,200", pct: "90%", best: false },
            { price: "৳3,950", pct: "78%", best: true },
            { price: "৳4,100", pct: "84%", best: false },
          ].map(({ price, pct, best }) => (
            <div key={price} className="flex items-center gap-2 mb-1.5">
              <div className="flex-1 h-1.5 bg-white/8 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${best ? "bg-amber-400" : "bg-white/20"}`}
                  style={{ width: pct }}
                />
              </div>
              <span
                className={`text-xs font-mono w-14 text-right ${best ? "text-amber-400 font-bold" : "text-white/35"}`}
              >
                {price}
              </span>
            </div>
          ))}
        </FloatingCard>

        {/* Live GMV */}
        <FloatingCard className="bottom-36 left-[6%] w-44 hidden xl:block" delay={1.2}>
          <p className="text-white/35 text-xs mb-2">GMV Today</p>
          <p className="text-[#FBBF24] font-black text-3xl">৳1.2M</p>
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-1.5 mt-2"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span className="text-green-400 text-xs font-medium">Live</span>
          </motion.div>
        </FloatingCard>

        {/* Active orders */}
        <FloatingCard className="bottom-44 right-[5%] w-48 hidden xl:block" delay={1.4}>
          <p className="text-white/35 text-xs mb-3">Order Pipeline</p>
          {[
            { label: "Dispatched", count: 12, color: "text-cyan-400" },
            { label: "Fulfillment", count: 8, color: "text-amber-400" },
            { label: "Delivered", count: 34, color: "text-green-400" },
          ].map(({ label, count, color }) => (
            <div key={label} className="flex items-center justify-between mb-2">
              <span className="text-white/55 text-xs">{label}</span>
              <span className={`text-xs font-bold font-mono ${color}`}>{count}</span>
            </div>
          ))}
        </FloatingCard>

        {/* Scroll hint */}
        <motion.button
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 cursor-pointer"
          style={{ color: "rgba(255,255,255,0.25)" }}
          onClick={() =>
            document
              .getElementById("services")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          <span className="text-[10px] uppercase tracking-widest">Scroll</span>
          <ChevronDown className="w-4 h-4" />
        </motion.button>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* SERVICES                                          */}
      {/* ══════════════════════════════════════════════════ */}
      <section id="services" className="py-32 px-6 relative">
        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.6) 1px,transparent 1px)",
            backgroundSize: "72px 72px",
          }}
        />
        <div className="max-w-7xl mx-auto relative">
          <FadeUp className="text-center mb-16">
            <p className="text-xs font-bold tracking-widest uppercase text-[#F59E0B] mb-4">
              Three Portals
            </p>
            <h2 className="text-4xl md:text-6xl font-black mb-5 leading-tight">
              Built for every stakeholder
            </h2>
            <p
              className="text-lg max-w-xl mx-auto"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              Separate, purpose-built portals for buyers, suppliers and ops — all
              connected by one intelligent platform.
            </p>
          </FadeUp>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Users,
                title: "Buyer Portal",
                badge: "Restaurants, Hotels & Cafes",
                glowColor: "bg-blue-500",
                iconBg: "bg-blue-500/20",
                description:
                  "Submit procurement requests in plain language. Review competitive quotes, approve orders and track every delivery in real-time.",
                features: [
                  "Free-text purchase requests",
                  "Multi-supplier quote comparison",
                  "Real-time order status (14 steps)",
                  "Urgency & delivery date flags",
                  "Digital delivery confirmation",
                ],
              },
              {
                icon: Truck,
                title: "Supplier Portal",
                badge: "Vendors, Farms & Distributors",
                glowColor: "bg-green-500",
                iconBg: "bg-green-500/20",
                description:
                  "Receive RFQ invitations with deadlines, submit itemised quotes, commit to timelines and manage your fulfillment pipeline.",
                features: [
                  "RFQ invitations with countdowns",
                  "Line-item pricing submission",
                  "Delivery commitment tools",
                  "Performance score tracking",
                  "Fulfillment status updates",
                ],
              },
              {
                icon: BarChart3,
                title: "Admin Portal",
                badge: "Operations & Finance Teams",
                glowColor: "bg-amber-500",
                iconBg: "bg-amber-500/20",
                description:
                  "Orchestrate the full procurement cycle — manage buyers and suppliers, process RFQs, evaluate quotes and monitor platform GMV.",
                features: [
                  "Buyer & supplier management",
                  "RFQ creation and supplier routing",
                  "Quote evaluation dashboard",
                  "Payment & fulfillment tracking",
                  "GMV analytics & reporting",
                ],
              },
            ].map((card, i) => (
              <FadeUp key={card.title} delay={i * 0.12}>
                <ServiceCard {...card} />
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* HOW IT WORKS                                      */}
      {/* ══════════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-32 px-6 relative overflow-hidden">
        <div
          className="absolute inset-y-0 right-0 w-1/2 pointer-events-none"
          style={{
            background:
              "linear-gradient(to left, rgba(245,158,11,0.04), transparent)",
          }}
        />
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            {/* Left: steps */}
            <div>
              <FadeUp>
                <p className="text-xs font-bold tracking-widest uppercase text-[#F59E0B] mb-4">
                  Procurement Workflow
                </p>
                <h2 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                  From request to delivery in one flow
                </h2>
                <p
                  className="text-lg mb-12 leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.45)" }}
                >
                  KOMEKINI digitalises the entire B2B foodservice supply chain —
                  from an informal text message to a verified proof of delivery.
                </p>
              </FadeUp>
              <div className="space-y-8">
                {[
                  {
                    title: "Buyer Submits Request",
                    sub: "Describe items in plain text — chicken, vegetables, spices — with quantity and delivery date.",
                  },
                  {
                    title: "Ops Creates RFQ",
                    sub: "The admin team converts requests into formal RFQs and invites the most suitable suppliers.",
                  },
                  {
                    title: "Suppliers Submit Quotes",
                    sub: "Shortlisted suppliers compete with itemised quotes before the RFQ deadline.",
                  },
                  {
                    title: "Best Quote Selected",
                    sub: "Operations evaluates and sends the winning quote to the buyer for approval.",
                  },
                  {
                    title: "Order Fulfilled & Delivered",
                    sub: "Payment tracked, goods dispatched, delivery confirmed with digital POD.",
                  },
                ].map(({ title, sub }, i) => (
                  <WorkflowStep
                    key={title}
                    num={String(i + 1)}
                    title={title}
                    sub={sub}
                    delay={i * 0.08}
                  />
                ))}
              </div>
            </div>

            {/* Right: animated pipeline card */}
            <FadeUp delay={0.2}>
              <div
                className="rounded-3xl p-8 relative overflow-hidden"
                style={{
                  background:
                    "linear-gradient(145deg,rgba(255,255,255,0.055),rgba(255,255,255,0.015))",
                  border: "1px solid rgba(255,255,255,0.09)",
                  boxShadow: "0 4px 40px rgba(0,0,0,0.4)",
                }}
              >
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(135deg,rgba(245,158,11,0.06) 0%,transparent 60%)",
                  }}
                />
                <p
                  className="text-xs font-bold tracking-widest uppercase mb-6"
                  style={{ color: "rgba(255,255,255,0.3)" }}
                >
                  Live Order State Machine
                </p>
                <div className="space-y-1 relative">
                  {pipelineSteps.map((step, i) => (
                    <PipelineStep
                      key={step.label}
                      {...step}
                      index={i}
                      total={pipelineSteps.length}
                    />
                  ))}
                </div>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* FEATURES                                          */}
      {/* ══════════════════════════════════════════════════ */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="text-center mb-16">
            <p className="text-xs font-bold tracking-widest uppercase text-[#F59E0B] mb-4">
              Platform Features
            </p>
            <h2 className="text-4xl md:text-6xl font-black mb-5 leading-tight">
              Everything you need to procure smarter
            </h2>
          </FadeUp>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { icon: Zap, label: "Real-time Order Tracking" },
              { icon: Globe, label: "7-Zone Dhaka Coverage" },
              { icon: Shield, label: "Verified Supplier Network" },
              { icon: Clock, label: "Same-day & Urgent Fulfilment" },
              { icon: TrendingUp, label: "GMV Analytics & Reporting" },
              { icon: BarChart3, label: "Multi-supplier Quote Comparison" },
              { icon: CheckCircle2, label: "Digital Proof of Delivery" },
              { icon: FileText, label: "Automated RFQ Workflow" },
              { icon: Package, label: "End-to-end Fulfilment Management" },
            ].map(({ icon, label }, i) => (
              <FadeUp key={label} delay={i * 0.05}>
                <FeaturePill icon={icon} label={label} />
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════ */}
      {/* CTA BAND                                          */}
      {/* ══════════════════════════════════════════════════ */}
      <section className="py-36 px-6 relative overflow-hidden">
        <Orb
          className="w-[600px] h-[600px] bg-amber-500 top-0 left-1/2 -translate-x-1/2 opacity-15"
          delay={0}
        />
        <div className="max-w-4xl mx-auto text-center relative">
          <FadeUp>
            <h2 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
              Ready to
              <span
                className="ml-3"
                style={{
                  backgroundImage:
                    "linear-gradient(130deg,#FBBF24,#F59E0B,#D97706)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                procure smarter?
              </span>
            </h2>
            <p
              className="text-xl mb-10 max-w-xl mx-auto"
              style={{ color: "rgba(255,255,255,0.45)" }}
            >
              Join Bangladesh's leading B2B foodservice procurement network.
              Buyers, suppliers and ops in one platform.
            </p>

            <Button
              size="lg"
              onClick={() => setLocation("/login")}
              className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-white border-0 shadow-2xl shadow-amber-500/35 px-12 h-14 font-bold text-lg mb-12"
            >
              Access Your Portal <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            {/* Demo hint */}
            <div
              className="inline-flex flex-wrap items-center justify-center gap-3 px-6 py-4 rounded-2xl text-sm"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <span
                className="font-medium"
                style={{ color: "rgba(255,255,255,0.55)" }}
              >
                Quick demo:
              </span>
              {[
                "admin@komekini.com",
                "thespiceroute@buyer.test",
                "agrofreshsupplies@supplier.test",
              ].map((email) => (
                <span
                  key={email}
                  className="font-mono text-xs px-2.5 py-1 rounded-lg"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    color: "rgba(255,255,255,0.45)",
                  }}
                >
                  {email}
                </span>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t py-8 px-6"
        style={{ borderColor: "rgba(255,255,255,0.05)" }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
              <span className="text-white font-black text-[9px]">K</span>
            </div>
            <span
              className="font-bold text-sm"
              style={{ color: "rgba(255,255,255,0.5)" }}
            >
              KOMEKINI
            </span>
          </div>
          <span
            className="text-xs"
            style={{ color: "rgba(255,255,255,0.25)" }}
          >
            B2B Foodservice Procurement · Dhaka, Bangladesh ·{" "}
            {new Date().getFullYear()}
          </span>
          <button
            onClick={() => setLocation("/login")}
            className="text-sm transition-colors"
            style={{ color: "rgba(245,158,11,0.65)" }}
            onMouseOver={(e) =>
              (e.currentTarget.style.color = "rgba(245,158,11,1)")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.color = "rgba(245,158,11,0.65)")
            }
          >
            Sign In →
          </button>
        </div>
      </footer>
    </div>
  );
}
