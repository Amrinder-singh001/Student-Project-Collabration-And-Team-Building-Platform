import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/auth-schemas";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot Password — ProjectConnect" },
      {
        name: "description",
        content: "Request a secure password reset link for your ProjectConnect account.",
      },
      { property: "og:title", content: "Forgot Password — ProjectConnect" },
      {
        property: "og:description",
        content: "Request a secure password reset link for your ProjectConnect account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordValues) => {
    setFormError(null);
    const email = values.email.trim();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      setFormError("We couldn't send a reset email right now. Please try again.");
      return;
    }
    setSentEmail(email);
  };

  return (
    <div className="container-page grid min-h-[calc(100vh-4rem)] place-items-center py-12">
      <Card className="mx-auto w-full max-w-md shadow-lift">
        <CardHeader className="gap-2">
          <h1 className="text-2xl font-bold">Forgot your password?</h1>
          <p className="text-sm text-muted-foreground">
            Enter the email address linked to your ProjectConnect account.
          </p>
        </CardHeader>
        <CardContent>
          {sentEmail ? (
            <div className="space-y-5" role="status" aria-live="polite">
              <Alert>
                <MailCheck className="h-4 w-4" aria-hidden="true" />
                <AlertDescription>
                  If an account exists for <strong>{sentEmail}</strong>, we sent a password reset
                  email. The secure link expires, so use the newest email you receive.
                </AlertDescription>
              </Alert>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setSentEmail(null);
                  form.reset({ email: sentEmail });
                }}
              >
                Try another email
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                <Link to="/login" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to log in
                </Link>
              </p>
            </div>
          ) : (
            <form className="space-y-5" noValidate onSubmit={form.handleSubmit(onSubmit)}>
              {formError ? (
                <Alert variant="destructive">
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="recovery-email">Email</Label>
                <Input
                  id="recovery-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@college.edu"
                  aria-invalid={Boolean(form.formState.errors.email)}
                  {...form.register("email")}
                />
                {form.formState.errors.email ? (
                  <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                ) : null}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                Send reset link
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                <Link to="/login" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to log in
                </Link>
              </p>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}