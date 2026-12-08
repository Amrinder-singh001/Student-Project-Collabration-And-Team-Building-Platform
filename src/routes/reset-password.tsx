import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/auth-schemas";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — ProjectConnect" },
      {
        name: "description",
        content: "Choose a new password to securely restore access to your ProjectConnect account.",
      },
      { property: "og:title", content: "Reset Password — ProjectConnect" },
      {
        property: "og:description",
        content: "Choose a new password to securely restore access to your ProjectConnect account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [recoveryReady, setRecoveryReady] = useState<boolean | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  useEffect(() => {
    let active = true;
    const recoveryLink = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    if (!recoveryLink) {
      setRecoveryReady(false);
      return () => {
        active = false;
      };
    }

    void supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      window.history.replaceState(
        window.history.state,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
      setRecoveryReady(!error && Boolean(data.user));
    }).catch(() => {
      if (active) setRecoveryReady(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const onSubmit = async (values: ResetPasswordValues) => {
    setFormError(null);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setFormError("We couldn't update your password. This link may have expired; request a new one and try again.");
      return;
    }

    toast.success("Password updated. Please log in with your new password.");
    try {
      await signOut();
    } catch {
      await supabase.auth.signOut({ scope: "local" });
      await navigate({ to: "/login", replace: true });
    }
  };

  return (
    <div className="container-page grid min-h-[calc(100vh-4rem)] place-items-center py-12">
      <Card className="mx-auto w-full max-w-md shadow-lift">
        <CardHeader className="gap-2">
          <h1 className="text-2xl font-bold">Choose a new password</h1>
          <p className="text-sm text-muted-foreground">
            Use at least 8 characters, including an uppercase letter, a lowercase letter and a number.
          </p>
        </CardHeader>
        <CardContent>
          {recoveryReady === null ? (
            <p className="py-4 text-center text-sm text-muted-foreground" role="status">
              Checking your secure reset link…
            </p>
          ) : recoveryReady ? (
            <form className="space-y-5" noValidate onSubmit={form.handleSubmit(onSubmit)}>
              {formError ? (
                <Alert variant="destructive">
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(form.formState.errors.password)}
                  {...form.register("password")}
                />
                {form.formState.errors.password ? (
                  <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={Boolean(form.formState.errors.confirmPassword)}
                  {...form.register("confirmPassword")}
                />
                {form.formState.errors.confirmPassword ? (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                Update password
              </Button>
            </form>
          ) : (
            <div className="space-y-5">
              <Alert variant="destructive">
                <AlertDescription>
                  This reset link is invalid or has expired. Request a new link to continue.
                </AlertDescription>
              </Alert>
              <Button asChild size="lg" className="w-full">
                <Link to="/forgot-password">Request a new link</Link>
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                <Link to="/login" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to log in
                </Link>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}