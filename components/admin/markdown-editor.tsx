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

import "@uiw/react-md-editor/dist/markdown-editor.css"
import "@uiw/react-markdown-preview/dist/markdown.css"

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
        textareaProps={{ placeholder, disabled }}
        data-color-mode={themeMode}
        previewOptions={previewOptions}
      />
    </div>
  )
}
