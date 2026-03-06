"use client"

import type React from "react"

import { useState, useEffect, useRef, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Save, Eye, Copy, Loader2, Upload } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { fetchLesson, type Lesson } from "@/lib/lms"
import { MarkdownEditor } from "@/components/admin/markdown-editor"
import { LoadingSprite } from "@/components/ui/loading-sprite"

const AUTOSAVE_DELAY_MS = 1200

export default function LessonEditorPage() {
  const params = useParams()
  const courseId = params.courseId as string
  const lessonId = params.lessonId as string

  const [lessonData, setLessonData] = useState<Lesson | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle")
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [importingMarkdown, setImportingMarkdown] = useState(false)
  const markdownFileInputRef = useRef<HTMLInputElement>(null)
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastSavedSnapshot = useRef<string | null>(null)

  const buildSnapshot = (data: Lesson) =>
    JSON.stringify({
      title: data.title,
      description: data.description,
      content: data.content,
    })

  const persistLesson = async (dataToSave: Lesson, { isAuto }: { isAuto: boolean }) => {
    const snapshot = buildSnapshot(dataToSave)

    if (snapshot === lastSavedSnapshot.current) {
      setSaveStatus("idle")
      return
    }

    if (isAuto) {
      setSaveStatus("saving")
    } else {
      setIsSaving(true)
      setSaveStatus("saving")
    }

    try {
      const response = await fetch(`/api/admin/lessons/${lessonId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: dataToSave.title,
          description: dataToSave.description,
          content: dataToSave.content,
          status: dataToSave.status,
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        const updatedLesson: Lesson = result.data ?? dataToSave
        setLessonData(updatedLesson)
        lastSavedSnapshot.current = buildSnapshot(updatedLesson)
        setSaveStatus("saved")
        setTimeout(() => setSaveStatus("idle"), 2000)
      } else {
        setError(result?.error || "Failed to save lesson")
        setSaveStatus("idle")
      }
    } catch (error) {
      console.error("Failed to save lesson:", error)
      setError("Failed to save lesson. Please try again.")
      setSaveStatus("idle")
    } finally {
      if (isAuto) {
        autoSaveTimer.current = null
      } else {
        setIsSaving(false)
      }
    }
  }

  const scheduleAutoSave = (updatedLesson: Lesson) => {
    if (!autoSaveEnabled) return

    const snapshot = buildSnapshot(updatedLesson)
    if (snapshot === lastSavedSnapshot.current) {
      setSaveStatus("idle")
      return
    }

    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    autoSaveTimer.current = setTimeout(() => {
      void persistLesson(updatedLesson, { isAuto: true })
    }, AUTOSAVE_DELAY_MS)
  }

  const contentText = lessonData?.content || ""
  const wordCount = useMemo(() => {
    if (!contentText.trim()) return 0
    return contentText.trim().split(/\s+/).length
  }, [contentText])
  const characterCount = useMemo(() => contentText.length, [contentText])
  const readingMinutes = Math.max(1, Math.round(wordCount / 200))

  // Fetch lesson data
  useEffect(() => {
    const loadLesson = async () => {
      setLoading(true)
      try {
        const lesson = await fetchLesson(lessonId)
        if (lesson) {
          setLessonData(lesson)
          lastSavedSnapshot.current = buildSnapshot(lesson)
        } else {
          setError("Lesson not found")
        }
      } catch (error) {
        console.error("Failed to load lesson:", error)
        setError("Failed to load lesson")
      } finally {
        setLoading(false)
      }
    }
    
    if (lessonId) {
      loadLesson()
    }
  }, [lessonId])

  useEffect(() => {
    if (!autoSaveEnabled && autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current)
      autoSaveTimer.current = null
    }
  }, [autoSaveEnabled])

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current)
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!lessonData) return
    
    const { name, value } = e.target
    setError("")
    setLessonData((prev) => {
      if (!prev) return prev
      const updated = {
        ...prev,
        [name]: value,
      }
      scheduleAutoSave(updated)
      return updated
    })
  }

  const handleContentChange = (value: string) => {
    if (!lessonData) return

    setError("")
    setLessonData((prev) => {
      if (!prev) return prev
      const updated = {
        ...prev,
        content: value,
      }
      scheduleAutoSave(updated)
      return updated
    })
  }

  const handleImportMarkdown = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !lessonData) return

    setImportingMarkdown(true)
    try {
      const fileContent = await file.text()
      const updatedLesson = {
        ...lessonData,
        content: fileContent,
      }
      setLessonData(updatedLesson)
      scheduleAutoSave(updatedLesson)
      alert("Markdown content imported successfully!")
    } catch (error) {
      console.error("Import error:", error)
      alert("Failed to import markdown file")
    } finally {
      setImportingMarkdown(false)
      if (markdownFileInputRef.current) {
        markdownFileInputRef.current.value = ""
      }
    }
  }

  const handleSave = async () => {
    if (!lessonData) return
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current)
      autoSaveTimer.current = null
    }

    await persistLesson(lessonData, { isAuto: false })
  }

  const handleStatusToggle = async () => {
    if (!lessonData) return
    
    const newStatus = lessonData.status === "published" ? "draft" : "published"
    
    try {
      const response = await fetch(`/api/admin/lessons/${lessonId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: newStatus,
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        setLessonData(result.data)
        lastSavedSnapshot.current = buildSnapshot(result.data)
      } else {
        setError(result.error || "Failed to update lesson status")
      }
    } catch (error) {
      console.error("Failed to update lesson status:", error)
      setError("Failed to update lesson status. Please try again.")
    }
  }

  return (
    <div className="space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSprite
              variant="rabbit"
              title="Loading lesson studio"
              subtitle="Rabbit is gathering the lesson draft, notes, and preview tools."
            />
          </div>
        ) : error ? (
          <Card className="p-8 text-center">
            <p className="text-destructive">{error}</p>
            <Link href={`/admin/courses/${courseId}`} className="mt-4 inline-block">
              <Button variant="outline" className="cursor-pointer bg-transparent">
                Back to Course
              </Button>
            </Link>
          </Card>
        ) : lessonData ? (
          <>
            <section className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-[linear-gradient(135deg,rgba(245,158,11,0.1),transparent_38%),linear-gradient(180deg,color-mix(in_oklch,var(--background)_76%,white_24%),color-mix(in_oklch,var(--background)_92%,var(--card)_8%))] p-5 shadow-[0_22px_80px_rgba(15,23,42,0.08)]">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">Lesson studio</Badge>
                    <Badge variant={lessonData.status === "published" ? "default" : "secondary"}>
                      {lessonData.status}
                    </Badge>
                  </div>
                  <div>
                    <h1 className="break-words text-3xl font-bold tracking-tight">{lessonData.title}</h1>
                    <p className="mt-2 max-w-3xl break-words text-sm leading-6 text-muted-foreground">
                      Shape lesson metadata, write the markdown narrative, and keep publishing controls visible without burying the editor under collapsible panels.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 xl:justify-end">
                  <Link href={`/admin/preview/${courseId}/${lessonId}`}>
                    <Button variant="outline" className="cursor-pointer bg-background/80">
                      <Eye className="mr-2 h-4 w-4" />
                      Preview
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    className="cursor-pointer bg-background/80"
                    onClick={handleStatusToggle}
                    disabled={isSaving}
                  >
                    {lessonData.status === "published" ? "Unpublish" : "Publish"}
                  </Button>
                  <Button onClick={handleSave} disabled={isSaving} className="cursor-pointer">
                    <Save className="mr-2 h-4 w-4" />
                    {isSaving ? "Saving..." : "Save now"}
                  </Button>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Words</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{wordCount}</p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Read time</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">~{readingMinutes} min</p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Autosave</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{autoSaveEnabled ? "Enabled" : "Manual only"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {saveStatus === "saving" ? "Saving in progress" : saveStatus === "saved" ? "Latest changes saved" : "Waits until you pause typing"}
                  </p>
                </div>
                <div className="rounded-2xl border border-border/60 bg-background/80 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Created</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{new Date(lessonData.createdAt).toLocaleDateString()}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Characters: {characterCount}</p>
                </div>
              </div>
            </section>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.9fr)]">
            <div className="space-y-6">
              <Card className="border-border/70 shadow-sm">
                <CardHeader>
                  <CardTitle>Lesson foundations</CardTitle>
                  <CardDescription>Keep the title, summary, and publishing intent clear before editing the full lesson body.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {error && (
                    <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                      <p className="text-sm text-destructive">{error}</p>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="title">Lesson Title</Label>
                    <Input
                      id="title"
                      name="title"
                      value={lessonData.title}
                      onChange={handleChange}
                      disabled={isSaving}
                      className="cursor-text"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={lessonData.description}
                      onChange={handleChange}
                      rows={2}
                      disabled={isSaving}
                      className="cursor-text"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70 shadow-sm">
                <CardHeader>
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <CardTitle>Lesson content</CardTitle>
                      <CardDescription>Write in markdown with live preview, callouts, equations, and embeddable interactive demos.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        ref={markdownFileInputRef}
                        type="file"
                        accept=".md,.markdown,.txt"
                        onChange={handleImportMarkdown}
                        disabled={importingMarkdown || isSaving}
                        className="hidden"
                        id="markdown-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => markdownFileInputRef.current?.click()}
                        disabled={importingMarkdown || isSaving}
                        className="cursor-pointer bg-transparent"
                      >
                        {importingMarkdown ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Importing...
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            Import Markdown
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <MarkdownEditor
                    value={lessonData.content}
                    onChange={handleContentChange}
                    disabled={isSaving}
                    placeholder="Write your lesson content in Markdown..."
                    className="bg-muted/20"
                    height={560}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
              <Card className="border-border/70 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Publishing controls</CardTitle>
                  <CardDescription>Keep the lesson state, autosave behavior, and share actions in one place.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Status</p>
                      <Badge variant={lessonData.status === "published" ? "default" : "secondary"}>
                        {lessonData.status}
                      </Badge>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="cursor-pointer bg-transparent"
                      onClick={handleStatusToggle}
                      disabled={isSaving}
                    >
                      {lessonData.status === "published" ? "Unpublish" : "Publish"}
                    </Button>
                  </div>

                  <div className="rounded-2xl border border-border/60 bg-muted/30 p-4">
                    <label className="flex items-center justify-between gap-3 text-sm font-medium">
                      <span>Autosave</span>
                      <input
                        type="checkbox"
                        id="autosave"
                        checked={autoSaveEnabled}
                        onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                        disabled={isSaving}
                        className="cursor-pointer"
                      />
                    </label>
                    <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      {saveStatus === "saving" && <Loader2 className="h-3 w-3 animate-spin" />}
                      <span>
                        {saveStatus === "saving"
                          ? "Saving…"
                          : saveStatus === "saved"
                            ? "Saved"
                            : autoSaveEnabled
                              ? "Saves after you pause typing"
                              : "Manual save only"}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-2 text-sm">
                    <Link href={`/learn/${lessonId}`}>
                      <Button variant="outline" className="w-full justify-start cursor-pointer bg-transparent">
                        <Eye className="mr-2 h-4 w-4" />
                        Open learner view
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      className="w-full justify-start cursor-pointer bg-transparent"
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/learn/${lessonId}`)
                        alert("Link copied to clipboard!")
                      }}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy lesson link
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/70 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Editing guidance</CardTitle>
                  <CardDescription>Keep the lesson concise, previewable, and easy to scan.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <p>Lead with one clear concept, then use short sections, callouts, and one worked example per idea.</p>
                  <p>Math blocks, solution sections, and interactive embeds are supported directly from the toolbar.</p>
                  <p>Use preview before publishing to catch heading order, overflow, and code formatting issues.</p>
                </CardContent>
              </Card>
            </div>
          </div>
          </>
        ) : null}
    </div>
  )
}
