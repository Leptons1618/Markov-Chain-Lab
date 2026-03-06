"use client"

import type React from "react"

import { useState, useRef, useCallback, useEffect, Suspense, memo, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import * as Popover from "@radix-ui/react-popover"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Plus,
  Play,
  ArrowRight,
  Info,
  Pause,
  Check,
  Copy,
  Scissors,
  Eraser,
  ZoomIn,
  ZoomOut,
  Grid,
  Layers,
  GitBranch,
  Network,
  Sparkles,
  Type,
} from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/components/auth/auth-provider"
import { loadDesignsFromSupabase, saveDesignToSupabase, deleteDesignFromSupabase, mergeDesigns, type SavedDesign as SavedDesignType } from "@/lib/designs-sync"
import { generateTextString } from "@/lib/text-generation"
import { useToast } from "@/lib/hooks/use-toast"
import { grammarToChain } from "@/lib/grammar-parser"
import { getAccentColor, getDestructiveColor, getPrimaryColor } from "@/lib/utils"
import { useTheme } from "next-themes"

import type {
  MarkovChain,
  SavedDesign,
  SimulationMetrics,
  State,
  Transition,
} from "@/core/domain/types"
import { markov } from "@/core/domain"
import { AnalyzeTab } from "@/features/tools/components/analyze-tab"
import { BuildTab } from "@/features/tools/components/build-tab"
import { GrammarTab } from "@/features/tools/components/grammar-tab"
import { SimulateTab } from "@/features/tools/components/simulate-tab"
import { StarterTemplates } from "@/features/tools/components/starter-templates"
import { ToolsCanvasSurface } from "@/features/tools/components/tools-canvas-surface"
import { ToolsDiagnosticsPanel } from "@/features/tools/components/tools-diagnostics-panel"
import { ToolsDialogs } from "@/features/tools/components/tools-dialogs"
import { ToolsModeSwitcher } from "@/features/tools/components/tools-mode-switcher"
import { ToolsStateLayer } from "@/features/tools/components/tools-state-layer"
import { ToolsTransitionLayer } from "@/features/tools/components/tools-transition-layer"
import { ToolsWorkspaceShell } from "@/features/tools/components/tools-workspace-shell"
import { useToolsCanvasInteractions } from "@/features/tools/hooks/use-tools-canvas-interactions"
import { useToolsAnalysis } from "@/features/tools/hooks/use-tools-analysis"
import { getDefaultTabForMode, getToolModeDefinition, shouldEmphasizeDiagnostics, shouldSurfaceTemplates, type ToolMode } from "@/features/tools/lib/behavior"
import { getCanvasDimensions, getDeviceType, scaleDesignToCanvas } from "@/features/tools/lib/canvas"
import { generateStateColor, getThemeColors } from "@/features/tools/lib/colors"
import { createDiagnostic, normalizeDiagnosticMessage, prioritizeDiagnostics, type DiagnosticInput, type ToolDiagnostic } from "@/features/tools/lib/diagnostics"
import { clamp01, distributeEvenly, roundProbability } from "@/features/tools/lib/probability"
import { getStarterTemplateById, getStarterTemplates } from "@/features/tools/lib/templates"
import { clampCanvasPoint } from "@/features/tools/lib/workspace-view"

import { Loader2 } from "lucide-react"
import { LoadingSprite } from "@/components/ui/loading-sprite"

function ToolsContent() {
  const { theme, resolvedTheme } = useTheme()
  const searchParams = useSearchParams()
  const { user, isGuest } = useAuth()
  const { toast } = useToast()
  
  // Memoize theme-aware colors to recalculate when theme changes
  const themeColors = useMemo(() => getThemeColors(), [theme, resolvedTheme])
  
  const [chain, setChain] = useState<MarkovChain>({ states: [], transitions: [] })
  const [originalExampleDesign, setOriginalExampleDesign] = useState<MarkovChain | null>(null)
  const [selectedState, setSelectedState] = useState<string | null>(null)
  const [selectedTransition, setSelectedTransition] = useState<string | null>(null)
  const [simulationMode, setSimulationMode] = useState<"simulation" | "text">("simulation")
  const [isSimulating, setIsSimulating] = useState(false)
  const [isAutoRunning, setIsAutoRunning] = useState(false)
  const [simulationStep, setSimulationStep] = useState(0)
  const [currentState, setCurrentState] = useState<string | null>(null)
  const [simulationSpeed, setSimulationSpeed] = useState(500)
  const [simulationTransitionId, setSimulationTransitionId] = useState<string | null>(null)
  const [isGeneratingText, setIsGeneratingText] = useState(false)
  const [isPausedTextGeneration, setIsPausedTextGeneration] = useState(false)
  const [textGenerationPath, setTextGenerationPath] = useState<Array<{ stateId: string; char: string | null }>>([])
  const [textGenerationSpeed, setTextGenerationSpeed] = useState(500)
  const textGenerationCancelRef = useRef(false)
  const textGenerationPauseRef = useRef(false)
  const [simulationMetrics, setSimulationMetrics] = useState<SimulationMetrics>({
    stateVisits: {},
    transitionUsage: {},
    pathHistory: [],
  })
  const labelInputRefs = useRef<Record<string, HTMLInputElement | null>>({})
  const labelInputRefCallbacks = useRef<Map<string, (el: HTMLInputElement | null) => void>>(new Map())
  const MIN_SCALE = 0.1
  const MAX_SCALE = 3
  const canvasContentRef = useRef<HTMLDivElement>(null)
  const [sidebarWidth, setSidebarWidth] = useState(550)
  const [isResizing, setIsResizing] = useState(false)
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false)
  const canvasRef = useRef<HTMLDivElement>(null)
  const autoRunIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const [draggingStateId, setDraggingStateId] = useState<string | null>(null)
  const dragRafRef = useRef<number | null>(null)
  const pendingDragPosRef = useRef<{ id: string; x: number; y: number } | null>(null)
  const currentDragPosRef = useRef<{ id: string; x: number; y: number } | null>(null)
  const didDragRef = useRef(false)
  const dragStartPosRef = useRef<{ x: number; y: number } | null>(null)
  const [dragRenderTick, setDragRenderTick] = useState(0)
  const DRAG_THRESHOLD = 5 // pixels
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [saveName, setSaveName] = useState("")
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([])
  const [unsavedChangesDialogOpen, setUnsavedChangesDialogOpen] = useState(false)
  const [deleteDesignDialogOpen, setDeleteDesignDialogOpen] = useState(false)
  const [designToDelete, setDesignToDelete] = useState<SavedDesign | null>(null)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [loadingDesigns, setLoadingDesigns] = useState(false)
  const [savingDesign, setSavingDesign] = useState(false)
  const [deletingDesign, setDeletingDesign] = useState<string | null>(null)
  const [pathHistoryLimit, setPathHistoryLimit] = useState<number | "all">(10)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [openPopovers, setOpenPopovers] = useState<Record<string, boolean>>({})
  // Controlled tabs to prevent resets on re-render
  const [activeTab, setActiveTab] = useState<"build" | "simulate" | "analyze" | "grammar">("build")
  const [toolMode, setToolMode] = useState<ToolMode>("workbench")
  // Automaton type selector - Auto-detect based on labels
  const [automatonType, setAutomatonType] = useState<"markov" | "dfa" | "nfa">("markov")
  const [diagnostics, setDiagnostics] = useState<ToolDiagnostic[]>([])
  const automatonTypeManuallySet = useRef(false)
  
  // Auto-detect automaton type when labels are added/removed (only if not manually set)
  useEffect(() => {
    if (automatonTypeManuallySet.current) return // Don't auto-detect if user manually selected
    
    const hasLabels = chain.transitions.some((t) => t.label && t.label.length === 1)
    if (!hasLabels) {
      setAutomatonType("markov")
    } else {
      // Auto-detect DFA vs NFA when labels are added
      const isDFA = chain.states.every((state) => {
        const outgoing = chain.transitions.filter((t) => t.from === state.id && t.label)
        const labels = outgoing.map((t) => t.label).filter(Boolean)
        return new Set(labels).size === labels.length // No duplicate labels
      })
      setAutomatonType(isDFA ? "dfa" : "nfa")
    }
  }, [chain.transitions, chain.states])
  const reportDiagnostic = useCallback((input: DiagnosticInput) => {
    setDiagnostics((current) => prioritizeDiagnostics([createDiagnostic(input), ...current]).slice(0, 8))
  }, [])

  const dismissDiagnostic = useCallback((diagnosticId: string) => {
    setDiagnostics((current) => current.filter((diagnostic) => diagnostic.id !== diagnosticId))
  }, [])

  const clearDiagnostics = useCallback(() => {
    setDiagnostics([])
  }, [])

  // Phase 1: String Acceptance Testing state
  const [testString, setTestString] = useState("")
  const [stringTestResult, setStringTestResult] = useState<{
    accepted: boolean | null
    path: Array<{ stateId: string; char: string | null; step: number }>
    error: string | null
  } | null>(null)
  const [isTestingString, setIsTestingString] = useState(false)
  const [highlightedStateId, setHighlightedStateId] = useState<string | null>(null)
  const [highlightedTransitionId, setHighlightedTransitionId] = useState<string | null>(null)
  const [currentPath, setCurrentPath] = useState<Array<{ stateId: string; char: string | null; step: number }>>([])
  const [currentChar, setCurrentChar] = useState<string | null>(null)
  const [stringTestSpeed, setStringTestSpeed] = useState(500) // Speed for string acceptance testing (ms)
  const testStringInputRef = useRef<HTMLInputElement>(null)
  const shouldMaintainFocusRef = useRef(false)
  const isTypingRef = useRef(false)
  
  // Ref to store current chain for stable callback - update whenever chain changes
  const chainRef = useRef(chain)
  useEffect(() => {
    chainRef.current = chain
  }, [chain])

  // Phase 1: String Acceptance Testing function - stable callback (defined early for use in handlers)
  const testStringAcceptance = useCallback(async (inputString: string) => {
    const currentChain = chainRef.current
    if (currentChain.states.length === 0) {
        setStringTestResult({
          accepted: false,
          path: [],
          error: "No states in chain",
        })
      return
    }

    // Check if this is a DFA/NFA (has labeled transitions) or Markov chain
    const hasLabels = currentChain.transitions.some((t) => t.label && t.label.length === 1)
    const initialStates = currentChain.states.filter((s) => s.isInitial === true)
    
    if (initialStates.length === 0) {
      setStringTestResult({
        accepted: false,
        path: [],
        error: "No initial state found",
      })
      return
    }

    setIsTestingString(true)
    setHighlightedStateId(null)
    setHighlightedTransitionId(null)
    setStringTestResult(null)
    setCurrentPath([])
    setCurrentChar(null)

    let path: Array<{ stateId: string; char: string | null; step: number }> = []
    let currentStateId = initialStates[0].id

    // Add initial state
    path.push({ stateId: currentStateId, char: null, step: 0 })
    setCurrentPath([...path])
    setHighlightedStateId(currentStateId)
    await new Promise((resolve) => setTimeout(resolve, Math.max(50, stringTestSpeed)))

    if (hasLabels) {
      // DFA/NFA mode: search for an accepting path (supports NFA branching)
      type PathStep = { stateId: string; char: string | null; step: number }
      const queue: Array<{ stateId: string; index: number; path: PathStep[] }> = initialStates.map((s) => ({
        stateId: s.id,
        index: 0,
        path: [{ stateId: s.id, char: null, step: 0 }],
      }))
      const visited = new Set<string>()
      let acceptedPath: PathStep[] | null = null
      let deepestPath: PathStep[] = path

      while (queue.length > 0 && !acceptedPath) {
        const current = queue.shift()!
        const visitKey = `${current.stateId}-${current.index}`
        if (visited.has(visitKey)) continue
        visited.add(visitKey)

        if (current.index >= (deepestPath[deepestPath.length - 1]?.step ?? 0)) {
          deepestPath = current.path
        }

        // If we've consumed all input, check acceptance
        if (current.index === inputString.length) {
          const state = currentChain.states.find((s) => s.id === current.stateId)
          if (state?.isFinal) {
            acceptedPath = current.path
            break
          }
          continue
        }

        const char = inputString[current.index]
        const outgoingTransitions = currentChain.transitions.filter(
          (t) => t.from === current.stateId && t.label === char
        )

        for (const transition of outgoingTransitions) {
          queue.push({
            stateId: transition.to,
            index: current.index + 1,
            path: [...current.path, { stateId: transition.to, char, step: current.index + 1 }],
          })
        }
      }

      if (!acceptedPath) {
        setCurrentPath(deepestPath)
        setHighlightedStateId(deepestPath[deepestPath.length - 1]?.stateId || null)
        setStringTestResult({
          accepted: false,
          path: deepestPath,
          error: "No accepting path found for this string",
        })
        setIsTestingString(false)
        setTimeout(() => {
          setHighlightedStateId(null)
          setHighlightedTransitionId(null)
          setCurrentChar(null)
          setCurrentPath([])
        }, 2000)
        return
      }

      // Animate the discovered accepting path
      currentStateId = acceptedPath[acceptedPath.length - 1].stateId
      const transitionDelay = Math.max(30, stringTestSpeed / 3)
      setCurrentPath([acceptedPath[0]])
      setHighlightedStateId(acceptedPath[0].stateId)
      await new Promise((resolve) => setTimeout(resolve, Math.max(50, stringTestSpeed)))

      for (let i = 1; i < acceptedPath.length; i++) {
        const step = acceptedPath[i]
        const prev = acceptedPath[i - 1]
        const transition = currentChain.transitions.find(
          (t) => t.from === prev.stateId && t.to === step.stateId && t.label === step.char
        )
        setHighlightedTransitionId(transition?.id || null)
        setCurrentChar(step.char)
        await new Promise((resolve) => setTimeout(resolve, transitionDelay))

        setCurrentPath(acceptedPath.slice(0, i + 1))
        setHighlightedStateId(step.stateId)
        setHighlightedTransitionId(null)
        setCurrentChar(null)
        await new Promise((resolve) => setTimeout(resolve, Math.max(50, stringTestSpeed - transitionDelay)))
      }
      path = [...acceptedPath]
    } else {
      // Markov mode: use probabilities (sample deterministically for testing)
      // For testing purposes, we'll use the transition with highest probability
      for (let i = 0; i < inputString.length; i++) {
        const char = inputString[i]
        const outgoingTransitions = currentChain.transitions.filter((t) => t.from === currentStateId)

        if (outgoingTransitions.length === 0) {
          setStringTestResult({
            accepted: false,
            path,
            error: `No outgoing transitions from ${currentChain.states.find((s) => s.id === currentStateId)?.name}`,
          })
          setIsTestingString(false)
          return
        }

        // Use highest probability transition
        const transition = outgoingTransitions.reduce((max, t) => (t.probability > max.probability ? t : max))
        setHighlightedTransitionId(transition.id)
        setCurrentChar(char)
        // Update path immediately when transition is highlighted
        const transitionDelay = Math.max(30, stringTestSpeed / 3)
        await new Promise((resolve) => setTimeout(resolve, transitionDelay))

        currentStateId = transition.to
        path.push({ stateId: currentStateId, char, step: i + 1 })
        setCurrentPath([...path])
        setHighlightedStateId(currentStateId)
        setHighlightedTransitionId(null)
        setCurrentChar(null)
        await new Promise((resolve) => setTimeout(resolve, Math.max(50, stringTestSpeed - transitionDelay)))
      }
    }

    // Check if final state is accepting
    const currentState = currentChain.states.find((s) => s.id === currentStateId)
    const isAccepted = currentState?.isFinal === true

    setStringTestResult({
      accepted: isAccepted,
      path,
      error: null,
    })
    setIsTestingString(false)
    
    // Clear highlights after a delay to show completion
    setTimeout(() => {
      setHighlightedStateId(null)
      setHighlightedTransitionId(null)
      setCurrentChar(null)
    }, 1500)
  }, [stringTestSpeed])
  
  // Track focus state
  const handleTestStringFocus = useCallback(() => {
    shouldMaintainFocusRef.current = true
    isTypingRef.current = true
  }, [])
  
  // Stable callback to maintain focus - prevent blur during typing
  const handleTestStringChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target
    const value = inputEl.value
    const cursorPos = inputEl.selectionStart ?? value.length
    
    // Mark that we're typing
    isTypingRef.current = true
    shouldMaintainFocusRef.current = true
    
    // Store cursor position before state update
    const savedCursorPos = cursorPos
    
    setTestString(value)
    
    // Use useLayoutEffect-like synchronous restoration
    // Restore focus synchronously before browser paints
    if (inputEl && document.contains(inputEl) && shouldMaintainFocusRef.current) {
      // Force focus immediately
      inputEl.focus()
      const newCursorPos = Math.min(savedCursorPos, inputEl.value.length)
      inputEl.setSelectionRange(newCursorPos, newCursorPos)
    }
    
    // Also restore after render cycle completes
    setTimeout(() => {
      if (inputEl && document.contains(inputEl) && shouldMaintainFocusRef.current) {
        if (document.activeElement !== inputEl) {
          inputEl.focus()
          const newCursorPos = Math.min(savedCursorPos, inputEl.value.length)
          inputEl.setSelectionRange(newCursorPos, newCursorPos)
        }
      }
    }, 0)
  }, [])
  
  // Use layout effect to maintain focus after renders - only when testString changes
  useEffect(() => {
    if (shouldMaintainFocusRef.current && testStringInputRef.current && isTypingRef.current) {
      const inputEl = testStringInputRef.current
      // Use requestAnimationFrame to ensure DOM is updated
      requestAnimationFrame(() => {
        if (inputEl && document.contains(inputEl) && shouldMaintainFocusRef.current) {
          if (document.activeElement !== inputEl) {
            inputEl.focus()
            // Restore cursor position to end
            const cursorPos = inputEl.value.length
            inputEl.setSelectionRange(cursorPos, cursorPos)
          }
        }
      })
    }
  }, [testString])
  
  // Prevent blur to maintain focus - only prevent if focus is moving to non-interactive elements
  const handleTestStringBlur = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
    const relatedTarget = e.relatedTarget as HTMLElement | null
    
    // If we're actively typing, prevent blur
    if (isTypingRef.current && shouldMaintainFocusRef.current) {
      // Allow blur only for interactive elements
      if (relatedTarget) {
        const isInteractive = relatedTarget.closest('button') || 
                             relatedTarget.closest('[role="button"]') ||
                             relatedTarget.closest('a') ||
                             (relatedTarget.tagName === 'INPUT' && relatedTarget !== e.target) ||
                             relatedTarget.closest('select') ||
                             relatedTarget.closest('textarea')
        if (!isInteractive) {
          // Prevent blur - restore focus immediately
          e.preventDefault()
          setTimeout(() => {
            if (testStringInputRef.current && shouldMaintainFocusRef.current) {
              testStringInputRef.current.focus()
            }
          }, 0)
          return
        }
      } else {
        // No related target - likely clicking on canvas, prevent blur
        e.preventDefault()
        setTimeout(() => {
          if (testStringInputRef.current && shouldMaintainFocusRef.current) {
            testStringInputRef.current.focus()
          }
        }, 0)
        return
      }
    }
    
    // If not typing, allow normal blur behavior
    shouldMaintainFocusRef.current = false
    isTypingRef.current = false
  }, [])
  
  // Stable callback for key down - read from event target to avoid stale closure
  const handleTestStringKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isTestingString) {
      const value = (e.target as HTMLInputElement).value.trim()
      if (value) {
        testStringAcceptance(value)
      }
    }
  }, [isTestingString, testStringAcceptance])
  
  // Stable ref callback - never changes
  const testStringInputRefCallback = useCallback((el: HTMLInputElement | null) => {
    testStringInputRef.current = el
  }, [])

  const { convergenceAnalysis, languageAnalysis, grammar } = useToolsAnalysis(chain, automatonType)

  // Phase 2: Text Generation state
  const [generatedText, setGeneratedText] = useState("")
  const [textGenerationLength, setTextGenerationLength] = useState(10)
  const [textGenerationMode, setTextGenerationMode] = useState<"probabilistic" | "deterministic">("probabilistic")

  // Track changes to mark unsaved changes - use primitive values to prevent infinite loops
  useEffect(() => {
    if ((chain.states.length > 0 || chain.transitions.length > 0) && !hasUnsavedChanges) {
      setHasUnsavedChanges(true)
    }
  }, [chain.states.length, chain.transitions.length, hasUnsavedChanges])

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [hasUnsavedChanges])

  useEffect(() => {
    const handleWindowError = (event: ErrorEvent) => {
      reportDiagnostic({
        severity: "error",
        source: "runtime",
        title: "Unhandled runtime error",
        message: event.message || "An unexpected runtime error occurred.",
        details: event.filename ? `${event.filename}:${event.lineno}` : undefined,
      })
    }

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      reportDiagnostic({
        severity: "error",
        source: "runtime",
        title: "Unhandled async failure",
        message: normalizeDiagnosticMessage(event.reason, "A background operation failed."),
      })
    }

    window.addEventListener("error", handleWindowError)
    window.addEventListener("unhandledrejection", handleUnhandledRejection)

    return () => {
      window.removeEventListener("error", handleWindowError)
      window.removeEventListener("unhandledrejection", handleUnhandledRejection)
    }
  }, [reportDiagnostic])

  // Ref for zoomToFit function to avoid dependency issues
  const zoomToFitRef = useRef<(() => void) | null>(null)
  
  // Extract stable primitive value from searchParams to avoid infinite loop
  const exampleId = searchParams.get("example")
  const starterTemplates = useMemo(() => getStarterTemplates(toolMode), [toolMode])
  
  // Load from example URL parameter on mount and fetch saved designs from API
  useEffect(() => {
    // Check if loading from example
    if (exampleId) {
      // Load example from API
      fetch(`/api/examples`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            const example = data.data.find((ex: any) => ex.id === exampleId)
            if (example?.design) {
              // Store original design for responsive rescaling
              setOriginalExampleDesign(example.design)
              // Scale example coordinates to fit current canvas
              const scaledDesign = scaleDesignToCanvas(example.design, CANVAS_WIDTH, CANVAS_HEIGHT)
              setChain(scaledDesign)
              setHasUnsavedChanges(false)
              // Auto zoom-to-fit after a short delay to ensure rendering is complete
              setTimeout(() => {
                if (example.design.states.length > 0 && zoomToFitRef.current) {
                  zoomToFitRef.current()
                }
              }, 100)
              return
            }
          }

          reportDiagnostic({
            severity: "warning",
            source: "examples",
            title: "Example was unavailable",
            message: `The requested example${exampleId ? ` \"${exampleId}\"` : ""} could not be loaded.`,
          })
        })
        .catch((err) => {
          console.error("Failed to load example:", err)
          reportDiagnostic({
            severity: "error",
            source: "examples",
            title: "Failed to load example",
            message: normalizeDiagnosticMessage(err, "The example request failed."),
          })
        })
    }

    // Load saved designs from localStorage and database
    const loadDesigns = async () => {
      setLoadingDesigns(true)
      try {
        // Load from localStorage first (for guest users or fallback)
        const savedDesignsData = localStorage.getItem('markov-saved-designs')
        const localDesigns = savedDesignsData ? JSON.parse(savedDesignsData) : []

        // If user is authenticated, load from database and merge
        if (user && !isGuest) {
          const { designs: remoteDesigns, error } = await loadDesignsFromSupabase()
          if (error) {
            console.error("Failed to load designs from database:", error)
            reportDiagnostic({
              severity: "warning",
              source: "library",
              title: "Cloud library unavailable",
              message: normalizeDiagnosticMessage(error, "Falling back to local saved designs."),
            })
            // Fallback to localStorage
            setSavedDesigns(localDesigns)
          } else {
            // Merge local and remote designs
            const merged = mergeDesigns(localDesigns, remoteDesigns)
            setSavedDesigns(merged)
            // Update localStorage with merged designs
            localStorage.setItem('markov-saved-designs', JSON.stringify(merged))
          }
        } else {
          // Guest user - only use localStorage
          setSavedDesigns(localDesigns)
        }
      } catch (err) {
        console.error("Failed to load designs:", err)
        reportDiagnostic({
          severity: "error",
          source: "library",
          title: "Failed to load saved designs",
          message: normalizeDiagnosticMessage(err, "Saved designs could not be loaded."),
        })
      } finally {
        setLoadingDesigns(false)
      }
    }

    loadDesigns()
  }, [exampleId, user, isGuest, reportDiagnostic])

  // Handle window resize to rescale loaded examples responsively
  useEffect(() => {
    if (!originalExampleDesign) return // Only apply to loaded examples, not user-created designs

    let resizeTimer: NodeJS.Timeout
    const handleResize = () => {
      // Debounce resize events
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        // Recalculate device type and canvas size
        const currentDeviceType = getDeviceType()
        const { width: newCanvasWidth, height: newCanvasHeight } = getCanvasDimensions(currentDeviceType)
        
        // Rescale the original example to new canvas size
        const rescaledDesign = scaleDesignToCanvas(originalExampleDesign, newCanvasWidth, newCanvasHeight)
        setChain(rescaledDesign)
      }, 300)
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('orientationchange', handleResize)

    return () => {
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('orientationchange', handleResize)
    }
  }, [originalExampleDesign])

  // Helpers: probability normalization
  const equalizeOutgoing = useCallback((transitions: Transition[], fromId: string) => {
    const outgoing = transitions.filter((t) => t.from === fromId)
    const n = outgoing.length
    if (n === 0) return transitions
    const shares = distributeEvenly(1, n)
    const shareMap: Record<string, number> = {}
    outgoing.forEach((transition, idx) => {
      shareMap[transition.id] = shares[idx] ?? 0
    })

    return transitions.map((t) => (t.from === fromId ? { ...t, probability: roundProbability(shareMap[t.id] ?? 0) } : t))
  }, [])

  const normalizeWithAnchor = useCallback(
    (transitions: Transition[], fromId: string, anchorId: string, anchorValue: number) => {
      const clamped = clamp01(anchorValue)
      const outgoing = transitions.filter((t) => t.from === fromId)
      const others = outgoing.filter((t) => t.id !== anchorId)
      if (others.length === 0) {
        // Only one transition from this state
        return transitions.map((t) => (t.id === anchorId ? { ...t, probability: roundProbability(1) } : t))
      }
      const remaining = clamp01(1 - clamped)
      const evenShares = distributeEvenly(remaining, others.length)
      const shareMap: Record<string, number> = {}
      others.forEach((transition, idx) => {
        shareMap[transition.id] = evenShares[idx] ?? 0
      })
      return transitions.map((t) => {
        if (t.id === anchorId) return { ...t, probability: roundProbability(clamped) }
        if (t.from !== fromId) return t
        return { ...t, probability: roundProbability(shareMap[t.id] ?? 0) }
      })
    },
    [],
  )

  // Device-specific canvas bounds
  const deviceType = typeof window !== 'undefined' ? getDeviceType() : 'desktop'
  const { width: CANVAS_WIDTH, height: CANVAS_HEIGHT } = getCanvasDimensions(deviceType)
  const MAX_PAN_X = CANVAS_WIDTH * 1.5
  const MAX_PAN_Y = CANVAS_HEIGHT * 1.5

  const {
    clientToWorld,
    getStatePosition,
    isPanning,
    isViewFitted,
    onCanvasPointerDown,
    onCanvasPointerMove,
    onCanvasPointerUp,
    onCanvasWheel,
    panOffset,
    popoverScale,
    popoverSideOffset,
    resetView,
    scale,
    toggleFitResetView,
    visibleIds,
    visibleRect,
    zoomToFit,
  } = useToolsCanvasInteractions({
    chain,
    canvasRef,
    canvasWidth: CANVAS_WIDTH,
    canvasHeight: CANVAS_HEIGHT,
    minScale: MIN_SCALE,
    maxScale: MAX_SCALE,
    maxPanX: MAX_PAN_X,
    maxPanY: MAX_PAN_Y,
    dragThreshold: DRAG_THRESHOLD,
    draggingStateId,
    setDraggingStateId,
    setChain,
    dragRafRef,
    pendingDragPosRef,
    currentDragPosRef,
    didDragRef,
    dragStartPosRef,
    setDragRenderTick,
  })

  const handleToolModeChange = useCallback((nextMode: ToolMode) => {
    setToolMode(nextMode)
    setActiveTab(getDefaultTabForMode(nextMode))
  }, [])

  const resetSimulation = useCallback(() => {
    setIsSimulating(false)
    setIsAutoRunning(false)
    setSimulationStep(0)
    setCurrentState(null)
    setSimulationTransitionId(null)
    setSimulationMetrics({
      stateVisits: {},
      transitionUsage: {},
      pathHistory: [],
    })
    setCurrentPath([])
    if (autoRunIntervalRef.current) {
      clearInterval(autoRunIntervalRef.current)
      autoRunIntervalRef.current = null
    }
  }, [])

  const applyStarterTemplate = useCallback((templateId: string) => {
    const template = getStarterTemplateById(templateId)

    if (!template) {
      reportDiagnostic({
        severity: "warning",
        source: "templates",
        title: "Starter template missing",
        message: "The selected template could not be found.",
      })
      return
    }

    const scaledChain = scaleDesignToCanvas(template.chain, CANVAS_WIDTH, CANVAS_HEIGHT)

    setOriginalExampleDesign(template.chain)
    setChain(scaledChain)
    setAutomatonType(template.automatonType)
    automatonTypeManuallySet.current = true
    setSelectedState(null)
    setSelectedTransition(null)
    setHasUnsavedChanges(true)
    setActiveTab(getDefaultTabForMode(template.recommendedMode))
    resetSimulation()

    toast("success", `${template.name} loaded.`, {
      title: "Starter template ready",
      duration: 2500,
    })

    setTimeout(() => {
      if (zoomToFitRef.current) {
        zoomToFitRef.current()
      }
    }, 100)
  }, [CANVAS_HEIGHT, CANVAS_WIDTH, reportDiagnostic, resetSimulation, toast])

  // Store zoomToFit in ref for use in effects
  useEffect(() => {
    zoomToFitRef.current = zoomToFit
  }, [zoomToFit])

  const addState = useCallback(
    (x: number, y: number) => {
      const clampedPoint = clampCanvasPoint({ x, y }, { width: CANVAS_WIDTH, height: CANVAS_HEIGHT })
      
      // Count regular states (non-initial, non-final) for color assignment
      const regularStateCount = chain.states.filter(s => !s.isInitial && !s.isFinal).length
      
      const newState: State = {
        id: `state-${Date.now()}`,
        name: `S${chain.states.length + 1}`,
        x: clampedPoint.x,
        y: clampedPoint.y,
        color: generateStateColor(regularStateCount, false, false, themeColors),
      }
      setChain((prev) => ({ ...prev, states: [...prev.states, newState] }))
    },
    [chain.states, themeColors],
  )

  const addTransition = useCallback(
    (fromId: string, toId: string) => {
      const existingTransition = chain.transitions.find((t) => t.from === fromId && t.to === toId)
      if (existingTransition) return

      const newTransition: Transition = {
        id: `transition-${Date.now()}`,
        from: fromId,
        to: toId,
        probability: 1, // will be equalized below
      }
      setChain((prev) => {
        const nextTransitions = [...prev.transitions, newTransition]
        const balanced = equalizeOutgoing(nextTransitions, fromId)
        return { ...prev, transitions: balanced }
      })
    },
    [chain.transitions, equalizeOutgoing],
  )

  const updateTransitionProbability = useCallback(
    (transitionId: string, probability: number) => {
      const sanitized = roundProbability(Number.isFinite(probability) ? probability : 0)
      setChain((prev) => {
        const target = prev.transitions.find((t) => t.id === transitionId)
        if (!target) return prev
        const normalized = normalizeWithAnchor(prev.transitions, target.from, transitionId, sanitized)
        return { ...prev, transitions: normalized }
      })
    },
    [normalizeWithAnchor],
  )

  // Phase 1: Update transition label for DFA/NFA mode
  const updateTransitionLabel = useCallback((transitionId: string, label: string | undefined, inputElement?: HTMLInputElement) => {
    // Validate: only single character labels allowed
    if (label !== undefined && label !== "" && label.length > 1) {
      // Show toast error but don't lose focus
      toast("error", "Label must be a single character (a-z, 0-9)", {
        title: "Invalid Label",
        duration: 3000,
      })
      // Restore focus to the input if provided
      if (inputElement) {
        setTimeout(() => {
          inputElement.focus()
          // Set cursor to end of first character
          inputElement.setSelectionRange(1, 1)
        }, 0)
      }
      return false
    }
    
    setChain((prev) => ({
      ...prev,
      transitions: prev.transitions.map((t) =>
        t.id === transitionId ? { ...t, label: label || undefined } : t
      ),
    }))
    return true
  }, [toast])

  const deleteState = useCallback((stateId: string) => {
    setChain((prev) => ({
      states: prev.states.filter((s) => s.id !== stateId),
      transitions: prev.transitions.filter((t) => t.from !== stateId && t.to !== stateId),
    }))
    setSelectedState(null)
    setOpenPopovers(prev => ({ ...prev, [stateId]: false }))
  }, [])

  const deleteTransition = useCallback(
    (transitionId: string) => {
      setChain((prev) => {
        const target = prev.transitions.find((t) => t.id === transitionId)
        const filtered = prev.transitions.filter((t) => t.id !== transitionId)
        const balanced = target ? equalizeOutgoing(filtered, target.from) : filtered
        return { ...prev, transitions: balanced }
      })
      setSelectedTransition(null)
    },
    [equalizeOutgoing],
  )

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isPanning || isResizing) return

      const target = e.target as HTMLElement
      
      // Ignore clicks from any interactive UI elements
      if (target.closest('button') || target.closest('[role="dialog"]') || 
          target.closest('[data-radix-popper-content-wrapper]') ||
          target.closest('[data-radix-portal]') ||
          target.closest('[data-radix-popover-content]') ||
          target.closest('[data-radix-popover-trigger]')) return
      
      // Ignore clicks that originate outside the canvas (e.g., floating buttons)
      if (canvasRef.current && !canvasRef.current.contains(target)) return

      // Don't add nodes if clicking on a state node (they have their own click handlers)
      if (target.closest("[data-node-id]")) return
      
      // Don't add nodes if clicking on popover content
      if (target.closest('[data-radix-popover-content]')) return

      const { x, y } = clientToWorld(e.clientX, e.clientY)
      addState(x, y)
      setSelectedState(null)
    },
    [addState, isPanning, isResizing, clientToWorld],
  )

  const startSimulation = useCallback(() => {
    if (chain.states.length === 0) return

    setIsSimulating(true)
    setSimulationStep(0)
    const explicitInitialState = chain.states.find((s) => s.isInitial === true)
    const startStateId = explicitInitialState?.id ?? chain.states[0].id
    setCurrentState(startStateId)
    setSimulationMetrics({
      stateVisits: { [startStateId]: 1 },
      transitionUsage: {},
      pathHistory: [startStateId],
    })
    // Initialize path trace for real-time display
    setCurrentPath([{ stateId: startStateId, char: null, step: 0 }])
  }, [chain.states])

  const stepSimulation = useCallback(async () => {
    if (!currentState) return

    const outgoingTransitions = chain.transitions.filter((t) => t.from === currentState)
    if (outgoingTransitions.length === 0) return

    const random = Math.random()
    let cumulative = 0
    let selectedTransition: Transition | null = null

    for (const transition of outgoingTransitions) {
      cumulative += transition.probability
      if (random <= cumulative) {
        selectedTransition = transition
        break
      }
    }

    if (!selectedTransition) return

    const nextState = selectedTransition.to
    
    // Update path trace immediately for real-time display (before animation delay)
    setCurrentPath((prev) => {
      return [...prev, { stateId: nextState, char: null, step: prev.length }]
    })
    
    // Also update pathHistory immediately for consistency
    setSimulationMetrics((prev) => ({
      ...prev,
      pathHistory: [...prev.pathHistory, nextState],
    }))
    
    // Animate transition
    setSimulationTransitionId(selectedTransition.id)
    await new Promise((resolve) => setTimeout(resolve, simulationSpeed / 2))

    setCurrentState(nextState)
    setSimulationTransitionId(null)
    setSimulationStep((prev) => prev + 1)

    // Update metrics (ensure all metrics are synced)
    setSimulationMetrics((prev) => ({
      stateVisits: {
        ...prev.stateVisits,
        [nextState]: (prev.stateVisits[nextState] || 0) + 1,
      },
      transitionUsage: {
        ...prev.transitionUsage,
        [selectedTransition!.id]: (prev.transitionUsage[selectedTransition!.id] || 0) + 1,
      },
      pathHistory: prev.pathHistory, // Already updated above
    }))
    
    // Brief pause before next step
    await new Promise((resolve) => setTimeout(resolve, simulationSpeed / 2))
  }, [currentState, chain.transitions, simulationSpeed])

  // Save/Export functionality (must come after resetSimulation)
  const saveDesign = useCallback(() => {
    if (chain.states.length === 0) {
      toast("error", "Cannot save an empty design. Please add at least one state.", {
        title: "Cannot Save",
        duration: 3000,
      })
      return
    }
    setSaveDialogOpen(true)
  }, [chain.states.length, toast])

  const handleSaveConfirm = useCallback(async () => {
    if (!saveName.trim()) {
      toast("error", "Please enter a name for your design.", {
        title: "Name Required",
        duration: 3000,
      })
      return
    }

    setSavingDesign(true)
    try {
      const newDesign: SavedDesign = {
        id: `design-${Date.now()}`,
        name: saveName.trim(),
        savedAt: new Date().toISOString(),
        chain: {
          states: chain.states,
          transitions: chain.transitions,
        },
      }

      // Get existing designs from localStorage
      const savedDesignsData = localStorage.getItem('markov-saved-designs')
      const existingDesigns = savedDesignsData ? JSON.parse(savedDesignsData) : []
      
      // Add new design
      const updatedDesigns = [...existingDesigns, newDesign]
      localStorage.setItem('markov-saved-designs', JSON.stringify(updatedDesigns))
      setSavedDesigns(updatedDesigns)

      // Save to database if authenticated
      if (user && !isGuest) {
        const { error } = await saveDesignToSupabase(newDesign)
        if (error) {
          console.error("Failed to save design to database:", error)
          reportDiagnostic({
            severity: "warning",
            source: "save",
            title: "Cloud save unavailable",
            message: normalizeDiagnosticMessage(error, "The design was saved locally only."),
          })
          // Design is still saved locally, so we continue
        }
      }

      toast("success", "Design saved successfully!", {
        title: "Saved",
        duration: 3000,
      })
      setHasUnsavedChanges(false)
      setSaveDialogOpen(false)
      setSaveName("")
    } catch (error) {
      console.error("Failed to save design:", error)
      reportDiagnostic({
        severity: "error",
        source: "save",
        title: "Save failed",
        message: normalizeDiagnosticMessage(error, "The design could not be saved."),
      })
      toast("error", "Failed to save design. Please try again.", {
        title: "Save Failed",
        duration: 4000,
      })
    } finally {
      setSavingDesign(false)
    }
  }, [saveName, chain, user, isGuest, toast, reportDiagnostic])

  const loadDesign = useCallback(
    (design: SavedDesign) => {
      setChain(design.chain)
      setHasUnsavedChanges(false)
      setSelectedState(null)
      setSelectedTransition(null)
      resetSimulation()
      setLibraryOpen(false)
      // Auto zoom-to-fit after a short delay to ensure rendering is complete
      setTimeout(() => {
        if (design.chain.states.length > 0 && zoomToFitRef.current) {
          zoomToFitRef.current()
        }
      }, 100)
    },
    [resetSimulation],
  )

  const deleteDesign = useCallback(async (id: string) => {
    setDeletingDesign(id)
    try {
      const savedDesignsData = localStorage.getItem('markov-saved-designs')
      if (savedDesignsData) {
        const designs = JSON.parse(savedDesignsData)
        const updatedDesigns = designs.filter((d: SavedDesign) => d.id !== id)
        localStorage.setItem('markov-saved-designs', JSON.stringify(updatedDesigns))
        setSavedDesigns(updatedDesigns)

        // Delete from database if authenticated
        if (user && !isGuest) {
          const { error } = await deleteDesignFromSupabase(id)
          if (error) {
            console.error("Failed to delete design from database:", error)
            reportDiagnostic({
              severity: "warning",
              source: "library",
              title: "Remote delete incomplete",
              message: normalizeDiagnosticMessage(error, "The design was removed locally but not from the cloud library."),
            })
            // Design is still deleted locally, so we continue
          }
        }
        
        toast("success", "Design deleted successfully!", {
          title: "Deleted",
          duration: 3000,
        })
        setDeleteDesignDialogOpen(false)
        setDesignToDelete(null)
      }
    } catch (error) {
      console.error("Failed to delete design:", error)
      reportDiagnostic({
        severity: "error",
        source: "library",
        title: "Delete failed",
        message: normalizeDiagnosticMessage(error, "The design could not be deleted."),
      })
      toast("error", "Failed to delete design. Please try again.", {
        title: "Delete Failed",
        duration: 4000,
      })
    } finally {
      setDeletingDesign(null)
    }
  }, [user, isGuest, toast, reportDiagnostic])

  const newDesign = useCallback(() => {
    if (hasUnsavedChanges) {
      setUnsavedChangesDialogOpen(true)
      return
    }
    setChain({ states: [], transitions: [] })
    setHasUnsavedChanges(false)
    setSelectedState(null)
    setSelectedTransition(null)
    resetSimulation()
  }, [hasUnsavedChanges, resetSimulation])

  const handleUnsavedChangesSave = useCallback(() => {
    setUnsavedChangesDialogOpen(false)
    setSaveDialogOpen(true)
  }, [])

  const handleUnsavedChangesDiscard = useCallback(() => {
    setUnsavedChangesDialogOpen(false)
    setChain({ states: [], transitions: [] })
    setHasUnsavedChanges(false)
    setSelectedState(null)
    setSelectedTransition(null)
    resetSimulation()
  }, [resetSimulation])

  const exportChain = useCallback(() => {
    const data = {
      version: "1.0",
      createdAt: new Date().toISOString(),
      chain: {
        states: chain.states,
        transitions: chain.transitions,
      },
      metadata: {
        stateCount: chain.states.length,
        transitionCount: chain.transitions.length,
      },
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `markov-chain-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [chain])

  const transitionMatrix = useMemo(() => {
    if (chain.states.length === 0) return []
    return markov.buildTransitionMatrix(chain.states, chain.transitions)
  }, [chain.states, chain.transitions])

  // Export comprehensive report
  const exportReport = useCallback(() => {
    const chainProperties = {
      totalStates: chain.states.length,
      totalTransitions: chain.transitions.length,
      stateValidation: chain.states.map((state) => {
        const outgoing = chain.transitions.filter((t) => t.from === state.id).length
        const totalProb = chain.transitions
          .filter((t) => t.from === state.id)
          .reduce((sum, t) => sum + t.probability, 0)
        const isValid = Math.abs(totalProb - 1.0) < 0.01 || outgoing === 0
        return {
          state: state.name,
          outgoingTransitions: outgoing,
          totalProbability: totalProb,
          isValid,
        }
      }),
    }

    const report = {
      reportType: "Markov Chain Analysis Report",
      version: "1.0",
      generatedAt: new Date().toISOString(),
      chain: {
        states: chain.states,
        transitions: chain.transitions,
      },
      analysis: {
        chainProperties,
        transitionMatrix: {
          stateLabels: chain.states.map((s) => s.name),
          matrix: transitionMatrix,
        },
      },
      simulation: isSimulating
        ? {
            currentStep: simulationStep,
            currentState: currentState,
            metrics: {
              stateVisits: simulationMetrics.stateVisits,
              transitionUsage: simulationMetrics.transitionUsage,
              pathHistory: simulationMetrics.pathHistory,
            },
            statistics: {
              totalVisits: simulationStep + 1,
              uniqueStatesVisited: Object.keys(simulationMetrics.stateVisits).length,
              mostVisitedState:
                Object.entries(simulationMetrics.stateVisits).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
            },
          }
        : null,
    }

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `markov-report-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [chain, currentState, isSimulating, simulationMetrics, simulationStep, transitionMatrix])

  // Import functionality
  const importChain = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string
          const data = JSON.parse(content)

          if (data.chain && data.chain.states && data.chain.transitions) {
            setChain({
              states: data.chain.states,
              transitions: data.chain.transitions,
            })
            setSelectedState(null)
            setSelectedTransition(null)
            resetSimulation()
            toast("success", "Design imported successfully.", {
              title: "Import Successful",
              duration: 3000,
            })
          } else {
            reportDiagnostic({
              severity: "warning",
              source: "import",
              title: "Invalid import file",
              message: "The imported file does not match the expected chain structure.",
            })
            toast("error", "Invalid file format. Please select a valid Markov chain JSON file.", {
              title: "Invalid File",
              duration: 4000,
            })
          }
        } catch (error) {
          reportDiagnostic({
            severity: "error",
            source: "import",
            title: "Import failed",
            message: normalizeDiagnosticMessage(error, "The selected file could not be parsed."),
          })
          toast("error", "Error reading file. Please select a valid JSON file.", {
            title: "Import Error",
            duration: 4000,
          })
          console.error(error)
        }
      }
      reader.readAsText(file)
    },
    [resetSimulation, toast, reportDiagnostic],
  )

  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleAutomatonTypeChange = useCallback((value: "markov" | "dfa" | "nfa") => {
    automatonTypeManuallySet.current = true
    setAutomatonType(value)
    if (value === "markov") {
      setChain((prev) => ({
        ...prev,
        transitions: prev.transitions.map((transition) => ({ ...transition, label: undefined })),
      }))
    }
  }, [])

  const setTransitionLabelInputRef = useCallback((transitionId: string, element: HTMLInputElement | null) => {
    labelInputRefs.current[transitionId] = element
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) {
        importChain(file)
      }
      // Reset input so same file can be selected again
      e.target.value = ""
    },
    [importChain],
  )

  const toggleAutoRun = useCallback(() => {
    if (isAutoRunning) {
      setIsAutoRunning(false)
      if (autoRunIntervalRef.current) {
        clearInterval(autoRunIntervalRef.current)
        autoRunIntervalRef.current = null
      }
    } else {
      if (!isSimulating) {
        startSimulation()
      }
      setIsAutoRunning(true)
    }
  }, [isAutoRunning, isSimulating, startSimulation])

  const startTextGeneration = useCallback(async () => {
    if (chain.states.length === 0) return

    setIsGeneratingText(true)
    setIsPausedTextGeneration(false)
    textGenerationCancelRef.current = false
    textGenerationPauseRef.current = false
    setTextGenerationPath([])
    setHighlightedStateId(null)
    setHighlightedTransitionId(null)
    setGeneratedText("")

    try {
      const initialStates = chain.states.filter((state) => state.isInitial === true)
      let currentStateId = initialStates.length > 0 ? initialStates[0].id : chain.states[0].id

      const path: Array<{ stateId: string; char: string | null }> = []
      const generatedSequence: string[] = []

      setHighlightedStateId(currentStateId)
      path.push({ stateId: currentStateId, char: null })
      setTextGenerationPath([...path])
      const initialState = chain.states.find((state) => state.id === currentStateId)
      if (initialState) generatedSequence.push(initialState.name)

      const wait = async (ms: number) => {
        const start = Date.now()
        while (Date.now() - start < ms) {
          if (textGenerationCancelRef.current) return
          while (textGenerationPauseRef.current && !textGenerationCancelRef.current) {
            await new Promise((resolve) => setTimeout(resolve, 100))
          }
          if (textGenerationCancelRef.current) return
          await new Promise((resolve) => setTimeout(resolve, 50))
        }
      }

      await wait(textGenerationSpeed)
      if (textGenerationCancelRef.current) return

      for (let index = 1; index < textGenerationLength; index++) {
        if (textGenerationCancelRef.current) break

        const outgoingTransitions = chain.transitions.filter((transition) => transition.from === currentStateId)
        if (outgoingTransitions.length === 0) break

        const random = Math.random()
        let cumulative = 0
        let selectedTransition: Transition | null = null

        for (const transition of outgoingTransitions) {
          cumulative += transition.probability
          if (random <= cumulative) {
            selectedTransition = transition
            break
          }
        }

        if (!selectedTransition) break

        setHighlightedTransitionId(selectedTransition.id)
        await wait(textGenerationSpeed / 2)
        if (textGenerationCancelRef.current) break

        currentStateId = selectedTransition.to
        setHighlightedStateId(currentStateId)
        setHighlightedTransitionId(null)

        path.push({ stateId: currentStateId, char: null })
        setTextGenerationPath([...path])
        const nextState = chain.states.find((state) => state.id === currentStateId)
        if (nextState) generatedSequence.push(nextState.name)
        setGeneratedText(generatedSequence.join(" "))

        await wait(textGenerationSpeed)
        if (textGenerationCancelRef.current) break
      }

      if (!textGenerationCancelRef.current) {
        setGeneratedText(generatedSequence.join(" "))
        setTimeout(() => {
          setHighlightedStateId(null)
          setHighlightedTransitionId(null)
          setTextGenerationPath([])
        }, 1500)
      }
    } catch (error) {
      console.error("Error generating text:", error)
      setGeneratedText("Error: " + (error instanceof Error ? error.message : "Unknown error"))
    } finally {
      setIsGeneratingText(false)
      setIsPausedTextGeneration(false)
      textGenerationPauseRef.current = false
    }
  }, [chain.states, chain.transitions, textGenerationLength, textGenerationSpeed])

  const toggleTextGenerationPause = useCallback(() => {
    const nextPauseState = !isPausedTextGeneration
    setIsPausedTextGeneration(nextPauseState)
    textGenerationPauseRef.current = nextPauseState
  }, [isPausedTextGeneration])

  const stopTextGeneration = useCallback(() => {
    textGenerationCancelRef.current = true
    textGenerationPauseRef.current = false
    setIsGeneratingText(false)
    setIsPausedTextGeneration(false)
    setHighlightedStateId(null)
    setHighlightedTransitionId(null)
  }, [])

  const handleRunStringTest = useCallback(() => {
    if (testString.trim()) {
      testStringAcceptance(testString.trim())
    }
  }, [testString, testStringAcceptance])

  const handleTestStringMouseDown = useCallback((e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation()
    shouldMaintainFocusRef.current = true
    isTypingRef.current = false
    if (testStringInputRef.current) {
      testStringInputRef.current.focus()
    }
  }, [])

  const handleTestStringPointerDown = useCallback((e: React.PointerEvent<HTMLInputElement>) => {
    e.stopPropagation()
  }, [])

  // Auto-run effect
  useEffect(() => {
    if (isAutoRunning && isSimulating) {
      autoRunIntervalRef.current = setInterval(() => {
        stepSimulation()
      }, simulationSpeed)

      return () => {
        if (autoRunIntervalRef.current) {
          clearInterval(autoRunIntervalRef.current)
          autoRunIntervalRef.current = null
        }
      }
    }
  }, [isAutoRunning, isSimulating, simulationSpeed, stepSimulation])

  // Arrow-key nudging of selected node
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedState) return
      const ae = document.activeElement as HTMLElement | null
      if (ae && (ae.tagName === "INPUT" || ae.tagName === "TEXTAREA" || ae.isContentEditable)) return
      const step = e.shiftKey ? 10 : 1
      let dx = 0,
        dy = 0
      if (e.key === "ArrowLeft") dx = -step
      else if (e.key === "ArrowRight") dx = step
      else if (e.key === "ArrowUp") dy = -step
      else if (e.key === "ArrowDown") dy = step
      else return
      e.preventDefault()
      setChain((prev) => ({
        ...prev,
        states: prev.states.map((s) => (s.id === selectedState ? { ...s, x: s.x + dx, y: s.y + dy } : s)),
      }))
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selectedState])
  
  // Sidebar Tabs component reused for desktop and mobile (memoized to prevent re-renders during drag)
  const SidebarTabs = memo(({ value, onChange }: { value: "build" | "simulate" | "analyze" | "grammar"; onChange: (val: "build" | "simulate" | "analyze" | "grammar") => void }) => {
    const modeDefinition = getToolModeDefinition(toolMode)
    const showTemplates = shouldSurfaceTemplates(toolMode, value)
    const showDiagnostics = shouldEmphasizeDiagnostics(toolMode, value)

    return (
      <Tabs value={value} onValueChange={(v) => onChange(v as any)} className="flex h-full min-h-0 w-full flex-col">
        <div className="shrink-0 space-y-3 rounded-[1.5rem] border border-border/50 bg-background/85 p-3 shadow-sm backdrop-blur-sm">
          <ToolsModeSwitcher mode={toolMode} onModeChange={handleToolModeChange} compact />

          <div className="rounded-2xl bg-muted/35 p-1.5">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-transparent p-0">
              <TabsTrigger value="build" className="h-auto rounded-xl px-3 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200 hover:cursor-pointer">
                <span className="flex items-center gap-2 text-left">
                  <Network className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="block text-sm font-medium">Build</span>
                    <span className="block text-[11px] text-muted-foreground">Edit states and transitions</span>
                  </span>
                </span>
              </TabsTrigger>
              <TabsTrigger value="simulate" className="h-auto rounded-xl px-3 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200 hover:cursor-pointer">
                <span className="flex items-center gap-2 text-left">
                  <Play className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="block text-sm font-medium">Simulate</span>
                    <span className="block text-[11px] text-muted-foreground">Run paths and test strings</span>
                  </span>
                </span>
              </TabsTrigger>
              <TabsTrigger value="analyze" className="h-auto rounded-xl px-3 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200 hover:cursor-pointer">
                <span className="flex items-center gap-2 text-left">
                  <Layers className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="block text-sm font-medium">Analyze</span>
                    <span className="block text-[11px] text-muted-foreground">Inspect behavior and matrices</span>
                  </span>
                </span>
              </TabsTrigger>
              <TabsTrigger value="grammar" className="h-auto rounded-xl px-3 py-2.5 data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all duration-200 hover:cursor-pointer">
                <span className="flex items-center gap-2 text-left">
                  <Type className="h-4 w-4 shrink-0" />
                  <span>
                    <span className="block text-sm font-medium">Grammar</span>
                    <span className="block text-[11px] text-muted-foreground">Convert and validate rules</span>
                  </span>
                </span>
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-muted/20 px-3 py-2 text-xs">
            <div>
              <p className="font-medium text-foreground">{modeDefinition.label} workspace</p>
              <p className="text-muted-foreground">{modeDefinition.description}</p>
            </div>
            <div className="text-right text-muted-foreground">
              <p>{chain.states.length} states</p>
              <p>{chain.transitions.length} transitions</p>
            </div>
          </div>
        </div>

        <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="space-y-4 pb-6">
            <BuildTab
              chain={chain}
              automatonType={automatonType}
              onAutomatonTypeChange={handleAutomatonTypeChange}
              onTransitionProbabilityChange={updateTransitionProbability}
              onTransitionLabelChange={updateTransitionLabel}
              onDeleteTransition={deleteTransition}
              setTransitionLabelInputRef={setTransitionLabelInputRef}
            />

            <SimulateTab
              automatonType={automatonType}
              chain={chain}
              simulationMode={simulationMode}
              setSimulationMode={setSimulationMode}
              isSimulating={isSimulating}
              isAutoRunning={isAutoRunning}
              simulationSpeed={simulationSpeed}
              setSimulationSpeed={setSimulationSpeed}
              simulationStep={simulationStep}
              currentState={currentState}
              simulationMetrics={simulationMetrics}
              currentPath={currentPath}
              pathHistoryLimit={pathHistoryLimit}
              setPathHistoryLimit={setPathHistoryLimit}
              onStartSimulation={startSimulation}
              onStepSimulation={stepSimulation}
              onToggleAutoRun={toggleAutoRun}
              onResetSimulation={resetSimulation}
              textGenerationLength={textGenerationLength}
              setTextGenerationLength={setTextGenerationLength}
              textGenerationMode={textGenerationMode}
              setTextGenerationMode={setTextGenerationMode}
              textGenerationSpeed={textGenerationSpeed}
              setTextGenerationSpeed={setTextGenerationSpeed}
              isGeneratingText={isGeneratingText}
              isPausedTextGeneration={isPausedTextGeneration}
              textGenerationPath={textGenerationPath}
              generatedText={generatedText}
              highlightedStateId={highlightedStateId}
              onStartTextGeneration={startTextGeneration}
              onToggleTextGenerationPause={toggleTextGenerationPause}
              onStopTextGeneration={stopTextGeneration}
              testString={testString}
              isTestingString={isTestingString}
              stringTestResult={stringTestResult}
              currentChar={currentChar}
              stringTestSpeed={stringTestSpeed}
              setStringTestSpeed={setStringTestSpeed}
              onTestStringChange={handleTestStringChange}
              onTestStringFocus={handleTestStringFocus}
              onTestStringBlur={handleTestStringBlur}
              onTestStringKeyDown={handleTestStringKeyDown}
              testStringInputRef={testStringInputRefCallback}
              onTestStringMouseDown={handleTestStringMouseDown}
              onTestStringPointerDown={handleTestStringPointerDown}
              onRunStringTest={handleRunStringTest}
            />

            <AnalyzeTab
              chain={chain}
              automatonType={automatonType}
              transitionMatrix={transitionMatrix}
              convergenceAnalysis={convergenceAnalysis}
              languageAnalysis={languageAnalysis}
            />

            <GrammarTab
              grammar={grammar}
              automatonType={automatonType}
              hasStates={chain.states.length > 0}
              onConvertToChain={(grammar) => {
                try {
                  const result = grammarToChain(grammar, automatonType === "nfa" ? "nfa" : "dfa")

                  if (result.errors.length > 0) {
                    const errorMessage = result.errors.join("\n")
                    reportDiagnostic({
                      severity: "warning",
                      source: "grammar",
                      title: "Grammar conversion blocked",
                      message: "The grammar contains validation errors and was not converted.",
                      details: errorMessage,
                    })
                    toast("error", errorMessage, {
                      title: "Conversion Error",
                      duration: 12000,
                    })
                    return
                  }

                  setChain(result.chain)

                  if (automatonType === "markov") {
                    setAutomatonType("dfa")
                    automatonTypeManuallySet.current = true
                  }

                  toast("success", "Grammar converted to automaton. Nodes placed from center.", {
                    title: "Success!",
                    duration: 3000,
                  })

                  setActiveTab("build")

                  setTimeout(() => {
                    if (zoomToFitRef.current) {
                      zoomToFitRef.current()
                    }
                  }, 100)
                } catch (error) {
                  console.error("Error converting grammar:", error)
                  reportDiagnostic({
                    severity: "error",
                    source: "grammar",
                    title: "Grammar conversion failed",
                    message: normalizeDiagnosticMessage(error, "The grammar could not be converted."),
                  })
                  toast("error", error instanceof Error ? error.message : "Unknown error", {
                    title: "Conversion Failed",
                    duration: 5000,
                  })
                }
              }}
            />

            {(showTemplates || showDiagnostics) && (
              <div className="space-y-4 border-t border-border/40 pt-4">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/50 bg-background/60 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Workspace Assist</p>
                      <p className="text-xs text-muted-foreground">Templates and diagnostics stay nearby without pushing the main panels down.</p>
                    </div>
                  </div>
                </div>
                {showTemplates ? <StarterTemplates templates={starterTemplates} onApply={applyStarterTemplate} /> : null}
                {showDiagnostics ? <ToolsDiagnosticsPanel diagnostics={diagnostics} onDismiss={dismissDiagnostic} onClear={clearDiagnostics} /> : null}
              </div>
            )}
          </div>
        </div>
      </Tabs>
    )
  })

  const handleSidebarResize = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      setIsResizing(true)
      const startX = e.clientX
      const startWidth = sidebarWidth
      let animationFrameId: number | null = null

      const handleMouseMove = (e: MouseEvent) => {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId)
        }
        animationFrameId = requestAnimationFrame(() => {
          const newWidth = Math.max(280, startWidth + (e.clientX - startX))
          setSidebarWidth(newWidth)
        })
      }

      const handleMouseUp = () => {
        setIsResizing(false)
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId)
        }
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
        document.body.style.userSelect = ""
        document.body.style.cursor = ""
      }

      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.body.style.userSelect = "none"
      document.body.style.cursor = "col-resize"
    },
    [sidebarWidth],
  )

  const { vx0, vy0, vx1, vy1 } = visibleRect

  const sidebarPanel = (
    <div className="flex h-full min-h-0 flex-col p-4">
      <div className="mb-4 animate-in fade-in-0 slide-in-from-top-2 duration-500">
        <div className="flex items-center justify-between">
          <h2 className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-lg font-semibold text-transparent">
            Chain Builder
          </h2>
          <Popover.Root>
            <Popover.Trigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 bg-muted/50 hover:bg-muted focus-visible:ring-0 cursor-pointer rounded-md">
                <Info className="h-4 w-4 text-muted-foreground opacity-80 hover:opacity-100 transition-opacity" />
              </Button>
            </Popover.Trigger>
            <Popover.Content
              side="left"
              align="start"
              sideOffset={8}
              alignOffset={0}
              avoidCollisions={false}
              className="max-w-sm z-50 max-h-[70vh] overflow-y-auto bg-card border border-border shadow-lg"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              onWheel={(e) => {
                e.stopPropagation()
              }}
            >
              <div className="space-y-3 p-1">
                <div>
                  <p className="font-semibold text-sm mb-2">Instructions</p>
                  <ul className="text-xs space-y-1 text-muted-foreground">
                    <li>• Click on canvas to add states</li>
                    <li>• Click a state, then another to create transitions</li>
                    <li>• Use the properties panel to edit values</li>
                    <li>• Drag on empty canvas to pan • Pinch/scroll to zoom</li>
                  </ul>
                </div>
                <div className="border-t pt-2">
                  <p className="font-semibold text-sm mb-2">Color Coding</p>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border-2" style={{ backgroundColor: `${getAccentColor()}20`, borderColor: getAccentColor() }} />
                      <span className="text-muted-foreground">Initial states</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border-4" style={{ backgroundColor: `${getDestructiveColor()}20`, borderColor: getDestructiveColor() }} />
                      <span className="text-muted-foreground">Final states</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full border-2" style={{ backgroundColor: `${getPrimaryColor()}20`, borderColor: getPrimaryColor() }} />
                      <span className="text-muted-foreground">Regular states (unique colors)</span>
                    </div>
                  </div>
                </div>
              </div>
            </Popover.Content>
          </Popover.Root>
        </div>
        <p className="text-sm text-muted-foreground">
          Keep the active workspace panel in view while controls and diagnostics stay organized around it.
        </p>
      </div>

      <div className="min-h-0 flex-1">
        <SidebarTabs value={activeTab} onChange={setActiveTab} />
      </div>
    </div>
  )

  return (
    <ToolsWorkspaceShell
      hiddenInput={<input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />}
      sidebarWidth={sidebarWidth}
      isSidebarMinimized={isSidebarMinimized}
      isResizing={isResizing}
      onSidebarResize={handleSidebarResize}
      onToggleSidebar={() => setIsSidebarMinimized(!isSidebarMinimized)}
      isViewFitted={isViewFitted}
      canFitView={chain.states.length > 0}
      onNewDesign={newDesign}
      onSaveDesign={saveDesign}
      onOpenLibrary={() => setLibraryOpen(true)}
      onImport={handleImportClick}
      onExportChain={exportChain}
      onExportReport={exportReport}
      onResetView={resetView}
      onZoomToFit={zoomToFit}
      onToggleFitResetView={toggleFitResetView}
      sidebar={sidebarPanel}
      mobileSidebar={<SidebarTabs value={activeTab} onChange={setActiveTab} />}
    >
      <TooltipProvider>
        <ToolsCanvasSurface
          canvasRef={canvasRef}
          canvasContentRef={canvasContentRef}
          isPanning={isPanning}
          draggingStateId={draggingStateId}
          panOffset={panOffset}
          scale={scale}
          canvasWidth={CANVAS_WIDTH}
          canvasHeight={CANVAS_HEIGHT}
          onClick={handleCanvasClick}
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={onCanvasPointerUp}
          onWheel={onCanvasWheel}
        >
              <div className="absolute inset-0 border-2 border-dashed border-primary/20 rounded-2xl shadow-inner" />

              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, hsl(var(--primary) / 0.3) 1px, transparent 1px),
                    linear-gradient(to bottom, hsl(var(--primary) / 0.3) 1px, transparent 1px)
                  `,
                  backgroundSize: "20px 20px",
                }}
              />
              <ToolsTransitionLayer
                chain={chain}
                visibleIds={visibleIds}
                highlightedTransitionId={highlightedTransitionId}
                simulationTransitionId={simulationTransitionId}
                currentChar={currentChar}
                highlightedStateId={highlightedStateId}
                draggingStateId={draggingStateId}
                canvasWidth={CANVAS_WIDTH}
                canvasHeight={CANVAS_HEIGHT}
                primaryColor={themeColors.primaryColor}
                getStatePosition={getStatePosition}
              />

              <ToolsStateLayer
                chain={chain}
                visibleIds={visibleIds}
                selectedState={selectedState}
                currentState={currentState}
                highlightedStateId={highlightedStateId}
                draggingStateId={draggingStateId}
                openPopovers={openPopovers}
                canvasWidth={CANVAS_WIDTH}
                canvasHeight={CANVAS_HEIGHT}
                popoverScale={popoverScale}
                popoverSideOffset={popoverSideOffset}
                themeColors={themeColors}
                setOpenPopovers={setOpenPopovers}
                setChain={setChain}
                setSelectedState={setSelectedState}
                setDraggingStateId={setDraggingStateId}
                dragStartPosRef={dragStartPosRef}
                pendingDragPosRef={pendingDragPosRef}
                currentDragPosRef={currentDragPosRef}
                didDragRef={didDragRef}
                addTransition={addTransition}
                deleteState={deleteState}
                getStatePosition={getStatePosition}
                stopPanning={() => {}}
              />

              {chain.states.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center animate-in fade-in-0 zoom-in-95 duration-500">
                  <Card className="p-6 sm:p-8 text-center max-w-md mx-4 shadow-xl border-primary/20 bg-card/80 backdrop-blur-sm">
                    <CardContent>
                      <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                        <Plus className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Start Building Your Chain
                      </h3>
                      <p className="text-muted-foreground text-sm sm:text-base">
                        Click anywhere on the canvas to add your first state
                      </p>
                      <p className="text-muted-foreground text-xs sm:text-sm mt-2 opacity-75">
                        Drag to pan • Pinch/scroll to zoom
                      </p>
                    </CardContent>
                  </Card>
                </div>
              )}
        </ToolsCanvasSurface>
      </TooltipProvider>

      <ToolsDialogs
        chain={chain}
        saveDialogOpen={saveDialogOpen}
        setSaveDialogOpen={setSaveDialogOpen}
        saveName={saveName}
        setSaveName={setSaveName}
        handleSaveConfirm={handleSaveConfirm}
        savingDesign={savingDesign}
        libraryOpen={libraryOpen}
        setLibraryOpen={setLibraryOpen}
        loadingDesigns={loadingDesigns}
        savedDesigns={savedDesigns}
        loadDesign={loadDesign}
        deletingDesign={deletingDesign}
        setDeleteDesignDialogOpen={setDeleteDesignDialogOpen}
        setDesignToDelete={setDesignToDelete}
        unsavedChangesDialogOpen={unsavedChangesDialogOpen}
        setUnsavedChangesDialogOpen={setUnsavedChangesDialogOpen}
        handleUnsavedChangesDiscard={handleUnsavedChangesDiscard}
        handleUnsavedChangesSave={handleUnsavedChangesSave}
        deleteDesignDialogOpen={deleteDesignDialogOpen}
        setDeleteDesignDialogOpenState={setDeleteDesignDialogOpen}
        designToDelete={designToDelete}
        deleteDesign={deleteDesign}
        setDesignToDeleteState={setDesignToDelete}
      />
    </ToolsWorkspaceShell>
  )
}

export default function ToolsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
          <LoadingSprite
            variant="squirrel"
            title="Loading tools"
            subtitle="Squirrel is unpacking the workbench modules."
          />
        </div>
      }
    >
      <ToolsContent />
    </Suspense>
  )
}
