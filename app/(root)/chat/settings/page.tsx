"use client"

import { useState, useEffect, Suspense, useRef } from "react"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  User,
  Bot,
  Palette,
  Shield,
  Moon,
  Sun,
  Monitor,
  Check,
  Sparkles,
  Zap,
  MessageSquare,
  Camera,
  KeyRound,
  Loader2,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useUser } from "@clerk/nextjs"
import { SettingsPageSkeleton } from "@/components/custom/Loaders"
import { toast } from "sonner"

// ── Model options ────────────────────────────────────────────────────────────
const MODEL_OPTIONS = [
  {
    label: "Auto Router",
    provider: "OpenRouter",
    value: "auto",
    description: "Automatically routes to the best available free model",
    badge: "Recommended",
    icon: Sparkles,
  },
  {
    label: "Poolside Laguna-M.1 (Free)",
    provider: "Poolside",
    value: "poolside/laguna-m.1:free",
    description: "High performance code generation",
    badge: "Recommended",
    icon: Zap,
  },
  {
    label: "Nvidia Nemotron-3 Super 120B (Free)",
    provider: "Nvidia",
    value: "nvidia/nemotron-3-super-120b-a12b:free",
    description: "Large model, excellent for instructions",
    badge: "Free",
    icon: Zap,
  },
  {
    label: "OpenAI GPT-OSS-20B (Free)",
    provider: "OpenAI",
    value: "openai/gpt-oss-20b:free",
    description: "Specialized in open-source generation",
    badge: "Free",
    icon: Zap,
  },
  {
    label: "Llama 3.3 70B Instruct (Free)",
    provider: "Meta",
    value: "meta-llama/llama-3.3-70b-instruct:free",
    description: "State-of-the-art open model from Meta",
    badge: "Free",
    icon: Zap,
  },
  {
    label: "Qwen 3 Coder (Free)",
    provider: "Qwen",
    value: "qwen/qwen3-coder:free",
    description: "Excellent code reasoning and generation",
    badge: "Free",
    icon: Zap,
  },
]

const THEME_OPTIONS = [
  {
    label: "Light",
    value: "light",
    icon: Sun,
    description: "Clean and bright",
    preview: "bg-[#ffffff]",
    previewAccent: "bg-[#09090b]",
  },
  {
    label: "Dark",
    value: "dark",
    icon: Moon,
    description: "Easy on the eyes",
    preview: "bg-[#09090b]",
    previewAccent: "bg-[#ffffff]",
  },
  {
    label: "System",
    value: "system",
    icon: Monitor,
    description: "Match your device",
    preview: "bg-gradient-to-r from-[#ffffff] to-[#09090b]",
    previewAccent: "bg-[#71717a]",
  },
]

// ── Navigation tabs ──────────────────────────────────────────────────────────
const TABS = [
  { id: "account", label: "Account", icon: User },
  { id: "project", label: "Preferences", icon: Bot },
]

// ═══════════════════════════════════════════════════════════════════════════════
// Component
// ═══════════════════════════════════════════════════════════════════════════════

const Settings = () => {
  const [selectedModel, setSelectedModel] = useState(MODEL_OPTIONS[0].value)
  const [activeTab, setActiveTab] = useState("account")
  const { theme, setTheme } = useTheme()
  const { user, isLoaded } = useUser()
  const usage = useQuery(api.users.getUserConversationUsage, user ? { uid: user.id } : "skip")

  // Form states for custom profile settings
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "")
      setLastName(user.lastName || "")
    }
  }, [user])

  useEffect(() => {
    const storedModel = localStorage.getItem("ai-model")
    if (storedModel && MODEL_OPTIONS.some((opt) => opt.value === storedModel)) {
      setSelectedModel(storedModel)
    }
  }, [])

  const handleModelChange = (value: string) => {
    setSelectedModel(value)
    localStorage.setItem("ai-model", value)
  }

  const handleThemeChange = (value: string) => {
    setTheme(value)
  }

  // Usage calculations
  const usagePercent = usage ? Math.round((usage.conversationCount / usage.limit) * 100) : 0
  const usageColor = usagePercent >= 100 ? "bg-[var(--color-danger)]" : usagePercent >= 75 ? "bg-amber-500" : "bg-[var(--color-success)]"
  const usageTextColor = usagePercent >= 100 ? "text-[var(--color-danger)]" : usagePercent >= 75 ? "text-amber-500" : "text-[var(--color-success)]"

  return (
    <div className="h-full bg-[var(--color-bg-page)] overflow-y-auto">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* ── Page Header ── */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Settings
          </h1>
          <p className="font-body text-[var(--color-text-secondary)] mt-1.5 text-[15px]">
            Manage your account and project preferences
          </p>
        </div>

        {/* ── Tab Navigation ── */}
        <div className="flex gap-1 mb-8 p-1 bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] rounded-xl w-fit">
          {TABS.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium font-body transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] shadow-sm"
                    : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* ═══ Account Tab ═══ */}
        {activeTab === "account" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {!isLoaded || !user ? (
              <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6">
                <div className="w-full max-w-[700px] flex flex-col gap-6 animate-pulse p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-[var(--color-bg-elevated)]" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 bg-[var(--color-bg-elevated)] rounded-md w-1/3" />
                      <div className="h-3 bg-[var(--color-bg-elevated)] rounded-md w-1/2" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="h-10 bg-[var(--color-bg-elevated)] rounded-md w-full" />
                    <div className="h-10 bg-[var(--color-bg-elevated)] rounded-md w-full" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Profile Details Block */}
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
                  <div className="px-6 py-5 border-b border-[var(--color-border-subtle)]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/20 flex items-center justify-center">
                        <User className="w-4 h-4 text-[var(--color-accent)]" />
                      </div>
                      <div>
                        <h2 className="font-heading font-semibold text-[var(--color-text-primary)]">Profile Details</h2>
                        <p className="font-body text-[13px] text-[var(--color-text-secondary)]">Manage your display name and public image</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Avatar Upload */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                      <div className="relative group w-20 h-20 rounded-full border border-[var(--color-border-default)] bg-[var(--color-bg-elevated)] overflow-hidden shrink-0 flex items-center justify-center">
                        {isUploadingImage ? (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                            <Loader2 className="w-5 h-5 text-white animate-spin" />
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[10px] font-medium font-body transition-opacity duration-150 cursor-pointer z-10"
                          >
                            <Camera className="w-4 h-4 mb-1" />
                            Change
                          </button>
                        )}
                        {user.imageUrl ? (
                          <img src={user.imageUrl} alt="Profile avatar" className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-heading text-xl font-bold text-[var(--color-text-secondary)]">
                            {user.firstName?.[0] || user.primaryEmailAddress?.emailAddress?.[0]?.toUpperCase()}
                          </span>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0]
                            if (!file) return
                            setIsUploadingImage(true)
                            try {
                              await user.setProfileImage({ file })
                              toast.success("Profile image updated successfully")
                            } catch (err: unknown) {
                              const clerkError = err as { errors?: { longMessage?: string }[] };
                              toast.error(clerkError.errors?.[0]?.longMessage || (err as Error).message || "Failed to update profile image")
                            } finally {
                              setIsUploadingImage(false);
                            }
                          }}
                          className="hidden"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-heading text-sm font-semibold text-[var(--color-text-primary)]">Profile Picture</h3>
                        <p className="font-body text-xs text-[var(--color-text-secondary)] max-w-sm leading-relaxed">
                          Recommended: Square image, PNG or JPEG. Click image to upload.
                        </p>
                      </div>
                    </div>

                    {/* Profile Fields Form */}
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault()
                        setIsSavingProfile(true)
                        try {
                          await user.update({
                            firstName,
                            lastName,
                          })
                          toast.success("Profile details saved")
                        } catch (err: unknown) {
                          const clerkError = err as { errors?: { longMessage?: string }[] };
                          toast.error(clerkError.errors?.[0]?.longMessage || (err as Error).message || "Failed to save details")
                        } finally {
                          setIsSavingProfile(false);
                        }
                      }}
                      className="space-y-4 max-w-xl"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                            First name
                          </Label>
                          <input
                            type="text"
                            required
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2 outline-none text-[var(--color-text-primary)] transition-all duration-200"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                            Last name
                          </Label>
                          <input
                            type="text"
                            required
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2 outline-none text-[var(--color-text-primary)] transition-all duration-200"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                          Email address
                        </Label>
                        <input
                          type="email"
                          disabled
                          value={user.primaryEmailAddress?.emailAddress || ""}
                          className="w-full bg-[var(--color-bg-elevated)]/50 border border-[var(--color-border-subtle)] rounded-lg font-body text-sm px-3.5 py-2 outline-none text-[var(--color-text-secondary)] cursor-not-allowed"
                        />
                        <p className="font-body text-[10px] text-[var(--color-text-tertiary)] italic">
                          Primary email address cannot be changed from settings.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={isSavingProfile}
                        className="flex items-center justify-center py-2 px-4 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-foreground)] font-heading text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50"
                      >
                        {isSavingProfile ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                        ) : null}
                        Save Profile
                      </button>
                    </form>
                  </div>
                </div>

                {/* Password / Security Block */}
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
                  <div className="px-6 py-5 border-b border-[var(--color-border-subtle)]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <KeyRound className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div>
                        <h2 className="font-heading font-semibold text-[var(--color-text-primary)]">Password & Security</h2>
                        <p className="font-body text-[13px] text-[var(--color-text-secondary)]">Change password or view security provider</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    {user.passwordEnabled ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault()
                          if (newPassword !== confirmPassword) {
                            toast.error("Passwords do not match")
                            return
                          }
                          setIsUpdatingPassword(true)
                          try {
                            await user.updatePassword({
                              currentPassword,
                              newPassword,
                            })
                            toast.success("Password changed successfully")
                            setCurrentPassword("")
                            setNewPassword("")
                            setConfirmPassword("")
                          } catch (err: unknown) {
                            const clerkError = err as { errors?: { longMessage?: string }[] };
                            toast.error(clerkError.errors?.[0]?.longMessage || (err as Error).message || "Failed to update password")
                          } finally {
                            setIsUpdatingPassword(false);
                          }
                        }}
                        className="space-y-4 max-w-xl"
                      >
                        <div className="space-y-1.5">
                          <Label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                            Current password
                          </Label>
                          <input
                            type="password"
                            required
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2 outline-none text-[var(--color-text-primary)] transition-all duration-200"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <Label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                              New password
                            </Label>
                            <input
                              type="password"
                              required
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2 outline-none text-[var(--color-text-primary)] transition-all duration-200"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="font-heading text-xs font-semibold text-[var(--color-text-secondary)]">
                              Confirm new password
                            </Label>
                            <input
                              type="password"
                              required
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border-default)] focus:border-[var(--color-text-primary)] rounded-lg font-body text-sm px-3.5 py-2 outline-none text-[var(--color-text-primary)] transition-all duration-200"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={isUpdatingPassword}
                          className="flex items-center justify-center py-2 px-4 rounded-lg bg-[var(--color-accent)] text-[var(--color-accent-foreground)] font-heading text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50"
                        >
                          {isUpdatingPassword ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                          ) : null}
                          Change Password
                        </button>
                      </form>
                    ) : (
                      <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-elevated)]/30 p-5 max-w-xl">
                        <h3 className="font-heading text-sm font-semibold text-[var(--color-text-primary)] mb-2 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                          OAuth Authentication Active
                        </h3>
                        <p className="font-body text-xs text-[var(--color-text-secondary)] leading-relaxed">
                          Your account is secured via Single Sign-On (SSO) with your Google or GitHub account. 
                          Password administration is managed securely by your auth provider.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══ Preferences Tab ═══ */}
        {activeTab === "project" && (
          <div className="space-y-6 animate-in fade-in duration-300">

            {/* ── AI Model Selector ── */}
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
              <div className="px-6 py-5 border-b border-[var(--color-border-subtle)]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-purple-500" />
                  </div>
                  <div>
                    <h2 className="font-heading font-semibold text-[var(--color-text-primary)]">AI Model</h2>
                    <p className="font-body text-[13px] text-[var(--color-text-secondary)]">Choose the AI model for code generation</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MODEL_OPTIONS.map((model) => {
                    const isSelected = selectedModel === model.value
                    return (
                      <button
                        key={model.value}
                        onClick={() => handleModelChange(model.value)}
                        className={`relative flex items-start gap-3 p-4 rounded-xl border text-left transition-all duration-200 ${
                          isSelected
                            ? "border-[var(--color-accent)]/50 bg-[var(--color-accent)]/5 ring-1 ring-[var(--color-accent)]/20"
                            : "border-[var(--color-border-subtle)] bg-[var(--color-bg-elevated)]/50 hover:border-[var(--color-border-default)] hover:bg-[var(--color-bg-elevated)]"
                        }`}
                      >
                        {/* Selection indicator */}
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all duration-200 ${
                          isSelected
                            ? "border-[var(--color-accent)] bg-[var(--color-accent)]"
                            : "border-[var(--color-border-strong)]"
                        }`}>
                          {isSelected && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-heading font-semibold text-[14px] text-[var(--color-text-primary)]">{model.label}</span>
                            {model.badge === "Recommended" && (
                              <Badge className="bg-[var(--color-accent)]/10 text-[var(--color-accent)] border-[var(--color-accent)]/20 text-[10px] px-1.5 py-0">
                                ★
                              </Badge>
                            )}
                          </div>
                          <span className="font-body text-[12px] text-[var(--color-text-tertiary)]">{model.provider}</span>
                          <p className="font-body text-[12px] text-[var(--color-text-secondary)] mt-1 line-clamp-1">{model.description}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* ── Usage Meter ── */}
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
              <div className="px-6 py-5 border-b border-[var(--color-border-subtle)]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <h2 className="font-heading font-semibold text-[var(--color-text-primary)]">Daily Usage</h2>
                    <p className="font-body text-[13px] text-[var(--color-text-secondary)]">Track your daily message limit</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                {usage ? (
                  <div>
                    {/* Stats row */}
                    <div className="flex items-baseline justify-between mb-3">
                      <div className="flex items-baseline gap-1">
                        <span className={`font-heading text-3xl font-bold ${usageTextColor}`}>
                          {usage.conversationCount}
                        </span>
                        <span className="font-body text-[var(--color-text-tertiary)] text-sm">
                          / {usage.limit}
                        </span>
                      </div>
                      <span className="font-body text-[13px] text-[var(--color-text-secondary)]">
                        {usage.limit - usage.conversationCount} remaining
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="h-2.5 rounded-full bg-[var(--color-bg-elevated)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${usageColor} transition-all duration-500 ease-out`}
                        style={{ width: `${Math.min(usagePercent, 100)}%` }}
                      />
                    </div>

                    {usagePercent >= 100 && (
                      <p className="font-body text-[13px] text-[var(--color-danger)] mt-3 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-danger)] animate-pulse" />
                        Daily limit reached. Resets at midnight.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-[var(--color-border-default)] border-t-[var(--color-accent)] animate-spin" />
                    <span className="font-body text-[13px] text-[var(--color-text-secondary)]">Loading usage data…</span>
                  </div>
                )}
              </div>
            </div>

            {/* ── Appearance ── */}
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
              <div className="px-6 py-5 border-b border-[var(--color-border-subtle)]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                    <Palette className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div>
                    <h2 className="font-heading font-semibold text-[var(--color-text-primary)]">Appearance</h2>
                    <p className="font-body text-[13px] text-[var(--color-text-secondary)]">Customize the look and feel</p>
                  </div>
                </div>
              </div>
              <div className="p-6">
                <Label className="font-heading text-sm font-medium text-[var(--color-text-primary)] mb-4 block">
                  Theme
                </Label>
                <div className="grid grid-cols-3 gap-3">
                  {THEME_OPTIONS.map((option) => {
                    const Icon = option.icon
                    const isSelected = theme === option.value
                    return (
                      <button
                        key={option.value}
                        onClick={() => handleThemeChange(option.value)}
                        className={`relative flex flex-col items-center gap-3 p-5 rounded-xl border transition-all duration-200 ${
                          isSelected
                            ? "border-[var(--color-accent)]/50 bg-[var(--color-accent)]/5 ring-1 ring-[var(--color-accent)]/20"
                            : "border-[var(--color-border-subtle)] bg-[var(--color-bg-elevated)]/50 hover:border-[var(--color-border-default)] hover:bg-[var(--color-bg-elevated)]"
                        }`}
                      >
                        {/* Theme preview swatch */}
                        <div className={`w-full h-10 rounded-lg ${option.preview} border border-[var(--color-border-subtle)] overflow-hidden relative`}>
                          <div className={`absolute bottom-1 left-1 w-4 h-1.5 rounded-sm ${option.previewAccent}`} />
                          <div className={`absolute bottom-1 left-6 w-6 h-1.5 rounded-sm ${option.previewAccent} opacity-30`} />
                        </div>
                        <div className="text-center">
                          <Icon className={`w-4 h-4 mx-auto mb-1 ${isSelected ? "text-[var(--color-accent)]" : "text-[var(--color-text-secondary)]"}`} />
                          <span className={`font-heading text-[13px] font-medium ${isSelected ? "text-[var(--color-accent)]" : "text-[var(--color-text-primary)]"}`}>
                            {option.label}
                          </span>
                          <p className="font-body text-[11px] text-[var(--color-text-tertiary)] mt-0.5">{option.description}</p>
                        </div>

                        {/* Check badge */}
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[var(--color-accent)] flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* ── Privacy & Security ── */}
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] overflow-hidden">
              <div className="px-6 py-5 border-b border-[var(--color-border-subtle)]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div>
                    <h2 className="font-heading font-semibold text-[var(--color-text-primary)]">Privacy & Security</h2>
                    <p className="font-body text-[13px] text-[var(--color-text-secondary)]">How your data is protected</p>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border-subtle)] p-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-2 h-2 rounded-full bg-[var(--color-success)]" />
                    <span className="font-heading text-sm font-medium text-[var(--color-text-primary)]">Data Protection</span>
                  </div>
                  <div className="space-y-2 font-body text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                    <p>• Projects and conversations are encrypted and stored securely</p>
                    <p>• Personal information is never shared with third parties</p>
                    <p>• AI processing follows privacy-first principles</p>
                    <p>• Full ownership of your code and projects</p>
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--color-accent)]/5 border border-[var(--color-accent)]/10 p-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="w-2 h-2 rounded-full bg-[var(--color-accent)]" />
                    <span className="font-heading text-sm font-medium text-[var(--color-text-primary)]">Security Features</span>
                  </div>
                  <div className="space-y-2 font-body text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                    <p>• End-to-end encryption for all data transmission</p>
                    <p>• Regular security audits and compliance checks</p>
                    <p>• Secure authentication through Clerk</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsPageSkeleton />}>
      <Settings />
    </Suspense>
  )
}
