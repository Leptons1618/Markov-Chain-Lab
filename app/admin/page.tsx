import Link from "next/link"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Compass, HelpCircle, Plus, ShieldCheck, Sparkles, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { getCurrentAdmin } from "@/lib/admin-auth"
import { getStore } from "@/lib/server/lms-store"
import { createServiceClient } from "@/lib/supabase/service"

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
}

export default async function AdminPage() {
  const adminUser = await getCurrentAdmin()
  if (!adminUser) {
    redirect("/learn")
  }

  const store = getStore()
  const serviceClient = createServiceClient()

  const [practiceQuestionsResult, examplesResult, adminUsersResult] = await Promise.all([
    serviceClient.from("practice_questions").select("id, status"),
    serviceClient.from("examples").select("id, status"),
    serviceClient.from("admin_users").select("user_id"),
  ])

  const practiceQuestions = practiceQuestionsResult.data ?? []
  const examples = examplesResult.data ?? []
  const adminUsers = adminUsersResult.data ?? []

  const recentLessons = [...store.lessons]
    .sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime())
    .slice(0, 6)

  const publishedCourses = store.courses.filter((course) => course.status === "published").length
  const publishedLessons = store.lessons.filter((lesson) => lesson.status === "published").length
  const publishedQuestions = practiceQuestions.filter((question) => question.status === "published").length
  const publishedExamples = examples.filter((example) => example.status === "published").length

  const statCards = [
    {
      href: "/admin/courses",
      label: "Courses",
      value: store.courses.length,
      detail: `${publishedCourses} published`,
      icon: BookOpen,
    },
    {
      href: "/admin/courses",
      label: "Lessons",
      value: store.lessons.length,
      detail: `${publishedLessons} published`,
      icon: Compass,
    },
    {
      href: "/admin/practice-questions",
      label: "Practice sets",
      value: practiceQuestions.length,
      detail: `${publishedQuestions} published`,
      icon: HelpCircle,
    },
    {
      href: "/admin/examples",
      label: "Examples",
      value: examples.length,
      detail: `${publishedExamples} published`,
      icon: Sparkles,
    },
    {
      href: "/admin/identity",
      label: "Admins",
      value: adminUsers.length,
      detail: `Signed in as ${adminUser.email}`,
      icon: ShieldCheck,
    },
  ]

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-border/60 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.12),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent)] p-6 shadow-[0_24px_90px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-3">
            <Badge variant="secondary" className="rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.18em]">
              Admin Control Room
            </Badge>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Content operations without the empty-state lag.</h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
                Review publishing coverage, jump straight into lesson maintenance, and manage privileged access from a dashboard that loads with the data already in place.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/admin/courses/new">
                <Plus className="mr-2 h-4 w-4" />
                New course
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/identity">
                <Users className="mr-2 h-4 w-4" />
                Manage access
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Link key={card.label} href={card.href}>
              <Card className="h-full border-border/60 bg-card/85 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                <CardContent className="flex h-full flex-col justify-between p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-muted-foreground">{card.label}</p>
                      <p className="mt-2 text-3xl font-semibold tracking-tight">{card.value}</p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <p className="mt-4 text-xs leading-5 text-muted-foreground">{card.detail}</p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
        <Card className="border-border/60 bg-card/85">
          <CardHeader>
            <CardTitle>Recent lesson updates</CardTitle>
            <CardDescription>The latest content changes across the curriculum.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentLessons.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border/60 px-4 py-10 text-center text-sm text-muted-foreground">
                No lessons exist yet. Create your first course to start building the curriculum.
              </div>
            ) : (
              <div className="space-y-3">
                {recentLessons.map((lesson) => {
                  const course = store.courses.find((item) => item.id === lesson.courseId)
                  return (
                    <div key={lesson.id} className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-background/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-foreground">{lesson.title}</p>
                          <Badge variant={lesson.status === "published" ? "default" : "secondary"}>{lesson.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{course?.title || "Unassigned course"}</p>
                        <p className="text-xs text-muted-foreground">
                          Updated {formatDate(lesson.updatedAt)} at {formatTime(lesson.updatedAt)}
                        </p>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/courses/${lesson.courseId}/lessons/${lesson.id}`}>Open editor</Link>
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card/85">
          <CardHeader>
            <CardTitle>Publishing health</CardTitle>
            <CardDescription>Quick checks to keep the learning experience coherent.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Curriculum coverage</p>
              <p className="mt-2 text-2xl font-semibold">{publishedLessons}/{store.lessons.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Lessons currently published and visible to learners.</p>
            </div>
            <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Practice readiness</p>
              <p className="mt-2 text-2xl font-semibold">{publishedQuestions}/{practiceQuestions.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Practice questions available to support the current lesson inventory.</p>
            </div>
            <div className="rounded-2xl border border-border/50 bg-background/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Example library</p>
              <p className="mt-2 text-2xl font-semibold">{publishedExamples}/{examples.length}</p>
              <p className="mt-1 text-sm text-muted-foreground">Published worked examples ready for the learning flow and tools workbench.</p>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
