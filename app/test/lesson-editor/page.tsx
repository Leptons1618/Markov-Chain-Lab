"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { MarkdownEditor } from "@/components/admin/markdown-editor"

const mockLesson = {
  title: "Andrey Markov and the Birth of Memoryless Processes",
  description:
    "Discover how a Russian mathematician's 1906 work on dependent sequences revolutionized probability theory and laid the foundation for modern stochastic processes.",
  content: `# Andrey Markov and the Birth of Memoryless Processes

> "The future is independent of the past, given the present." This seemingly simple statement, first formalized by Andrey Andreyevich Markov in 1906, would become one of the most powerful ideas in mathematics—transforming how we model everything from weather patterns to web page rankings.

## The Man Behind the Theory

Andrey Markov (1856-1922) was a Russian mathematician working at St. Petersburg University during a golden age of Russian mathematics. A student of Pafnuty Chebyshev, Markov was part of a mathematical lineage that also produced Andrey Kolmogorov and Pavel Nekrasov. His work on dependent sequences challenged the prevailing belief that probability theory should focus only on independent random variables.

## What Makes a Process "Markovian"?

A **Markov process** satisfies the **Markov property**: the future state depends only on the present state, not on the path taken to get there. Formally, if we have a sequence of random variables X1, X2, ..., the process is Markovian if P(Xn+1 | Xn, Xn-1, ..., X1) = P(Xn+1 | Xn).

## Why was this groundbreaking?

- It provided a framework for analyzing **dependent** random variables.
- It laid the groundwork for **stochastic processes** used in physics, finance, and computer science.
- It introduced techniques still used today in **Markov chains**, **hidden Markov models**, and **stochastic calculus**.

## The Historical Context: 1906

In 1906, Markov published his seminal paper *Extension of the limit theorems of probability theory to dependent quantities*. It was here that he formalized Markov chains—transitioning from independent sequences to dependent sequences that still behaved predictably over time.

## Try this embedded component

\`\`\`component
{"name":"FlipConvergence","props":{"trials":400,"batch":20}}
\`\`\`

## Markov Property in Action

Given states **A**, **B**, **C**:

- P(B | A) = 0.6
- P(C | A) = 0.4
- P(A | B) = 0.2

The process is Markovian because the probability of the next state depends only on the current state, not on any prior states.
`,
}

export default function LessonEditorTestPage() {
  const [content, setContent] = useState(mockLesson.content)
  const wordCount = useMemo(() => (content.trim() ? content.trim().split(/\s+/).length : 0), [content])
  const charCount = useMemo(() => content.length, [content])

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="lesson-editor-test-page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <CardDescription>Test harness for lesson editor layout</CardDescription>
          <CardTitle>Lesson Editor Layout Sandbox</CardTitle>
        </div>
        <Badge variant="secondary">Test Fixture</Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Information</CardTitle>
              <CardDescription>Static data to avoid network dependencies</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Lesson Title</Label>
                <Input id="title" value={mockLesson.title} readOnly />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={mockLesson.description} readOnly rows={3} />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="lesson-editor-card">
            <CardHeader>
              <CardTitle>Lesson Content</CardTitle>
              <CardDescription>Live preview should stay aligned with the editor</CardDescription>
            </CardHeader>
            <CardContent>
              <MarkdownEditor
                value={content}
                onChange={setContent}
                placeholder="Write lesson content..."
                className="bg-muted/20"
                height={540}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Content Stats</CardTitle>
              <CardDescription>Quick sanity checks</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-sm">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Words</p>
                <p className="text-lg font-semibold">{wordCount}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Characters</p>
                <p className="text-lg font-semibold">{charCount}</p>
              </div>
              <div className="space-y-1 col-span-2">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm font-medium">Mock data</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
