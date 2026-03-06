"use client"

import Link from "next/link"
import { memo, useEffect, useMemo, useRef, useState } from "react"
import { BookOpen, Gauge, MonitorCog, Sparkles, UserRound } from "lucide-react"
import { useTheme } from "next-themes"

import { MainNav } from "@/components/main-nav"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { useAuth } from "@/components/auth/auth-provider"
import { appearanceThemes, applyThemeDocumentClasses, type AppearanceTheme } from "@/lib/appearance"
import { hydrateUserSettingsForSession, syncUserSettingsToSupabase } from "@/lib/user-settings-sync"
import {
  areUserSettingsEqual,
  applyUserSettingsClasses,
  defaultUserSettings,
  readUserSettings,
  type UserSettings,
  writeUserSettings,
} from "@/lib/user-settings"

export function SettingsPageClient() {
  const { user, isGuest, loading } = useAuth()
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [settings, setSettings] = useState<UserSettings>(defaultUserSettings)
  const persistenceTimeoutRef = useRef<number | null>(null)
  const hasLoadedSettingsRef = useRef(false)
  const [syncStatus, setSyncStatus] = useState<"idle" | "saving" | "saved" | "error">("idle")
  const userMetadata = (user as { user_metadata?: { name?: string; full_name?: string } } | null)?.user_metadata

  useEffect(() => {
    const loadedSettings = readUserSettings()
    setSettings(loadedSettings)
    applyUserSettingsClasses(loadedSettings)
    hasLoadedSettingsRef.current = true
  }, [])

  useEffect(() => {
    if (loading || !hasLoadedSettingsRef.current) {
      return
    }

    if (!user || isGuest) {
      const localSettings = readUserSettings()
      setSettings((currentSettings) => (areUserSettingsEqual(currentSettings, localSettings) ? currentSettings : localSettings))
      setSyncStatus("idle")
      return
    }

    let cancelled = false

    void (async () => {
      const result = await hydrateUserSettingsForSession()
      if (cancelled) {
        return
      }

      setSettings((currentSettings) =>
        areUserSettingsEqual(currentSettings, result.settings) ? currentSettings : result.settings,
      )
      setSyncStatus(result.error ? "error" : "saved")
    })()

    return () => {
      cancelled = true
    }
  }, [isGuest, loading, user])

  useEffect(() => {
    if (!hasLoadedSettingsRef.current) {
      return
    }

    if (persistenceTimeoutRef.current) {
      window.clearTimeout(persistenceTimeoutRef.current)
    }

    persistenceTimeoutRef.current = window.setTimeout(() => {
      writeUserSettings(settings)
      if (user && !isGuest) {
        setSyncStatus("saving")
        void syncUserSettingsToSupabase(settings).then(({ error }) => {
          setSyncStatus(error ? "error" : "saved")
        })
      } else {
        setSyncStatus("idle")
      }
    }, 120)

    return () => {
      if (persistenceTimeoutRef.current) {
        window.clearTimeout(persistenceTimeoutRef.current)
      }
    }
  }, [isGuest, settings, user])

  useEffect(() => {
    applyUserSettingsClasses(settings)
  }, [settings.workspaceDensity, settings.reduceMotion])

  const activeTheme = (theme as AppearanceTheme | undefined) ?? "dracula"
  const resolvedThemeMode = resolvedTheme === "light" ? "light" : "dark"

  const profileName =
    userMetadata?.name || userMetadata?.full_name || user?.email?.split("@")[0] || (isGuest ? "Guest learner" : "Visitor")

  const studySummary = useMemo(() => {
    if (settings.learningGoalMinutes >= 45) {
      return "Deep work"
    }
    if (settings.learningGoalMinutes >= 25) {
      return "Focused practice"
    }
    return "Quick daily reps"
  }, [settings.learningGoalMinutes])

  const updateSettings = (updater: (currentSettings: UserSettings) => UserSettings) => {
    setSettings((currentSettings) => updater(currentSettings))
  }

  const commitSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setSettings((currentSettings) => {
      if (currentSettings[key] === value) {
        return currentSettings
      }

      return {
        ...currentSettings,
        [key]: value,
      }
    })
  }

  const handleThemeChange = (nextTheme: AppearanceTheme) => {
    if (nextTheme === activeTheme) {
      return
    }

    setTheme(nextTheme)
    applyThemeDocumentClasses(nextTheme, resolvedThemeMode)
  }

  const appearanceThemeCards = useMemo(
    () =>
      appearanceThemes.map((themeOption) => ({
        ...themeOption,
        isActive: activeTheme === themeOption.id,
      })),
    [activeTheme],
  )

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.12),transparent_28%),radial-gradient(circle_at_85%_15%,rgba(249,115,22,0.12),transparent_22%),linear-gradient(180deg,var(--background),color-mix(in_oklch,var(--background)_82%,var(--primary)_18%))]">
      <MainNav currentPath="/settings" />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-[2rem] border border-border/60 bg-card/75 p-6 shadow-[0_30px_120px_rgba(15,23,42,0.10)] backdrop-blur xl:p-8">
          <div className="grid gap-6 xl:grid-cols-[1.25fr_0.9fr]">
            <div className="space-y-4">
              <Badge variant="secondary" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]">
                Settings Hub
              </Badge>
              <div className="space-y-3">
                <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                  Shape the workspace around how you learn.
                </h1>
                <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                  Centralize account details, theme presets, study preferences, and workbench defaults in one place so the learning flow feels personal instead of generic.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border/50 bg-background/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Profile</p>
                  <p className="mt-2 text-lg font-semibold">{profileName}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{isGuest ? "Local guest mode" : user?.email || "Signed out"}</p>
                </div>
                <div className="rounded-2xl border border-border/50 bg-background/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Study cadence</p>
                  <p className="mt-2 text-lg font-semibold">{settings.learningGoalMinutes} min</p>
                  <p className="mt-1 text-xs text-muted-foreground">{studySummary}</p>
                </div>
                <div className="rounded-2xl border border-border/50 bg-background/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Appearance</p>
                  <p className="mt-2 text-lg font-semibold">
                    {appearanceThemes.find((themeOption) => themeOption.id === activeTheme)?.label || "Dracula"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Theme classes apply instantly across the app.</p>
                </div>
              </div>
            </div>

            <Card className="border-border/60 bg-background/85 shadow-none">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Personal learning cockpit
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>
                  Use this page to tune how dense the workspace feels, how guided lessons behave, and which visual palette carries across tools, lessons, and practice.
                </p>
                <div className="grid gap-2">
                  <Link href="/learn" className="rounded-xl border border-border/50 bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/60">
                    Continue learning
                  </Link>
                  <Link href="/practice" className="rounded-xl border border-border/50 bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/60">
                    Revisit practice sets
                  </Link>
                  <Link href="/tools" className="rounded-xl border border-border/50 bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted/60">
                    Open the workbench
                  </Link>
                </div>
                <div className="rounded-xl border border-border/50 bg-background/70 px-3 py-2 text-xs">
                  <span className="font-medium text-foreground">Sync:</span>{" "}
                  {isGuest || !user
                    ? "Local defaults"
                    : syncStatus === "saving"
                      ? "Saving to Supabase"
                      : syncStatus === "error"
                        ? "Using cached settings"
                        : "Backed by Supabase"}
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <Card className="border-border/60 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="h-4 w-4 text-primary" />
                Account details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl border border-border/50 bg-background/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Display name</p>
                <p className="mt-2 text-lg font-semibold">{profileName}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/50 bg-background/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Email</p>
                  <p className="mt-2 break-all text-sm font-medium text-foreground">{user?.email || "Not signed in"}</p>
                </div>
                <div className="rounded-2xl border border-border/50 bg-background/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Mode</p>
                  <p className="mt-2 text-sm font-medium text-foreground">{isGuest ? "Guest mode" : user ? "Authenticated" : "Anonymous"}</p>
                </div>
              </div>
              {user?.id && (
                <div className="rounded-2xl border border-border/50 bg-background/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">User ID</p>
                  <p className="mt-2 break-all font-mono text-xs text-muted-foreground">{user.id}</p>
                </div>
              )}
              <p className="text-xs leading-5 text-muted-foreground">
                Account authentication is handled through Supabase. Progress syncing and saved designs will continue to use your signed-in identity automatically.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MonitorCog className="h-4 w-4 text-primary" />
                Appearance presets
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {appearanceThemeCards.map((themeOption) => {
                  return (
                    <button
                      key={themeOption.id}
                      onClick={() => handleThemeChange(themeOption.id)}
                      className={`rounded-2xl border p-3 text-left transition-all ${
                        themeOption.isActive
                          ? "border-primary bg-primary/10 shadow-md"
                          : "border-border/50 bg-background/80 hover:border-border hover:bg-muted/40"
                      }`}
                    >
                      <div
                        className="h-18 rounded-xl border border-white/15"
                        style={{
                          background: `linear-gradient(135deg, ${themeOption.preview.from}, ${themeOption.preview.to})`,
                        }}
                      >
                        <div className="flex h-full items-end justify-between p-3">
                          <div className="h-3 w-12 rounded-full bg-white/70" />
                          <div className="h-5 w-5 rounded-full" style={{ backgroundColor: themeOption.preview.accent }} />
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <p className="text-sm font-medium">{themeOption.label}</p>
                        {themeOption.isActive && <Badge>Active</Badge>}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{themeOption.description}</p>
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 xl:grid-cols-2">
          <Card className="border-border/60 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-4 w-4 text-primary" />
                Learning experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <Label className="text-sm font-medium">Daily study goal</Label>
                    <p className="text-xs text-muted-foreground">Set the session length you want the app to optimize around.</p>
                  </div>
                  <Badge variant="secondary">{settings.learningGoalMinutes} min</Badge>
                </div>
                <Slider
                  value={[settings.learningGoalMinutes]}
                  onValueChange={(values) => {
                    const nextValue = values[0] ?? 20
                    setSettings((currentSettings) =>
                      currentSettings.learningGoalMinutes === nextValue
                        ? currentSettings
                        : { ...currentSettings, learningGoalMinutes: nextValue },
                    )
                  }}
                  onValueCommit={(values) => commitSetting("learningGoalMinutes", values[0] ?? 20)}
                  min={10}
                  max={90}
                  step={5}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Explanation depth</Label>
                <Select
                  value={settings.learningIntensity}
                  onValueChange={(value) => updateSettings((currentSettings) => ({ ...currentSettings, learningIntensity: value as UserSettings["learningIntensity"] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="guided">Guided</SelectItem>
                    <SelectItem value="balanced">Balanced</SelectItem>
                    <SelectItem value="deep">Deep dive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4 rounded-2xl border border-border/50 bg-background/80 p-4">
                <SettingToggleRow
                  title="Show hints by default"
                  description="Keep subtle guidance visible while reading lessons and solving tasks."
                  checked={settings.showHints}
                  onCheckedChange={(checked) => updateSettings((currentSettings) => ({ ...currentSettings, showHints: checked }))}
                />
                <SettingToggleRow
                  title="Auto reveal examples"
                  description="Prefer worked examples to open alongside theory-heavy content."
                  checked={settings.autoRevealExamples}
                  onCheckedChange={(checked) => updateSettings((currentSettings) => ({ ...currentSettings, autoRevealExamples: checked }))}
                />
                <SettingToggleRow
                  title="Celebrate progress"
                  description="Keep encouragement and completion feedback visible across the app."
                  checked={settings.celebrationEffects}
                  onCheckedChange={(checked) => updateSettings((currentSettings) => ({ ...currentSettings, celebrationEffects: checked }))}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Gauge className="h-4 w-4 text-primary" />
                Workbench defaults
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Workspace density</Label>
                <Select
                  value={settings.workspaceDensity}
                  onValueChange={(value) => updateSettings((currentSettings) => ({ ...currentSettings, workspaceDensity: value as UserSettings["workspaceDensity"] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="comfortable">Comfortable</SelectItem>
                    <SelectItem value="compact">Compact</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <Label className="text-sm font-medium">Default simulation speed</Label>
                    <p className="text-xs text-muted-foreground">Store a preferred baseline for future workbench sessions.</p>
                  </div>
                  <Badge variant="secondary">{settings.defaultSimulationSpeed} ms</Badge>
                </div>
                <Slider
                  value={[settings.defaultSimulationSpeed]}
                  onValueChange={(values) => {
                    const nextValue = values[0] ?? 450
                    setSettings((currentSettings) =>
                      currentSettings.defaultSimulationSpeed === nextValue
                        ? currentSettings
                        : { ...currentSettings, defaultSimulationSpeed: nextValue },
                    )
                  }}
                  onValueCommit={(values) => commitSetting("defaultSimulationSpeed", values[0] ?? 450)}
                  min={50}
                  max={1200}
                  step={50}
                />
              </div>

              <div className="space-y-4 rounded-2xl border border-border/50 bg-background/80 p-4">
                <SettingToggleRow
                  title="Sticky diagnostics"
                  description="Prefer diagnostics and helper cues to stay visible during long tool sessions."
                  checked={settings.stickyDiagnostics}
                  onCheckedChange={(checked) => updateSettings((currentSettings) => ({ ...currentSettings, stickyDiagnostics: checked }))}
                />
                <SettingToggleRow
                  title="Reduce motion"
                  description="Tone down animations for a steadier learning and workbench experience."
                  checked={settings.reduceMotion}
                  onCheckedChange={(checked) => updateSettings((currentSettings) => ({ ...currentSettings, reduceMotion: checked }))}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={() => updateSettings(() => defaultUserSettings)}>
                  Reset preferences
                </Button>
                <Button asChild>
                  <Link href="/tools">Open tools with these defaults</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}

interface SettingToggleRowProps {
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

const SettingToggleRow = memo(function SettingToggleRow({ title, description, checked, onCheckedChange }: SettingToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
})
