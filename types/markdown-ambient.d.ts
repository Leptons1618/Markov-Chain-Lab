// Ambient module declarations to keep TS happy before deps are installed.
// These will be superseded by real types once packages are installed.
declare module "react-markdown" {
  const ReactMarkdown: any
  export default ReactMarkdown
}

declare module "remark-gfm" {
  const gfm: any
  export default gfm
}

declare module "rehype-sanitize" {
  const sanitize: any
  export default sanitize
}

declare module "@uiw/react-md-editor" {
  import * as React from "react"

  export interface ICommand {
    name?: string
    keyCommand?: string
    buttonProps?: Record<string, unknown>
    icon?: React.ReactNode
    execute?: (state: unknown, api: { replaceSelection: (value: string) => void }) => void
  }

  const MDEditor: React.ComponentType<any>

  export const commands: Record<string, any>
  export default MDEditor
}

declare module "@uiw/react-markdown-preview/markdown.css"
declare module "@uiw/react-md-editor/markdown-editor.css"
