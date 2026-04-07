import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, ArrowRight, ShoppingCart, Users, BarChart3 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const DEMO_CREDENTIALS = [
  { label: "Admin", email: "admin@komekini.com", password: "Admin@2026!", color: "bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 border-amber-200" },
  { label: "Buyer", email: "thespiceroute@buyer.test", password: "Buyer@2026!", color: "bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border-blue-200" },
  { label: "Supplier", email: "agrofreshsupplies@supplier.test", password: "Supplier@2026!", color: "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 border-emerald-200" },
];

const PORTALS = [
  { icon: BarChart3, label: "Admin Portal", desc: "Operations & analytics", color: "text-amber-400" },
  { icon: ShoppingCart, label: "Buyer Portal", desc: "Procurement requests", color: "text-sky-400" },
  { icon: Users, label: "Supplier Portal", desc: "RFQ invitations & quotes", color: "text-emerald-400" },
];

export default function Login() {
  const [, setLocation] = useLocation();
  const { user, isLoading, refetch } = useAuth();
  const loginMutation = useLogin();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => {
    if (!user) return;
    const role = user.roleName;
    if (role === "buyer") setLocation("/buyer/dashboard");
    else if (role === "supplier") setLocation("/supplier/dashboard");
    else setLocation("/admin/dashboard");
  }, [user, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    try {
      const result = await loginMutation.mutateAsync({ data });
      localStorage.setItem("komekini_token", result.token);
      await refetch();
    } catch {
      toast.error("Invalid email or password.");
    }
  };

  const fillDemo = (cred: typeof DEMO_CREDENTIALS[0]) => {
    form.setValue("email", cred.email);
    form.setValue("password", cred.password);
  };

  return (
    <div className="min-h-screen w-full flex">
      {/* Left brand panel */}
      <div
        className="hidden lg:flex w-[420px] shrink-0 flex-col justify-between p-10"
        style={{ background: "hsl(var(--sidebar))" }}
      >
        <div>
          <div className="flex items-center gap-2.5 mb-12">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">K</span>
            </div>
            <span className="text-white font-bold tracking-wide text-lg">KOMEKINI</span>
          </div>

          <h2 className="text-2xl font-bold text-white leading-snug mb-3">
            Bangladesh's B2B<br />
            Foodservice Network
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "hsl(var(--sidebar-foreground) / 0.65)" }}>
            Connecting restaurants, hotels, and institutions with verified food suppliers across Dhaka.
          </p>
        </div>

        <div className="space-y-3">
          {PORTALS.map(({ icon: Icon, label, desc, color }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-lg p-3"
              style={{ background: "hsl(var(--sidebar-accent))" }}
            >
              <Icon className={`w-5 h-5 shrink-0 ${color}`} />
              <div>
                <p className="text-sm font-medium text-white">{label}</p>
                <p className="text-xs" style={{ color: "hsl(var(--sidebar-foreground) / 0.55)" }}>{desc}</p>
              </div>
            </div>
          ))}

          <p className="text-xs pt-2" style={{ color: "hsl(var(--sidebar-foreground) / 0.35)" }}>
            © {new Date().getFullYear()} KOMEKINI · Dhaka, Bangladesh
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden text-center">
            <h1 className="text-3xl font-bold text-primary tracking-tight">KOMEKINI</h1>
            <p className="text-sm text-muted-foreground mt-1">B2B Foodservice Procurement · Bangladesh</p>
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to access your portal</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Email address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="you@example.com"
                        autoComplete="email"
                        className="h-10"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        autoComplete="current-password"
                        className="h-10"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full h-10 gap-2 font-semibold"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
                ) : (
                  <>Sign In <ArrowRight className="w-4 h-4" /></>
                )}
              </Button>
            </form>
          </Form>

          {/* Demo logins */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground font-medium">Quick demo access</span>
              <div className="flex-1 h-px bg-border" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_CREDENTIALS.map(cred => (
                <button
                  key={cred.label}
                  type="button"
                  onClick={() => fillDemo(cred)}
                  className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${cred.color}`}
                >
                  {cred.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Click a role above, then Sign In
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
