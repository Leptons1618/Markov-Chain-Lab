"use client"

import React, { useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { useTheme } from "next-themes"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import rehypeHighlight from "rehype-highlight"
import rehypeKatex from "rehype-katex"
import rehypeSanitize from "rehype-sanitize"
import { cn } from "@/lib/utils"
import type { ICommand } from "@uiw/react-md-editor"
import { LoadingSprite } from "@/components/ui/loading-sprite"
import MarkdownRenderer from "@/components/markdown-renderer"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Eye, Columns2, PencilLine } from "lucide-react"

import "@uiw/react-md-editor/markdown-editor.css"
import "@uiw/react-markdown-preview/markdown.css"

const MDEditor = dynamic(() => import("@uiw/react-md-editor") as Promise<any>, {
  ssr: false,
  loading: () => (
    <div className="w-full min-h-[240px] rounded-md border border-border bg-card flex items-center justify-center px-4 py-6">
      <LoadingSprite compact variant="rabbit" title="Loading editor" subtitle="Rabbit is nibbling through the markdown toolbar." />
    </div>
  ),
}) as React.ComponentType<any>

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
  height?: number
}

const componentRegistry: Record<string, () => Promise<{ default: React.ComponentType<any> }>> = {
  FlipConvergence: () => import("@/components/demos/FlipConvergence"),
  FlipCard: () => import("@/components/demos/FlipCard"),
  BayesianCalculator: () => import("@/components/demos/BayesianCalculator"),
  PMFPDFExplorer: () => import("@/components/demos/PMFPDFExplorer"),
  InteractiveVisualization: () => import("@/components/demos/InteractiveVisualization"),
}

function parseComponentConfig(raw: string): { name: string; props?: any } | null {
  const txt = (raw || "").trim()
  if (!txt) return null
  try {
    const obj = JSON.parse(txt)
    if (obj && typeof obj.name === "string") return { name: obj.name, props: obj.props ?? {} }
  } catch {
    const lines = txt
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
    const map: Record<string, string> = {}
    for (const ln of lines) {
      const m = ln.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/)
      if (m) map[m[1]] = m[2]
    }
    if (map.name) {
      let props: any = {}
      if (map.props) {
        try {
          props = JSON.parse(map.props)
        } catch {
          props = {}
        }
      }
      return { name: map.name, props }
    }
  }
  return null
}

function ComponentSkeleton({ label = "Component" }: { label?: string }) {
  return (
    <div className="rounded-md border border-border bg-muted/30 p-3 text-sm">
      <div className="animate-pulse space-y-2">
        <div className="h-3 w-24 bg-muted rounded" />
        <div className="h-16 w-full bg-muted rounded" />
      </div>
      <span className="sr-only">Loading {label}…</span>
    </div>
  )
}

function EmbedPreview({ code }: { code: string }) {
  const cfg = useMemo(() => parseComponentConfig(code), [code])
  const loader = cfg?.name ? componentRegistry[cfg.name] : undefined
  const LazyComp = React.useMemo(() => (loader ? React.lazy(loader) : null), [loader])

  if (!cfg?.name) {
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 text-destructive p-3 text-xs">
        Invalid component embed. Use {`{"name":"FlipConvergence","props":{}}`}.
      </div>
    )
  }

  if (!loader || !LazyComp) {
    return (
      <div className="rounded-md border border-border bg-card p-3 text-xs">
        Unknown component "{cfg.name}". Available: {Object.keys(componentRegistry).join(", ")}
      </div>
    )
  }

  return (
    <div className="not-prose my-3">
      <React.Suspense fallback={<ComponentSkeleton label={cfg.name} />}>
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <LazyComp {...(cfg.props as any)} />
      </React.Suspense>
    </div>
  )
}

export function MarkdownEditor({
  value,
  onChange,
  disabled = false,
  placeholder,
  className,
  height = 420,
}: MarkdownEditorProps) {
  const { resolvedTheme } = useTheme()
  const [mode, setMode] = useState<"write" | "preview" | "split">("write")

  const previewOptions = useMemo(
    () => ({
      remarkPlugins: [remarkGfm, remarkMath],
      rehypePlugins: [rehypeSanitize, rehypeKatex, rehypeHighlight],
      components: {
        code: ({ inline, className, children, ...props }: any) => {
          const isComponent = typeof className === "string" && className.includes("language-component")
          const value = String(children || "").trim()
          if (isComponent) {
            return <EmbedPreview code={value} />
          }
          if (inline) {
            return (
              <code className={className} {...props}>
                {children}
              </code>
            )
          }
          return (
            <pre className="rounded-md bg-muted/40 p-3 overflow-x-auto border border-border" {...props}>
              <code className={className}>{children}</code>
            </pre>
          )
        },
      },
    }),
    []
  )

  const toolbarCommands = useMemo(() => {
    // Delay requiring until client render to avoid SSR issues
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { commands } = require("@uiw/react-md-editor")

    const calloutCommand: ICommand = {
      name: "callout",
      keyCommand: "callout",
      buttonProps: { "aria-label": "Insert note callout" },
      icon: <span className="text-[11px] font-semibold">Note</span>,
      execute: (_state: unknown, api: { replaceSelection: (value: string) => void }) => {
        const template = [
          "> **Note:** Replace this text with a key takeaway.",
          ">", 
          "> - bullet one",
          "> - bullet two",
          "",
        ].join("\n")
        api.replaceSelection(template)
      },
    }

    const mathBlockCommand: ICommand = {
      name: "math",
      keyCommand: "math",
      buttonProps: { "aria-label": "Insert math block" },
      icon: <span className="text-[11px] font-semibold">Math</span>,
      execute: (_state: unknown, api: { replaceSelection: (value: string) => void }) => {
        api.replaceSelection(["$$", "E = mc^2", "$$", ""].join("\n"))
      },
    }

    const componentCommand: ICommand = {
      name: "component",
      keyCommand: "component",
      buttonProps: { "aria-label": "Insert embedded component" },
      icon: <span className="text-[11px] font-semibold">Embed</span>,
      execute: (_state: unknown, api: { replaceSelection: (value: string) => void }) => {
        const template = [
          "```component",
          '{"name":"FlipConvergence","props":{"trials":800,"batch":40}}',
          "```",
          "",
        ].join("\n")
        api.replaceSelection(template)
      },
    }

    return [
      commands.title,
      commands.bold,
      commands.italic,
      commands.strikethrough,
      commands.hr,
      commands.divider,
      commands.code,
      commands.codeBlock,
      commands.quote,
      commands.divider,
      commands.link,
      commands.image,
      commands.table,
      commands.divider,
      commands.orderedListCommand,
      commands.unorderedListCommand,
      commands.checkedListCommand,
      commands.divider,
      calloutCommand,
      mathBlockCommand,
      componentCommand,
    ] as ICommand[]
  }, [])

  const extraCommands = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { commands } = require("@uiw/react-md-editor")
    return [commands.codeEdit, commands.codeLive, commands.codePreview, commands.fullscreen]
  }, [])

  const themeMode = resolvedTheme === "dark" ? "dark" : "light"
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0
  const characterCount = value.length

  return (
    <div
        data-color-mode={themeMode}
        className={cn(
          "overflow-hidden rounded-[1.25rem] border border-border/70 bg-card/90 shadow-[0_18px_70px_rgba(15,23,42,0.08)] md-editor-dracula",
          className
        )}
    >
      <div className="flex flex-col gap-3 border-b border-border/70 bg-gradient-to-r from-amber-500/10 via-background to-emerald-500/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">Lesson studio</p>
          <p className="text-xs text-muted-foreground">
            Draft in markdown, switch to preview when needed, and only use split view when you actually want both surfaces visible.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1">{wordCount} words</span>
          <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1">{characterCount} chars</span>
          <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1">KaTeX-ready</span>
          <span className="rounded-full border border-border/70 bg-background/80 px-3 py-1">Embeds enabled</span>
        </div>
      </div>
      <div className="space-y-4 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={mode} onValueChange={(next) => setMode(next as "write" | "preview" | "split")}>
            <TabsList className="h-auto gap-1 rounded-2xl border border-border/70 bg-background/80 p-1">
              <TabsTrigger value="write" className="gap-2 rounded-xl px-3 py-2">
                <PencilLine className="h-4 w-4" />
                Write
              </TabsTrigger>
              <TabsTrigger value="preview" className="gap-2 rounded-xl px-3 py-2">
                <Eye className="h-4 w-4" />
                Preview
              </TabsTrigger>
              <TabsTrigger value="split" className="gap-2 rounded-xl px-3 py-2">
                <Columns2 className="h-4 w-4" />
                Split
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-xs text-muted-foreground">
            Use write mode for focus, preview mode for readability, and split mode for final polish.
          </p>
        </div>

        {mode === "write" && (
          <MDEditor
            value={value}
            onChange={(val: string | undefined) => onChange(val || "")}
            height={height}
            preview="edit"
            visibleDragbar={false}
            enableScroll={false}
            commands={toolbarCommands}
            extraCommands={extraCommands}
            textareaProps={{
              placeholder,
              disabled,
              className: "bg-background text-foreground",
            }}
            data-color-mode={themeMode}
            previewOptions={previewOptions}
            className="rounded-[1rem] border border-border/60 bg-transparent"
          />
        )}

        {mode === "preview" && (
          <div className="rounded-[1rem] border border-border/60 bg-background/70 p-3">
            <MarkdownRenderer content={value || "# Start writing\n\nYour lesson preview will appear here."} hideWordStats />
          </div>
        )}

        {mode === "split" && (
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
            <div className="min-w-0 overflow-hidden rounded-[1rem] border border-border/60 bg-background/60">
              <MDEditor
                value={value}
                onChange={(val: string | undefined) => onChange(val || "")}
                height={Math.max(420, height - 40)}
                preview="edit"
                visibleDragbar={false}
                enableScroll={false}
                commands={toolbarCommands}
                extraCommands={extraCommands}
                textareaProps={{
                  placeholder,
                  disabled,
                  className: "bg-background text-foreground",
                }}
                data-color-mode={themeMode}
                previewOptions={previewOptions}
                className="bg-transparent"
              />
            </div>
            <div className="min-w-0 overflow-hidden rounded-[1rem] border border-border/60 bg-background/70 p-3">
              <MarkdownRenderer content={value || "# Start writing\n\nYour lesson preview will appear here."} hideWordStats />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
