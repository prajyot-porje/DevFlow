"use client";

import { useUser, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { LogOut, Settings, LayoutGrid } from "lucide-react";

export default function CustomUserButton() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();


  if (!isLoaded || !user) {
    return (
      <div className="w-8 h-8 rounded-full bg-[var(--color-bg-elevated)] animate-pulse border border-[var(--color-border-subtle)]" />
    );
  }

  const handleSignOut = async () => {
    await signOut(() => router.push("/"));
  };

  const initials =
    user.firstName?.[0] || user.primaryEmailAddress?.emailAddress?.[0]?.toUpperCase() || "U";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="focus:outline-none select-none">
        {/* Double-Bezel nested architecture for premium feel */}
        <div className="group relative p-0.5 rounded-full bg-[var(--color-border-subtle)] border border-[var(--color-border-default)] hover:border-[var(--color-border-strong)] active:scale-[0.97] transition-all duration-200 cursor-pointer">
          <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center bg-[var(--color-bg-surface)]">
            {user.imageUrl ? (
              <img
                src={user.imageUrl}
                alt={user.fullName || "User avatar"}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <span className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                {initials}
              </span>
            )}
          </div>
        </div>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] rounded-xl shadow-lg p-1.5 font-body animate-in fade-in slide-in-from-top-2 duration-150 ease-[var(--ease-out)]"
      >
        {/* User Info Header */}
        <div className="px-3 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-[var(--color-border-default)] bg-[var(--color-bg-elevated)] flex items-center justify-center shrink-0">
            {user.imageUrl ? (
              <img src={user.imageUrl} alt={user.fullName || "User"} className="w-full h-full object-cover" />
            ) : (
              <span className="font-heading text-xs font-semibold text-[var(--color-text-primary)]">
                {initials}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[var(--color-text-primary)] truncate leading-none mb-1">
              {user.fullName || "User"}
            </p>
            <p className="text-[11px] text-[var(--color-text-secondary)] truncate leading-none">
              {user.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </div>

        <DropdownMenuSeparator className="bg-[var(--color-border-subtle)] my-1.5" />

        {/* Dashboard link */}
        <DropdownMenuItem
          onClick={() => router.push("/chat")}
          className="flex items-center gap-2.5 px-3 py-2 cursor-pointer text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)] rounded-lg transition-colors duration-fast"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
          Dashboard
        </DropdownMenuItem>

        {/* Settings link */}
        <DropdownMenuItem
          onClick={() => router.push("/chat/settings")}
          className="flex items-center gap-2.5 px-3 py-2 cursor-pointer text-xs font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-bg-hover)] rounded-lg transition-colors duration-fast"
        >
          <Settings className="w-3.5 h-3.5 text-[var(--color-text-secondary)]" />
          Account Settings
        </DropdownMenuItem>

        <DropdownMenuSeparator className="bg-[var(--color-border-subtle)] my-1.5" />

        {/* Log Out Button */}
        <DropdownMenuItem
          onClick={handleSignOut}
          className="flex items-center gap-2.5 px-3 py-2 cursor-pointer text-xs font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 rounded-lg transition-colors duration-fast"
        >
          <LogOut className="w-3.5 h-3.5" />
          Log Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
