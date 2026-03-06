export type AppearanceTheme = "light" | "dark" | "dracula" | "dawn" | "ocean" | "system"

export interface AppearanceThemeOption {
  id: AppearanceTheme
  label: string
  description: string
  mode: "light" | "dark" | "system"
  preview: {
    from: string
    to: string
    accent: string
  }
}

export const appearanceThemes: AppearanceThemeOption[] = [
  {
    id: "light",
    label: "Light",
    description: "Soft daylight neutrals with a fresh green accent.",
    mode: "light",
    preview: {
      from: "#f8fdf8",
      to: "#e6f5ef",
      accent: "#0f9f77",
    },
  },
  {
    id: "dark",
    label: "Dark",
    description: "Muted graphite surfaces tuned for long work sessions.",
    mode: "dark",
    preview: {
      from: "#101b18",
      to: "#17352e",
      accent: "#3ac8a5",
    },
  },
  {
    id: "dracula",
    label: "Dracula",
    description: "High-contrast violet coding palette with deep midnight surfaces.",
    mode: "dark",
    preview: {
      from: "#1e1f29",
      to: "#44475a",
      accent: "#bd93f9",
    },
  },
  {
    id: "dawn",
    label: "Dawn",
    description: "Warm parchment backgrounds with amber and coral highlights.",
    mode: "light",
    preview: {
      from: "#fff8ef",
      to: "#ffe6cf",
      accent: "#e07a2f",
    },
  },
  {
    id: "ocean",
    label: "Ocean",
    description: "Deep blue night mode with bright aqua canvas accents.",
    mode: "dark",
    preview: {
      from: "#071420",
      to: "#11314b",
      accent: "#52c7ff",
    },
  },
  {
    id: "system",
    label: "System",
    description: "Follow your device appearance automatically.",
    mode: "system",
    preview: {
      from: "#f7fafc",
      to: "#0f172a",
      accent: "#7c3aed",
    },
  },
]

const customThemeClasses = ["dracula-theme", "dawn-theme", "ocean-theme"]

export function applyThemeDocumentClasses(theme: AppearanceTheme, resolvedSystemTheme?: "light" | "dark") {
  if (typeof document === "undefined") {
    return
  }

  const root = document.documentElement
  root.classList.remove("light", "dark", ...customThemeClasses)

  const effectiveTheme = theme === "system" ? resolvedSystemTheme ?? "dark" : theme

  switch (effectiveTheme) {
    case "light":
      root.classList.add("light")
      break
    case "dark":
      root.classList.add("dark")
      break
    case "dracula":
      root.classList.add("dark", "dracula-theme")
      break
    case "dawn":
      root.classList.add("light", "dawn-theme")
      break
    case "ocean":
      root.classList.add("dark", "ocean-theme")
      break
    default:
      root.classList.add("dark")
      break
  }
}
