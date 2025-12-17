"use client"

import React, { useMemo } from "react"
import dynamic from "next/dynamic"
import { useTheme } from "next-themes"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import rehypeHighlight from "rehype-highlight"
import rehypeKatex from "rehype-katex"
import rehypeSanitize from "rehype-sanitize"
import { cn } from "@/lib/utils"
import type { ICommand } from "@uiw/react-md-editor"

import "@uiw/react-md-editor/markdown-editor.css"
import "@uiw/react-markdown-preview/markdown.css"

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => (
    <div className="w-full min-h-[240px] rounded-md border border-border bg-card flex items-center justify-center text-sm text-muted-foreground">
      Loading editor...
    </div>
  ),
})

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
      execute: (_state, api) => {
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
      execute: (_state, api) => {
        api.replaceSelection(["$$", "E = mc^2", "$$", ""].join("\n"))
      },
    }

    const componentCommand: ICommand = {
      name: "component",
      keyCommand: "component",
      buttonProps: { "aria-label": "Insert embedded component" },
      icon: <span className="text-[11px] font-semibold">Embed</span>,
      execute: (_state, api) => {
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

  return (
    <div
        data-color-mode={themeMode}
        className={cn(
          "rounded-lg border border-border/70 bg-card/80 shadow-sm overflow-hidden md-editor-dracula",
          className
        )}
    >
      <MDEditor
        value={value}
        onChange={(val) => onChange(val || "")}
        height={height}
        preview="live"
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
  )
}
