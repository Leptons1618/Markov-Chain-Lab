import { expect, test } from "@playwright/test"

import {
  getDefaultTabForMode,
  getRecommendedTabsForMode,
  shouldEmphasizeDiagnostics,
  shouldSurfaceTemplates,
} from "@/features/tools/lib/behavior"
import {
  createDiagnostic,
  normalizeDiagnosticMessage,
  prioritizeDiagnostics,
} from "@/features/tools/lib/diagnostics"
import {
  getStarterTemplateById,
  getStarterTemplates,
} from "@/features/tools/lib/templates"

test.describe("tools epic c and d helpers", () => {
  test("tool modes resolve default tabs and guided visibility rules", async () => {
    expect(getDefaultTabForMode("learn")).toBe("analyze")
    expect(getDefaultTabForMode("workbench")).toBe("build")
    expect(getDefaultTabForMode("validate")).toBe("simulate")

    expect(getRecommendedTabsForMode("validate")).toEqual(["simulate", "analyze", "grammar"])
    expect(shouldSurfaceTemplates("learn", "analyze")).toBeTruthy()
    expect(shouldSurfaceTemplates("workbench", "analyze")).toBeFalsy()
    expect(shouldEmphasizeDiagnostics("validate", "build")).toBeTruthy()
    expect(shouldEmphasizeDiagnostics("workbench", "grammar")).toBeTruthy()
  })

  test("diagnostics normalize and prioritize by severity", async () => {
    const info = createDiagnostic({
      severity: "info",
      source: "test",
      title: "Info",
      message: "Informational",
    })

    const warning = {
      ...createDiagnostic({
        severity: "warning",
        source: "test",
        title: "Warning",
        message: "Something needs attention",
      }),
      timestamp: "2026-01-01T00:00:00.000Z",
    }

    const error = {
      ...createDiagnostic({
        severity: "error",
        source: "test",
        title: "Error",
        message: "Something failed",
      }),
      timestamp: "2026-01-02T00:00:00.000Z",
    }

    const prioritized = prioritizeDiagnostics([info, warning, error])

    expect(prioritized.map((item) => item.severity)).toEqual(["error", "warning", "info"])
    expect(normalizeDiagnosticMessage(new Error("boom"), "fallback")).toBe("boom")
    expect(normalizeDiagnosticMessage(undefined, "fallback")).toBe("fallback")
  })

  test("starter templates remain discoverable by mode and id", async () => {
    const learnTemplates = getStarterTemplates("learn")
    const validateTemplates = getStarterTemplates("validate")
    const allTemplates = getStarterTemplates()
    const dfaTemplate = getStarterTemplateById("binary-even")

    expect(learnTemplates.length).toBeGreaterThan(0)
    expect(validateTemplates.some((template) => template.id === "binary-even")).toBeTruthy()
    expect(allTemplates.length).toBeGreaterThanOrEqual(3)
    expect(dfaTemplate?.automatonType).toBe("dfa")
    expect(dfaTemplate?.chain.states.some((state) => state.isFinal)).toBeTruthy()
  })
})