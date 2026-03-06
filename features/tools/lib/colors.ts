import { getAccentColor, getChartColors, getDestructiveColor, getPrimaryColor } from "@/lib/utils"

export interface ThemeColors {
  defaultColors: string[]
  initialColor: string
  finalColor: string
  primaryColor: string
}

export const getDefaultColors = (): string[] => {
  try {
    const chartColors = getChartColors()
    const accent = getAccentColor()
    const destructive = getDestructiveColor()

    return [
      chartColors[0] || "#3b82f6",
      accent || "#10b981",
      chartColors[2] || "#f59e0b",
      chartColors[3] || "#ef4444",
      chartColors[4] || "#ec4899",
      chartColors[0] || "#3b82f6",
      chartColors[1] || "#8b5cf6",
      chartColors[2] || "#f59e0b",
      "#06b6d4",
      "#84cc16",
      "#f97316",
      destructive || "#ef4444",
      "#14b8a6",
      chartColors[1] || "#8b5cf6",
    ]
  } catch {
    return ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#3b82f6", "#8b5cf6", "#f59e0b", "#06b6d4", "#84cc16", "#f97316", "#ef4444", "#14b8a6", "#8b5cf6"]
  }
}

export const getInitialStateColor = (): string => getAccentColor() || "#10b981"

export const getFinalStateColor = (): string => getDestructiveColor() || "#ef4444"

export const getThemeColors = (): ThemeColors => ({
  defaultColors: getDefaultColors(),
  initialColor: getInitialStateColor(),
  finalColor: getFinalStateColor(),
  primaryColor: getPrimaryColor(),
})

export const generateStateColor = (
  index: number,
  isInitial: boolean,
  isFinal: boolean,
  themeColors?: ThemeColors,
): string => {
  const initialColor = themeColors?.initialColor || getInitialStateColor()
  const finalColor = themeColors?.finalColor || getFinalStateColor()

  if (isInitial) return initialColor
  if (isFinal) return finalColor

  const defaultColors = themeColors?.defaultColors || getDefaultColors()
  const regularColors = defaultColors.filter((color) => color !== initialColor && color !== finalColor)
  return regularColors[index % regularColors.length]
}
