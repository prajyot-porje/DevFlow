"use client";

import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";

export default function SSOCallbackPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--color-bg-page)] px-4">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--color-text-secondary)]" />
        <p className="text-xs text-[var(--color-text-secondary)] font-body tracking-wide">
          Completing authentication...
        </p>
      </div>
      <AuthenticateWithRedirectCallback />
    </div>
  );
}
