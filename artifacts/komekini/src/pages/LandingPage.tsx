import { useRef } from "react";
import { useLocation } from "wouter";
import { motion, useMotionValue, useTransform, useSpring, useInView } from "framer-motion";
import {
  ShoppingCart, Users, Truck, FileText, BarChart3,
  ArrowRight, CheckCircle2, ChevronDown,
  Zap, Globe, Shield, Clock, TrendingUp, Package
} from "lucide-react";
import { Button } from "@/components/ui/button";

/* ─── Motion helpers ─── */
function FadeUp({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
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

/* ─── Hero floating 3D card ─── */
function FloatingCard({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.9, delay, ease: "easeOut" }}
      className={`absolute backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl p-4 shadow-2xl ${className}`}
      style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)" }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Orb blob ─── */
function Orb({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl opacity-20 ${className}`}
      animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.25, 0.15] }}
      transition={{ duration: 6, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

/* ─── Service card ─── */
function ServiceCard({
  icon: Icon, title, badge, color, description, features
}: {
  icon: React.ElementType;
  title: string;
  badge: string;
  color: string;
  description: string;
  features: string[];
}) {
  return (
    <motion.div
      className="relative group cursor-default"
      whileHover={{ y: -8, rotateX: 3 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{ transformStyle: "preserve-3d", perspective: 1000 }}
    >
      <div
        className="h-full rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 relative overflow-hidden transition-colors duration-300 group-hover:bg-white/10"
        style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)" }}
      >
        {/* Glow top-right */}
        <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full blur-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 ${color}`} />

        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-6 ${color} bg-opacity-20`}>
          <Icon className="w-7 h-7 text-white" />
        </div>

        <span className="inline-block text-xs font-semibold tracking-widest uppercase mb-3 text-white/40">{badge}</span>
        <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
        <p className="text-white/60 text-sm leading-relaxed mb-6">{description}</p>

        <ul className="space-y-2">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-white/70">
              <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

/* ─── Feature pill ─── */
function FeaturePill({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm"
    >
      <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/20 flex items-center justify-center">
        <Icon className="w-5 h-5 text-[#F59E0B]" />
      </div>
      <span className="text-white/80 text-sm font-medium">{label}</span>
    </motion.div>
  );
}

/* ─── Step item ─── */
function StepItem({ num, title, sub }: { num: string; title: string; sub: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -30 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="flex items-start gap-5"
    >
      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-lg shadow-amber-500/30">
        {num}
      </div>
      <div>
        <h4 className="text-white font-semibold text-base mb-1">{title}</h4>
        <p className="text-white/50 text-sm">{sub}</p>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════ */
export default function LandingPage() {
  const [, setLocation] = useLocation();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 20 });
  const rotateX = useTransform(springY, [-300, 300], [8, -8]);
  const rotateY = useTransform(springX, [-300, 300], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };

  return (
    <div className="min-h-screen bg-[#0D0D0E] text-white overflow-x-hidden">

      {/* ── NAV ── */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 backdrop-blur-xl bg-[#0D0D0E]/80"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
              <span className="text-white font-black text-xs">K</span>
            </div>
            <span className="font-bold text-lg tracking-tight">KOMEKINI</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-white/60">
            <a href="#services" className="hover:text-white transition-colors">Services</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#features" className="hover:text-white transition-colors">Features</a>
          </div>
          <Button
            onClick={() => setLocation("/login")}
            className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white hover:from-[#FBBF24] hover:to-[#F59E0B] border-0 shadow-lg shadow-amber-500/25 text-sm"
          >
            Sign In <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </motion.nav>

      {/* ══════════════════════════════════════════════ */}
      {/* HERO                                          */}
      {/* ══════════════════════════════════════════════ */}
      <section
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
        onMouseMove={handleMouseMove}
      >
        {/* Background orbs */}
        <Orb className="w-[600px] h-[600px] bg-amber-500 top-0 -left-32" delay={0} />
        <Orb className="w-[400px] h-[400px] bg-orange-600 top-20 right-0" delay={2} />
        <Orb className="w-[300px] h-[300px] bg-yellow-400 bottom-20 left-1/3" delay={4} />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "60px 60px" }}
        />

        {/* 3D Hero wrapper */}
        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative z-10 max-w-5xl mx-auto px-6 text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-medium mb-8"
          >
            <Zap className="w-3.5 h-3.5" />
            Bangladesh's Digital Foodservice Procurement Platform
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-6xl md:text-8xl font-black tracking-tight mb-6 leading-none"
          >
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(135deg, #FBBF24 0%, #F59E0B 40%, #ffffff 70%, #FDE68A 100%)" }}
            >
              KOME
            </span>
            <span className="text-white">KINI</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="text-xl md:text-2xl text-white/60 max-w-2xl mx-auto mb-10 font-light leading-relaxed"
          >
            Connect buyers, suppliers and operations in one intelligent B2B procurement platform — built for Dhaka's foodservice industry.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex items-center justify-center gap-4 flex-wrap mb-16"
          >
            <Button
              onClick={() => setLocation("/login")}
              size="lg"
              className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white border-0 shadow-xl shadow-amber-500/30 text-base px-8 h-12 hover:from-[#FBBF24] hover:to-[#F59E0B] font-semibold"
            >
              Access Portal <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" })}
              className="border-white/20 text-white bg-white/5 hover:bg-white/10 text-base px-8 h-12"
            >
              Explore Services <ChevronDown className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="flex items-center justify-center gap-8 md:gap-16 flex-wrap text-center"
          >
            {[
              { val: "৳50M+", label: "Monthly GMV" },
              { val: "200+", label: "Active Buyers" },
              { val: "50+", label: "Trusted Suppliers" },
              { val: "7", label: "Dhaka Zones" },
            ].map(({ val, label }) => (
              <div key={label}>
                <div className="text-2xl md:text-3xl font-black text-amber-400">{val}</div>
                <div className="text-xs text-white/40 mt-1 uppercase tracking-widest">{label}</div>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Floating cards */}
        <FloatingCard
          className="top-32 left-[5%] w-52 hidden lg:block"
          delay={0.7}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-green-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-green-400" />
            </div>
            <span className="text-white/80 text-xs font-medium">Order Delivered</span>
          </div>
          <p className="text-white font-bold text-sm">50kg Chicken Breast</p>
          <p className="text-white/40 text-xs mt-1">Gulshan · just now</p>
          <div className="mt-3 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, delay: 1.5, ease: "easeOut" }}
            />
          </div>
        </FloatingCard>

        <FloatingCard
          className="top-40 right-[5%] w-52 hidden lg:block"
          delay={0.9}
        >
          <div className="text-white/40 text-xs mb-2 uppercase tracking-widest">New Quote Received</div>
          <p className="text-white font-bold text-sm">RFQ-0012 · 3 suppliers</p>
          <div className="mt-3 space-y-1.5">
            {["৳4,200", "৳3,950", "৳4,100"].map((price, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-1.5 flex-1 bg-white/10 rounded-full overflow-hidden mr-3">
                  <div
                    className={`h-full rounded-full ${i === 1 ? "bg-amber-400" : "bg-white/20"}`}
                    style={{ width: i === 1 ? "78%" : i === 0 ? "90%" : "85%" }}
                  />
                </div>
                <span className={`text-xs font-mono ${i === 1 ? "text-amber-400 font-bold" : "text-white/40"}`}>{price}</span>
              </div>
            ))}
          </div>
        </FloatingCard>

        <FloatingCard
          className="bottom-32 left-[8%] w-44 hidden lg:block"
          delay={1.1}
        >
          <div className="text-white/40 text-xs mb-2">GMV Today</div>
          <div className="text-amber-400 font-black text-2xl">৳1.2M</div>
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-1.5 mt-2"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span className="text-green-400 text-xs">Live</span>
          </motion.div>
        </FloatingCard>

        <FloatingCard
          className="bottom-40 right-[6%] w-48 hidden lg:block"
          delay={1.3}
        >
          <div className="text-white/40 text-xs mb-3">Active Orders</div>
          {["Dispatched", "In Transit", "Delivered"].map((s, i) => (
            <div key={s} className="flex items-center justify-between mb-2">
              <span className="text-white/70 text-xs">{s}</span>
              <span className={`text-xs font-bold ${i === 0 ? "text-cyan-400" : i === 1 ? "text-amber-400" : "text-green-400"}`}>
                {[12, 8, 34][i]}
              </span>
            </div>
          ))}
        </FloatingCard>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 cursor-pointer"
          onClick={() => document.getElementById("services")?.scrollIntoView({ behavior: "smooth" })}
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* SERVICES                                      */}
      {/* ══════════════════════════════════════════════ */}
      <section id="services" className="py-32 px-6 relative">
        <div className="absolute inset-0 opacity-[0.015]"
          style={{ backgroundImage: "radial-gradient(#fff 1px,transparent 1px)", backgroundSize: "30px 30px" }} />

        <div className="max-w-7xl mx-auto relative">
          <FadeUp className="text-center mb-16">
            <span className="text-xs font-semibold tracking-widest uppercase text-amber-400 mb-4 block">Three Portals</span>
            <h2 className="text-4xl md:text-5xl font-black mb-4">Built for every stakeholder</h2>
            <p className="text-white/50 text-lg max-w-xl mx-auto">
              Separate, purpose-built portals for buyers, suppliers and operations — all connected by a single intelligent platform.
            </p>
          </FadeUp>

          <div className="grid md:grid-cols-3 gap-6">
            <FadeUp delay={0.1}>
              <ServiceCard
                icon={Users}
                title="Buyer Portal"
                badge="For Restaurants & Hotels"
                color="bg-blue-500"
                description="Submit procurement requests in plain language, review competitive quotes, approve orders and track delivery in real-time."
                features={[
                  "Free-text purchase requests",
                  "Multi-supplier quote comparison",
                  "Real-time order tracking",
                  "14-step status visibility",
                  "Delivery confirmation",
                ]}
              />
            </FadeUp>
            <FadeUp delay={0.2}>
              <ServiceCard
                icon={Truck}
                title="Supplier Portal"
                badge="For Vendors & Distributors"
                color="bg-green-500"
                description="Receive RFQ invitations, submit competitive quotes, commit to delivery timelines and manage your fulfillment pipeline."
                features={[
                  "RFQ invitations with deadlines",
                  "Line-item quote submission",
                  "Delivery commitment tools",
                  "Performance scoring",
                  "Order fulfillment tracking",
                ]}
              />
            </FadeUp>
            <FadeUp delay={0.3}>
              <ServiceCard
                icon={BarChart3}
                title="Admin Portal"
                badge="For Operations & Finance"
                color="bg-amber-500"
                description="Orchestrate the full procurement cycle — manage buyers and suppliers, process RFQs, evaluate quotes and monitor platform GMV."
                features={[
                  "Full buyer & supplier management",
                  "RFQ creation and routing",
                  "Quote evaluation dashboard",
                  "Payment & fulfillment tracking",
                  "GMV analytics & reporting",
                ]}
              />
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* HOW IT WORKS                                  */}
      {/* ══════════════════════════════════════════════ */}
      <section id="how-it-works" className="py-32 px-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-amber-500/5 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <FadeUp>
                <span className="text-xs font-semibold tracking-widest uppercase text-amber-400 mb-4 block">Procurement Workflow</span>
                <h2 className="text-4xl md:text-5xl font-black mb-4">From request to delivery in one flow</h2>
                <p className="text-white/50 text-lg mb-12">
                  KOMEKINI digitalises the entire B2B foodservice supply chain — from an informal text message to a verified delivery receipt.
                </p>
              </FadeUp>
              <div className="space-y-8">
                <StepItem num="1" title="Buyer Submits Request" sub="Describe your items in plain text — chicken, vegetables, spices — with quantity and delivery date." />
                <StepItem num="2" title="Ops Creates RFQ" sub="The admin team converts requests into formal RFQs and invites the most suitable suppliers." />
                <StepItem num="3" title="Suppliers Submit Quotes" sub="Shortlisted suppliers compete with itemised quotes before the RFQ deadline." />
                <StepItem num="4" title="Best Quote Selected" sub="Operations evaluates and sends the winning quote to the buyer for approval." />
                <StepItem num="5" title="Order Fulfilled & Delivered" sub="Payment is tracked, goods are dispatched, delivery confirmed with POD." />
              </div>
            </div>

            {/* Animated pipeline visual */}
            <FadeUp delay={0.2}>
              <div className="relative bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent" />

                {/* Pipeline steps */}
                {[
                  { icon: FileText, label: "Request Received", color: "text-slate-400 bg-slate-500/20" },
                  { icon: Users, label: "RFQ Sent to Suppliers", color: "text-blue-400 bg-blue-500/20" },
                  { icon: Package, label: "Quotes Received", color: "text-violet-400 bg-violet-500/20" },
                  { icon: CheckCircle2, label: "Quote Approved", color: "text-amber-400 bg-amber-500/20" },
                  { icon: Truck, label: "Dispatched", color: "text-cyan-400 bg-cyan-500/20" },
                  { icon: ShoppingCart, label: "Delivered ✓", color: "text-green-400 bg-green-500/20" },
                ].map(({ icon: Icon, label, color }, i) => {
                  const ref = useRef(null);
                  const inView = useInView(ref, { once: true });
                  return (
                    <motion.div
                      key={label}
                      ref={ref}
                      initial={{ opacity: 0, x: 30 }}
                      animate={inView ? { opacity: 1, x: 0 } : {}}
                      transition={{ delay: i * 0.12, duration: 0.5 }}
                      className="flex items-center gap-4 relative"
                    >
                      {i < 5 && (
                        <div className="absolute left-5 top-10 bottom-0 w-px bg-white/10" />
                      )}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className={`flex-1 py-3 border-b border-white/5 ${i === 5 ? "border-0" : ""}`}>
                        <span className="text-white/80 text-sm font-medium">{label}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* FEATURES                                      */}
      {/* ══════════════════════════════════════════════ */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="text-center mb-16">
            <span className="text-xs font-semibold tracking-widest uppercase text-amber-400 mb-4 block">Platform Features</span>
            <h2 className="text-4xl md:text-5xl font-black mb-4">Everything you need to procure smarter</h2>
          </FadeUp>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Zap, label: "Real-time Order Tracking" },
              { icon: Globe, label: "7-Zone Dhaka Coverage" },
              { icon: Shield, label: "Verified Supplier Network" },
              { icon: Clock, label: "Same-day & Urgent Delivery" },
              { icon: TrendingUp, label: "GMV Analytics & Reporting" },
              { icon: BarChart3, label: "Quote Comparison Engine" },
              { icon: CheckCircle2, label: "Digital POD Confirmation" },
              { icon: FileText, label: "RFQ Automation" },
              { icon: Package, label: "Fulfillment Management" },
            ].map(({ icon, label }, i) => (
              <FadeUp key={label} delay={i * 0.06}>
                <FeaturePill icon={icon} label={label} />
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════ */}
      {/* CTA FOOTER BAND                               */}
      {/* ══════════════════════════════════════════════ */}
      <section className="py-32 px-6 relative overflow-hidden">
        <Orb className="w-[500px] h-[500px] bg-amber-500 top-0 left-1/2 -translate-x-1/2" />
        <div className="max-w-4xl mx-auto text-center relative">
          <FadeUp>
            <h2 className="text-5xl md:text-7xl font-black mb-6 tracking-tight">
              Ready to
              <span
                className="ml-3 bg-clip-text text-transparent"
                style={{ backgroundImage: "linear-gradient(135deg,#FBBF24,#F59E0B,#D97706)" }}
              >
                procure smarter?
              </span>
            </h2>
            <p className="text-white/50 text-xl mb-10 max-w-xl mx-auto">
              Join Bangladesh's leading B2B foodservice procurement network. Buyers, suppliers and ops in one platform.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap mb-12">
              <Button
                size="lg"
                onClick={() => setLocation("/login")}
                className="bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white border-0 shadow-2xl shadow-amber-500/40 text-lg px-10 h-14 hover:from-[#FBBF24] hover:to-[#F59E0B] font-bold"
              >
                Access Your Portal <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>

            {/* Demo credentials hint */}
            <div className="inline-flex flex-wrap items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-sm text-white/40">
              <span className="font-medium text-white/60">Quick demo access:</span>
              <span className="font-mono bg-white/5 px-2 py-1 rounded">admin@komekini.com</span>
              <span className="text-white/20">·</span>
              <span className="font-mono bg-white/5 px-2 py-1 rounded">thespiceroute@buyer.test</span>
              <span className="text-white/20">·</span>
              <span className="font-mono bg-white/5 px-2 py-1 rounded">agrofreshsupplies@supplier.test</span>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4 text-sm text-white/30">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-[#F59E0B] to-[#D97706] flex items-center justify-center">
              <span className="text-white font-black text-[10px]">K</span>
            </div>
            <span className="font-semibold text-white/50">KOMEKINI</span>
          </div>
          <span>B2B Foodservice Procurement · Dhaka, Bangladesh · {new Date().getFullYear()}</span>
          <button onClick={() => setLocation("/login")} className="text-amber-400/70 hover:text-amber-400 transition-colors">
            Sign In →
          </button>
        </div>
      </footer>
    </div>
  );
}
