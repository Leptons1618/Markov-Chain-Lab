import type { ActiveTab } from "@/core/domain/types"

export type ToolMode = "learn" | "workbench" | "validate"

export interface ToolModeDefinition {
  id: ToolMode
  label: string
  description: string
  defaultTab: ActiveTab
  highlights: string[]
}

export const TOOL_MODE_DEFINITIONS: Record<ToolMode, ToolModeDefinition> = {
  learn: {
    id: "learn",
    label: "Learn",
    description: "Guided exploration with starter chains and explanation-first tooling.",
    defaultTab: "analyze",
    highlights: ["starter templates", "analysis-first", "safer defaults"],
  },
  workbench: {
    id: "workbench",
    label: "Workbench",
    description: "Full editing flow for building, importing, and iterating on automata.",
    defaultTab: "build",
    highlights: ["full editing", "design library", "freeform workflow"],
  },
  validate: {
    id: "validate",
    label: "Validate",
    description: "Check behavior quickly with simulation, grammar conversion, and diagnostics.",
    defaultTab: "simulate",
    highlights: ["simulation focus", "diagnostics", "verification loop"],
  },
}

export function getToolModeDefinition(mode: ToolMode): ToolModeDefinition {
  return TOOL_MODE_DEFINITIONS[mode]
}

export function getDefaultTabForMode(mode: ToolMode): ActiveTab {
  return TOOL_MODE_DEFINITIONS[mode].defaultTab
}

export function getRecommendedTabsForMode(mode: ToolMode): ActiveTab[] {
  switch (mode) {
    case "learn":
      return ["analyze", "grammar", "build"]
    case "validate":
      return ["simulate", "analyze", "grammar"]
    default:
      return ["build", "simulate", "analyze", "grammar"]
  }
}

export function shouldSurfaceTemplates(mode: ToolMode, activeTab: ActiveTab): boolean {
  return mode === "learn" || activeTab === "build"
}

export function shouldEmphasizeDiagnostics(mode: ToolMode, activeTab: ActiveTab): boolean {
  return mode === "validate" || activeTab === "simulate" || activeTab === "grammar"
}