"use client"

import type React from "react"

import { useEffect, useMemo, useRef, useState } from "react"

import * as Popover from "@radix-ui/react-popover"
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FilePlus,
  FileText,
  FolderOpen,
  Maximize2,
  Menu,
  RotateCcw,
  Save,
  Upload,
  Wrench,
  X,
} from "lucide-react"

import { MainNav } from "@/components/main-nav"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface ToolsWorkspaceShellProps {
  hiddenInput?: React.ReactNode
  sidebarWidth: number
  isSidebarMinimized: boolean
  isResizing: boolean
  onSidebarResize: (event: React.MouseEvent) => void
  onToggleSidebar: () => void
  isViewFitted: boolean
  canFitView: boolean
  onNewDesign: () => void
  onSaveDesign: () => void
  onOpenLibrary: () => void
  onImport: () => void
  onExportChain: () => void
  onExportReport: () => void
  onResetView: () => void
  onZoomToFit: () => void
  onToggleFitResetView: () => void
  sidebar: React.ReactNode
  mobileSidebar: React.ReactNode
  children: React.ReactNode
}

interface QuickAction {
  icon: React.ComponentType<{ className?: string }>
  label: string
  description: string
  action: () => void
  disabled?: boolean
}

export function ToolsWorkspaceShell({
  hiddenInput,
  sidebarWidth,
  isSidebarMinimized,
  isResizing,
  onSidebarResize,
  onToggleSidebar,
  isViewFitted,
  canFitView,
  onNewDesign,
  onSaveDesign,
  onOpenLibrary,
  onImport,
  onExportChain,
  onExportReport,
  onResetView,
  onZoomToFit,
  onToggleFitResetView,
  sidebar,
  mobileSidebar,
  children,
}: ToolsWorkspaceShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [desktopTrayOpen, setDesktopTrayOpen] = useState(false)
  const desktopTrayRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!desktopTrayOpen) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (desktopTrayRef.current && !desktopTrayRef.current.contains(event.target as Node)) {
        setDesktopTrayOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [desktopTrayOpen])

  const fileActions = useMemo<QuickAction[]>(
    () => [
      {
        icon: FilePlus,
        label: "New chain",
        description: "Clear the current workspace and start fresh.",
        action: onNewDesign,
      },
      {
        icon: Save,
        label: "Save",
        description: "Store the current design in your library.",
        action: onSaveDesign,
      },
      {
        icon: FolderOpen,
        label: "Library",
        description: "Open saved workspace designs.",
        action: onOpenLibrary,
      },
      {
        icon: Upload,
        label: "Import",
        description: "Load a chain from a JSON file.",
        action: onImport,
      },
      {
        icon: Download,
        label: "Export",
        description: "Download the current chain as JSON.",
        action: onExportChain,
      },
      {
        icon: FileText,
        label: "Report",
        description: "Export an analysis summary for the current model.",
        action: onExportReport,
      },
    ],
    [onExportChain, onExportReport, onImport, onNewDesign, onOpenLibrary, onSaveDesign],
  )

  const viewActions = useMemo<QuickAction[]>(
    () => [
      {
        icon: isViewFitted ? RotateCcw : Maximize2,
        label: isViewFitted ? "Reset framing" : "Fit to view",
        description: isViewFitted
          ? "Return to free pan and zoom after a fitted view."
          : "Center the current graph inside the canvas.",
        action: onToggleFitResetView,
        disabled: !isViewFitted && !canFitView,
      },
      {
        icon: RotateCcw,
        label: "Reset pan and zoom",
        description: "Return the canvas camera to its default position.",
        action: onResetView,
      },
    ],
    [canFitView, isViewFitted, onResetView, onToggleFitResetView],
  )

  const mobileActions = useMemo<QuickAction[]>(
    () => [
      ...fileActions,
      {
        icon: RotateCcw,
        label: "Reset view",
        description: "Return the canvas camera to its default position.",
        action: onResetView,
      },
      {
        icon: Maximize2,
        label: "Fit to view",
        description: "Center the current graph inside the canvas.",
        action: onZoomToFit,
        disabled: !canFitView,
      },
    ],
    [canFitView, fileActions, onResetView, onZoomToFit],
  )

  const radialTools = useMemo<QuickAction[]>(
    () => [
      ...fileActions,
      {
        icon: isViewFitted ? RotateCcw : Maximize2,
        label: isViewFitted ? "Reset View" : "Fit View",
        description: isViewFitted ? "Return to free pan and zoom." : "Center the graph in the viewport.",
        action: onToggleFitResetView,
        disabled: !isViewFitted && !canFitView,
      },
      {
        icon: RotateCcw,
        label: "Reset Camera",
        description: "Return the camera to the default frame.",
        action: onResetView,
      },
    ],
    [canFitView, fileActions, isViewFitted, onResetView, onToggleFitResetView],
  )

  const runAction = (action: () => void, closeMenu = false) => {
    action()
    if (closeMenu) {
      setMobileMenuOpen(false)
    }
  }

  const handleDesktopTrayToggle = () => {
    setDesktopTrayOpen((open) => !open)
  }

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-background via-background to-muted/20">
      <MainNav currentPath="/tools" />
      {hiddenInput}

      <div className="flex flex-1 overflow-hidden">
        <aside
          className={`relative hidden overflow-hidden border-r border-border/40 bg-card/50 backdrop-blur-sm transition-all duration-300 ease-in-out lg:flex lg:flex-col ${isResizing ? "select-none" : ""}`}
          style={{
            width: isSidebarMinimized ? "0px" : `${sidebarWidth}px`,
            opacity: isSidebarMinimized ? 0 : 1,
          }}
        >
          <div
            className="absolute right-0 top-0 h-full w-1 cursor-col-resize bg-border/50 transition-colors duration-200 hover:bg-primary/30"
            onMouseDown={onSidebarResize}
            style={{ display: isSidebarMinimized ? "none" : "block" }}
          />
          {sidebar}
        </aside>

        <div className="fixed bottom-20 left-4 z-[60] lg:hidden">
          <Button
            size="icon"
            variant="outline"
            className="h-14 w-14 rounded-2xl border border-border/60 bg-card/95 shadow-lg backdrop-blur-xl transition-all duration-300 hover:scale-105"
            onClick={onResetView}
            title="Reset view"
            aria-label="Reset view"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>

        <div className="fixed bottom-20 right-4 z-[60] lg:hidden">
          <Popover.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <Popover.Trigger asChild>
              <Button size="lg" className="rounded-2xl shadow-lg" aria-label="Toggle tool options">
                {mobileMenuOpen ? (
                  <>
                    <X className="mr-2 h-5 w-5" />
                    Close
                  </>
                ) : (
                  <>
                    <Menu className="mr-2 h-5 w-5" />
                    Toolbox
                  </>
                )}
              </Button>
            </Popover.Trigger>
            <Popover.Content
              side="top"
              align="end"
              className="z-[70] w-[min(380px,92vw)] max-h-[75vh] overflow-y-auto rounded-[1.75rem] border border-border/60 bg-card/95 p-3 shadow-2xl backdrop-blur"
            >
              <div className="space-y-3">
                <div className="rounded-[1.5rem] border border-border/60 bg-background/80 p-3 shadow-sm">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Workspace</p>
                      <p className="text-sm font-medium">Tools control deck</p>
                      <p className="mt-1 text-xs text-muted-foreground">Switch tabs first, then use quick actions without losing your place.</p>
                    </div>
                    <div className="rounded-full border border-border/60 bg-muted/40 px-2 py-1 text-[11px] text-muted-foreground">
                      Mobile
                    </div>
                  </div>

                  <div className="max-h-[44vh] overflow-y-auto pr-1">{mobileSidebar}</div>
                </div>

                <div className="rounded-[1.5rem] border border-border/60 bg-muted/20 p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">Quick actions</p>
                    <p className="text-[11px] text-muted-foreground">Canvas and file tools</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {mobileActions.map((action) => {
                      const Icon = action.icon
                      return (
                        <Button
                          key={action.label}
                          variant="secondary"
                          className="justify-start rounded-xl"
                          onClick={() => runAction(action.action, true)}
                          disabled={action.disabled}
                        >
                          <Icon className="mr-2 h-4 w-4" />
                          {action.label}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              </div>
              <Popover.Arrow className="fill-card/95" />
            </Popover.Content>
          </Popover.Root>
        </div>

        <button
          onClick={onToggleSidebar}
          className="group absolute left-0 top-20 z-50 hidden rounded-r-xl border border-border/40 bg-card/80 p-2 shadow-lg backdrop-blur-sm transition-all duration-200 hover:bg-muted hover:shadow-xl lg:block"
          style={{
            transform: isSidebarMinimized ? "translateX(0)" : `translateX(${sidebarWidth}px)`,
            transition: "transform 0.3s ease-in-out",
          }}
          title={isSidebarMinimized ? "Show sidebar" : "Hide sidebar"}
          aria-label={isSidebarMinimized ? "Show sidebar" : "Hide sidebar"}
        >
          {isSidebarMinimized ? (
            <ChevronRight className="h-4 w-4 transition-transform group-hover:scale-110" />
          ) : (
            <ChevronLeft className="h-4 w-4 transition-transform group-hover:scale-110" />
          )}
        </button>

        <main className="relative flex-1 overflow-hidden">
          <div ref={desktopTrayRef} className="absolute right-2 top-2 z-[60] hidden lg:block">
            <div className="relative h-52 w-52 overflow-visible">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleDesktopTrayToggle}
                      className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-primary/20 bg-primary text-primary-foreground shadow-md transition-all duration-200 hover:scale-105 hover:bg-primary/90"
                      aria-label="Toggle toolbox"
                      aria-pressed={desktopTrayOpen}
                    >
                      {desktopTrayOpen ? <X className="h-5 w-5" /> : <Wrench className="h-5 w-5" />}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{desktopTrayOpen ? "Close toolbox" : "Open toolbox"}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {desktopTrayOpen && (
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  {radialTools.map((tool, index) => {
                    const totalTools = radialTools.length
                    const startAngle = Math.PI / 4
                    const endAngle = Math.PI * 1.25
                    const angle = startAngle + index * (totalTools > 1 ? (endAngle - startAngle) / (totalTools - 1) : 0)
                    const radius = 82
                    const x = Math.cos(angle) * radius
                    const y = Math.sin(angle) * radius
                    const Icon = tool.icon

                    return (
                      <TooltipProvider key={tool.label}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={(event) => {
                                event.stopPropagation()
                                if (!tool.disabled) {
                                  tool.action()
                                  setDesktopTrayOpen(false)
                                }
                              }}
                              disabled={tool.disabled}
                              className={`absolute flex h-9 w-9 pointer-events-auto items-center justify-center rounded-full border transition-all duration-200 ${
                                tool.disabled
                                  ? "cursor-not-allowed border-border/30 bg-muted/50 text-muted-foreground opacity-50"
                                  : "cursor-pointer border-border bg-card text-card-foreground shadow-sm hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-md"
                              }`}
                              style={{
                                left: `${x}px`,
                                top: `${y}px`,
                                transform: "translate(-50%, -50%)",
                              }}
                            >
                              <Icon className="h-4 w-4" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{tool.label}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  )
}
