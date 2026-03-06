import { createClient } from "@/lib/supabase/client"
import {
  areUserSettingsEqual,
  defaultUserSettings,
  mergeUserSettings,
  normalizeUserSettings,
  readUserSettings,
  type UserSettings,
  writeUserSettings,
} from "@/lib/user-settings"

type UserSettingsSource = "default" | "local" | "remote" | "merged"

interface UserSettingsRow {
  settings_data: Partial<UserSettings> | null
}

export interface UserSettingsLoadResult {
  settings: UserSettings
  source: UserSettingsSource
  error: Error | null
}

export async function loadUserSettingsFromSupabase(): Promise<UserSettingsLoadResult> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return {
      settings: readUserSettings(),
      source: "local",
      error: new Error("User not authenticated"),
    }
  }

  try {
    const { data, error } = await supabase
      .from("user_settings")
      .select("settings_data")
      .eq("user_id", user.id)
      .maybeSingle<UserSettingsRow>()

    if (error) {
      return {
        settings: readUserSettings(),
        source: "local",
        error,
      }
    }

    if (!data?.settings_data) {
      return {
        settings: defaultUserSettings,
        source: "default",
        error: null,
      }
    }

    return {
      settings: normalizeUserSettings(data.settings_data),
      source: "remote",
      error: null,
    }
  } catch (error) {
    return {
      settings: readUserSettings(),
      source: "local",
      error: error as Error,
    }
  }
}

export async function syncUserSettingsToSupabase(settings: UserSettings): Promise<{ error: Error | null }> {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: new Error("User not authenticated") }
  }

  try {
    const { error } = await supabase.from("user_settings").upsert(
      {
        user_id: user.id,
        settings_data: settings,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    )

    if (error) {
      return { error }
    }

    writeUserSettings(settings)
    return { error: null }
  } catch (error) {
    return { error: error as Error }
  }
}

export async function hydrateUserSettingsForSession(): Promise<UserSettingsLoadResult> {
  const localSettings = readUserSettings()
  const remoteResult = await loadUserSettingsFromSupabase()

  if (remoteResult.error && remoteResult.source === "local") {
    return {
      settings: localSettings,
      source: "local",
      error: remoteResult.error,
    }
  }

  if (remoteResult.source === "default") {
    const seededSettings = areUserSettingsEqual(localSettings, defaultUserSettings)
      ? defaultUserSettings
      : mergeUserSettings(defaultUserSettings, localSettings)

    writeUserSettings(seededSettings)
    await syncUserSettingsToSupabase(seededSettings)

    return {
      settings: seededSettings,
      source: areUserSettingsEqual(seededSettings, defaultUserSettings) ? "default" : "local",
      error: null,
    }
  }

  const mergedSettings = mergeUserSettings(localSettings, remoteResult.settings)
  if (!areUserSettingsEqual(mergedSettings, remoteResult.settings)) {
    await syncUserSettingsToSupabase(mergedSettings)
  }

  writeUserSettings(mergedSettings)
  return {
    settings: mergedSettings,
    source: remoteResult.source === "remote" && !areUserSettingsEqual(localSettings, mergedSettings) ? "merged" : remoteResult.source,
    error: remoteResult.error,
  }
}