"use client";

import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function SignUpPage() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;
    setIsLoading(true);
    setError("");

    try {
      await signUp.create({
        firstName,
        lastName,
        emailAddress: email,
        password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (err: unknown) {
      const clerkError = err as { errors?: { longMessage?: string }[] };
      setError(clerkError.errors?.[0]?.longMessage || (err as Error).message || "Registration failed. Please check details.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded) return;
    setIsLoading(true);
    setError("");

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (completeSignUp.status === "complete") {
        await setActive({ session: completeSignUp.createdSessionId });
        router.push("/chat");
      } else {
        setError(`Verification succeeded but signup status is: ${completeSignUp.status}`);
      }
    } catch (err: unknown) {
      const clerkError = err as { errors?: { longMessage?: string }[] };
      setError(clerkError.errors?.[0]?.longMessage || (err as Error).message || "Invalid code. Please check and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!isLoaded) return;
    setError("");
    setResendSuccess(false);

    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 5000);
    } catch (err: unknown) {
      const clerkError = err as { errors?: { longMessage?: string }[] };
      setError(clerkError.errors?.[0]?.longMessage || (err as Error).message || "Failed to resend verification code.");
    }
  };

  const handleOAuthSignUp = async (provider: "oauth_google" | "oauth_github") => {
    if (!isLoaded) return;
    setIsOAuthLoading(provider);
    setError("");

    try {
      await signUp.authenticateWithRedirect({
        strategy: provider,
        redirectUrl: "/sso-callback",
        redirectUrlComplete: "/chat",
      });
    } catch (err: unknown) {
      const clerkError = err as { errors?: { longMessage?: string }[] };
      setError(clerkError.errors?.[0]?.longMessage || (err as Error).message || "Social registration failed.");
      setIsOAuthLoading(null);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--color-bg-page)] px-4 py-12 relative overflow-hidden select-none">
      {/* Subtle ambient light spots */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-[var(--color-accent)]/2 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-[var(--color-accent)]/2 blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-[420px] z-10 flex flex-col items-center">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2 mb-8 cursor-pointer select-none" onClick={() => router.push("/")}>
          <img
            src="/logo-new.png"
            alt="DevFlow Logo"
            className="w-7 h-7 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)] dark:drop-shadow-none dark:invert"
          />
          <span className="font-logo font-semibold text-lg tracking-normal text-[var(--color-text-primary)]">
            DevFlow
          </span>
        </div>

        {/* Double-Bezel card architecture */}
        <div className="w-full p-1.5 rounded-[24px] bg-[var(--color-border-subtle)] border border-[var(--color-border-default)] shadow-sm">
          <div className="w-full bg-[var(--color-bg-surface)] rounded-[calc(24px-0.375rem)] border border-[var(--color-border-subtle)] p-8">
            
            {/* STAGE 1: Standard Sign Up Form */}
            {!pendingVerification ? (
              <>
                {/* Header Text */}
                <div className="text-center mb-6">
                  <h1 className="font-heading text-xl font-bold tracking-tight text-[var(--color-text-primary)] mb-1.5">
                    Create your account
                  </h1>
                  <p className="font-body text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    Get started with DevFlow and build UIs in minutes
                  </p>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-body leading-relaxed animate-in fade-in slide-in-from-top-1">
                    {error}
                  </div>
                )}

                {/* Social Logins */}
                <div className="grid grid-cols-2 gap-2.5 mb-5">
                  <button
                    type="button"
                    onClick={() => handleOAuthSignUp("oauth_google")}
                    disabled={isLoading || !!isOAuthLoading}
                    className="flex items-center justify-center py-2.5 px-3 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-elevated)]/50 hover:bg-[var(--color-bg-hover)] text-xs font-medium text-[var(--color-text-primary)] transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                  >
                    {isOAuthLoading === "oauth_google" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                    ) : (
                      <svg className="w-3.5 h-3.5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                      </svg>
                    )}
                    Google
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOAuthSignUp("oauth_github")}
                    disabled={isLoading || !!isOAuthLoading}
                    className="flex items-center justify-center py-2.5 px-3 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-elevated)]/50 hover:bg-[var(--color-bg-hover)] text-xs font-medium text-[var(--color-text-primary)] transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
                  >
                    {isOAuthLoading === "oauth_github" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
                    ) : (
                      <svg className="w-3.5 h-3.5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.527-10-10-10z" />
                      </svg>
                    )}
                    GitHub
                  </button>
                </div>

                {/* Divider */}
                <div className="relative flex py-3 items-center mb-5">
                  <div className="flex-grow border-t border-[var(--color-border-subtle)]"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-[var(--color-text-tertiary)] uppercase font-mono tracking-widest">
                    or email
                  </span>
                  <div className="flex-grow border-t border-[var(--color-border-subtle)]"></div>
                </div>

                {/* Sign Up Form */}
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                        First name
                      </label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="John"
                        disabled={isLoading || !!isOAuthLoading}
                        className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2.5 outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-disabled)] transition-all duration-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                        Last name
                      </label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Doe"
                        disabled={isLoading || !!isOAuthLoading}
                        className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2.5 outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-disabled)] transition-all duration-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                      Email address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      disabled={isLoading || !!isOAuthLoading}
                      className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2.5 outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-disabled)] transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={isLoading || !!isOAuthLoading}
                      className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2.5 outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-disabled)] transition-all duration-200"
                    />
                  </div>

                  {/* Clerk Smart CAPTCHA container */}
                  <div id="clerk-captcha" className="my-2 flex justify-center" />

                  <button
                    type="submit"
                    disabled={isLoading || !!isOAuthLoading}
                    className="group relative w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-foreground)] font-heading text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        Sign Up
                        <div className="absolute right-4 w-5 h-5 rounded-full bg-[var(--color-accent-foreground)]/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <ArrowRight className="w-3 h-3 text-[var(--color-accent-foreground)]" />
                        </div>
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              /* STAGE 2: Verification Code Form */
              <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="text-center mb-6">
                  <div className="w-10 h-10 rounded-full bg-[var(--color-text-primary)]/5 border border-[var(--color-border-default)] flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-5 h-5 text-[var(--color-text-secondary)]" />
                  </div>
                  <h1 className="font-heading text-xl font-bold tracking-tight text-[var(--color-text-primary)] mb-1.5">
                    Check your email
                  </h1>
                  <p className="font-body text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    We&apos;ve sent a 6-digit code to <span className="font-medium text-[var(--color-text-primary)]">{email}</span>
                  </p>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-body leading-relaxed animate-in fade-in slide-in-from-top-1">
                    {error}
                  </div>
                )}

                {/* Resend Code Banner */}
                {resendSuccess && (
                  <div className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-green-500 text-xs font-body leading-relaxed">
                    Code resent successfully!
                  </div>
                )}

                <form onSubmit={handleVerify} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                      Verification code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      disabled={isLoading}
                      className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-mono text-center text-lg tracking-[0.25em] px-3 py-2.5 outline-none text-[var(--color-text-primary)] placeholder-[var(--color-text-disabled)] transition-all duration-200"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex items-center justify-center py-2.5 px-4 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-foreground)] font-heading text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify and Register"}
                  </button>

                  <div className="flex justify-between items-center text-[11px] font-body mt-2 px-1">
                    <button
                      type="button"
                      onClick={() => setPendingVerification(false)}
                      className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
                    >
                      ← Back to edit
                    </button>
                    <button
                      type="button"
                      onClick={handleResendCode}
                      className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
                    >
                      Resend code
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Link */}
        <p className="font-body text-xs text-[var(--color-text-secondary)] mt-6">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-[var(--color-text-primary)] hover:underline cursor-pointer"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
