'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  villa_number: z.string().min(1, "Villa number is required"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoggedIn } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [isLoading, setIsLoading] = useState(false);

  if (isLoggedIn) {
    router.push("/dashboard");
    return null;
  }

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", villa_number: "" },
  });

  const handleLogin = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        toast({ title: "Sign in failed", description: result.error || "Invalid credentials", variant: "destructive" });
        return;
      }
      
      login(result.token, result.user);
      toast({ title: "Welcome back!", description: `Signed in as ${result.user.name}` });
      router.push("/dashboard");
    } catch (error) {
      toast({ title: "Sign in failed", description: "Network error", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        toast({ title: "Registration failed", description: result.error || "Could not create account", variant: "destructive" });
        return;
      }
      
      login(result.token, result.user);
      toast({ title: "Account created!", description: `Welcome, ${result.user.name}` });
      router.push("/dashboard");
    } catch (error) {
      toast({ title: "Registration failed", description: "Network error", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center gradient-mesh-subtle p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-mesh glow-shadow mb-4">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-8 h-8 text-white">
              <path d="M6 4v16M18 4v16M6 12h12M3 6h3M3 18h3M18 6h3M18 18h3" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Green Palms Gym</h1>
          <p className="text-sm text-muted-foreground">Society Fitness Management System</p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "register")}>
          <TabsList className="w-full grid grid-cols-2 bg-muted/50">
            <TabsTrigger value="login" className="data-[state=active]:bg-card data-[state=active]:shadow-sm" data-testid="tab-login">Sign In</TabsTrigger>
            <TabsTrigger value="register" className="data-[state=active]:bg-card data-[state=active]:shadow-sm" data-testid="tab-register">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-4">
            <Card className="border-border shadow-lg">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-semibold">Welcome back</CardTitle>
                <CardDescription className="text-muted-foreground">Sign in to your villa account</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form
                  onSubmit={loginForm.handleSubmit(handleLogin)}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="login-email" className="text-sm font-medium text-foreground">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="you@example.com"
                      className="h-11 bg-background border-border focus:border-primary"
                      data-testid="input-email"
                      {...loginForm.register("email")}
                    />
                    {loginForm.formState.errors.email && (
                      <p className="text-xs text-destructive font-medium">{loginForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password" className="text-sm font-medium text-foreground">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      className="h-11 bg-background border-border focus:border-primary"
                      data-testid="input-password"
                      {...loginForm.register("password")}
                    />
                    {loginForm.formState.errors.password && (
                      <p className="text-xs text-destructive font-medium">{loginForm.formState.errors.password.message}</p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-11 font-medium shadow-sm"
                    disabled={isLoading}
                    data-testid="button-signin"
                  >
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register" className="mt-4">
            <Card className="border-border shadow-lg">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-semibold">Create account</CardTitle>
                <CardDescription className="text-muted-foreground">Register with your villa number</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form
                  onSubmit={registerForm.handleSubmit(handleRegister)}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="reg-name" className="text-sm font-medium text-foreground">Full Name</Label>
                    <Input
                      id="reg-name"
                      placeholder="Ahmad Al-Rashidi"
                      className="h-11 bg-background border-border focus:border-primary"
                      data-testid="input-name"
                      {...registerForm.register("name")}
                    />
                    {registerForm.formState.errors.name && (
                      <p className="text-xs text-destructive font-medium">{registerForm.formState.errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-email" className="text-sm font-medium text-foreground">Email</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="you@example.com"
                      className="h-11 bg-background border-border focus:border-primary"
                      data-testid="input-reg-email"
                      {...registerForm.register("email")}
                    />
                    {registerForm.formState.errors.email && (
                      <p className="text-xs text-destructive font-medium">{registerForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-villa" className="text-sm font-medium text-foreground">Villa Number</Label>
                    <Input
                      id="reg-villa"
                      placeholder="V12"
                      className="h-11 bg-background border-border focus:border-primary"
                      data-testid="input-villa"
                      {...registerForm.register("villa_number")}
                    />
                    {registerForm.formState.errors.villa_number && (
                      <p className="text-xs text-destructive font-medium">{registerForm.formState.errors.villa_number.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password" className="text-sm font-medium text-foreground">Password</Label>
                    <Input
                      id="reg-password"
                      type="password"
                      placeholder="min 6 characters"
                      className="h-11 bg-background border-border focus:border-primary"
                      data-testid="input-reg-password"
                      {...registerForm.register("password")}
                    />
                    {registerForm.formState.errors.password && (
                      <p className="text-xs text-destructive font-medium">{registerForm.formState.errors.password.message}</p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-11 font-medium shadow-sm"
                    disabled={isLoading}
                    data-testid="button-register"
                  >
                    {isLoading ? "Creating account..." : "Create Account"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}