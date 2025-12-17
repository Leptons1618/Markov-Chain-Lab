"use client"

import { useMemo } from "react"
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
    ] as ICommand[]
  }, [])

  const extraCommands = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { commands } = require("@uiw/react-md-editor")
    return [commands.codeEdit, commands.codeLive, commands.codePreview, commands.fullscreen]
  }, [])

  const themeMode = resolvedTheme === "dark" ? "dark" : "light"

  return (
    <div data-color-mode={themeMode} className={cn("rounded-md border border-border bg-card", className)}>
      <MDEditor
        value={value}
        onChange={(val) => onChange(val || "")}
        height={height}
        preview="live"
        visibleDragbar={false}
        enableScroll={false}
        commands={toolbarCommands}
        extraCommands={extraCommands}
        textareaProps={{ placeholder, disabled }}
        data-color-mode={themeMode}
        previewOptions={previewOptions}
      />
    </div>
  )
}
