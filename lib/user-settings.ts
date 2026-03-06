export type LearningIntensity = "guided" | "balanced" | "deep"
export type WorkspaceDensity = "comfortable" | "compact"

export interface UserSettings {
  learningGoalMinutes: number
  learningIntensity: LearningIntensity
  showHints: boolean
  autoRevealExamples: boolean
  celebrationEffects: boolean
  reduceMotion: boolean
  workspaceDensity: WorkspaceDensity
  stickyDiagnostics: boolean
  defaultSimulationSpeed: number
}

export const defaultUserSettings: UserSettings = {
  learningGoalMinutes: 20,
  learningIntensity: "balanced",
  showHints: true,
  autoRevealExamples: true,
  celebrationEffects: true,
  reduceMotion: false,
  workspaceDensity: "comfortable",
  stickyDiagnostics: true,
  defaultSimulationSpeed: 450,
}

export const userSettingsStorageKey = "markov-user-settings"

export function normalizeUserSettings(settings?: Partial<UserSettings> | null): UserSettings {
  return {
    ...defaultUserSettings,
    ...settings,
  }
}

export function areUserSettingsEqual(left: UserSettings, right: UserSettings): boolean {
  return JSON.stringify(left) === JSON.stringify(right)
}

export function mergeUserSettings(localSettings?: Partial<UserSettings> | null, remoteSettings?: Partial<UserSettings> | null): UserSettings {
  return normalizeUserSettings({
    ...localSettings,
    ...remoteSettings,
  })
}

export function readUserSettings(): UserSettings {
  if (typeof window === "undefined") {
    return defaultUserSettings
  }

  try {
    const rawSettings = window.localStorage.getItem(userSettingsStorageKey)
    if (!rawSettings) {
      return defaultUserSettings
    }

    const parsedSettings = JSON.parse(rawSettings) as Partial<UserSettings>
    return normalizeUserSettings(parsedSettings)
  } catch {
    return defaultUserSettings
  }
}

export function writeUserSettings(settings: UserSettings) {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(userSettingsStorageKey, JSON.stringify(settings))
}

export function clearUserSettingsCache() {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.removeItem(userSettingsStorageKey)
}

export function applyUserSettingsClasses(settings: UserSettings) {
  if (typeof document === "undefined") {
    return
  }

  const root = document.documentElement
  root.dataset.uiDensity = settings.workspaceDensity

  if (settings.reduceMotion) {
    root.classList.add("reduced-motion")
  } else {
    root.classList.remove("reduced-motion")
  }
}
