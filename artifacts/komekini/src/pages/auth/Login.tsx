import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const DEMO_CREDENTIALS = [
  { label: "Admin", email: "admin@komekini.com", password: "Admin@2026!" },
  { label: "Buyer", email: "thespiceroute@buyer.test", password: "Buyer@2026!" },
  { label: "Supplier", email: "agrofreshsupplies@supplier.test", password: "Supplier@2026!" },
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
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-primary tracking-tight">KOMEKINI</h1>
          <p className="text-sm text-muted-foreground mt-1">B2B Foodservice Procurement · Bangladesh</p>
        </div>

        <Card className="shadow-lg border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Sign In</CardTitle>
            <CardDescription>Access your portal</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="you@example.com"
                          autoComplete="email"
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
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          autoComplete="current-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...</>
                  ) : "Sign In"}
                </Button>
              </form>
            </Form>

            <div className="mt-6 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground font-medium mb-2">Quick Demo Login:</p>
              <div className="flex gap-2 flex-wrap">
                {DEMO_CREDENTIALS.map(cred => (
                  <Button
                    key={cred.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => fillDemo(cred)}
                  >
                    {cred.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
