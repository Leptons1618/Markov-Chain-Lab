import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ArrowRight,
  BookMarked,
  BrainCircuit,
  Compass,
  Github,
  GraduationCap,
  LineChart,
  Mail,
  Orbit,
  Sparkles,
  Telescope,
} from "lucide-react"
import Link from "next/link"
import { MainNav } from "@/components/main-nav"
import { Logo } from "@/components/logo"

const principles = [
  {
    title: "See the chain move",
    description: "Probability becomes intuitive when transitions, steady state, and simulations update in front of you instead of hiding inside equations.",
    icon: Orbit,
  },
  {
    title: "Learn in short loops",
    description: "Lessons, practice, and tools are designed to hand off to each other so a concept can be read, tested, and manipulated in one session.",
    icon: Compass,
  },
  {
    title: "Keep rigor visible",
    description: "The platform does not flatten the math. It surfaces structure, notation, and model behavior without making the experience feel sterile.",
    icon: BrainCircuit,
  },
]

const highlights = [
  "Interactive workbench with build, simulate, analyze, and grammar flows",
  "Guided learning paths paired with practice prompts and worked examples",
  "Per-user settings synced through Supabase for a consistent cross-device workspace",
  "Server-first admin tooling for safer content operations and platform stewardship",
]

const timeline = [
  {
    label: "Start with intuition",
    text: "Use the learning track to build the mental model before diving into notation-heavy problems.",
  },
  {
    label: "Test the model",
    text: "Move into the tools workbench to edit states, simulate behavior, and inspect what changes when a transition shifts.",
  },
  {
    label: "Close the loop",
    text: "Practice questions and examples turn the experiment back into retained understanding.",
  },
]

const stack = [
  { name: "Next.js 15", value: "App Router, server-first routes" },
  { name: "TypeScript", value: "Shared types across UI and domain logic" },
  { name: "Supabase", value: "Auth, progress, settings, and admin policy data" },
  { name: "Tailwind + Radix", value: "Composable UI with fast visual iteration" },
]

export default function AboutPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.14),transparent_22%),radial-gradient(circle_at_80%_18%,rgba(16,185,129,0.14),transparent_20%),linear-gradient(180deg,var(--background),color-mix(in_oklch,var(--background)_86%,var(--primary)_14%))]">
      <MainNav currentPath="/about" />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <section className="grid gap-8 overflow-hidden rounded-[2rem] border border-border/60 bg-card/70 p-6 shadow-[0_30px_120px_rgba(15,23,42,0.14)] backdrop-blur sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:p-10">
          <div className="min-w-0 space-y-6">
            <Badge className="border-amber-500/30 bg-amber-500/10 px-3 py-1 text-amber-700 dark:text-amber-300" variant="outline">
              <Sparkles className="mr-2 h-3.5 w-3.5" />
              Math that behaves like a living system
            </Badge>
            <div className="space-y-4">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-[2rem] border border-white/40 bg-background/90 p-4 shadow-[0_18px_60px_rgba(245,158,11,0.18)] sm:h-36 sm:w-36">
                  <Logo variant="full" showText={false} className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted-foreground">About the lab</p>
                  <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                    MarkovLearn turns abstract probability into a workspace you can actually feel.
                  </h1>
                </div>
              </div>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                The project was built to make Markov chains less like a chapter to survive and more like a system to explore. Lessons, simulations, validation tools, and guided practice all sit in one loop so insight arrives faster.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link href="/learn">
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2 bg-background/70">
                <Link href="/tools">
                  Open Workbench
                  <Orbit className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {highlights.map((item) => (
                <div key={item} className="rounded-2xl border border-border/60 bg-background/75 px-4 py-3 text-sm leading-6 text-muted-foreground shadow-sm">
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="grid min-w-0 gap-4 rounded-[1.75rem] bg-[linear-gradient(180deg,rgba(245,158,11,0.12),rgba(16,185,129,0.08))] p-4 sm:p-5">
            <Card className="border-white/30 bg-background/80 shadow-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Telescope className="h-5 w-5 text-amber-600" />
                  What this lab optimizes for
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>Short feedback loops, visible state transitions, and enough rigor that the intuition still holds under formal analysis.</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-amber-500/10 p-3 text-center">
                    <p className="text-2xl font-semibold text-foreground">3</p>
                    <p className="text-xs uppercase tracking-[0.18em]">Core modes</p>
                  </div>
                  <div className="rounded-xl bg-emerald-500/10 p-3 text-center">
                    <p className="text-2xl font-semibold text-foreground">1</p>
                    <p className="text-xs uppercase tracking-[0.18em]">Connected flow</p>
                  </div>
                  <div className="rounded-xl bg-cyan-500/10 p-3 text-center">
                    <p className="text-2xl font-semibold text-foreground">∞</p>
                    <p className="text-xs uppercase tracking-[0.18em]">Experiments</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/30 bg-background/80 shadow-none">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <LineChart className="h-5 w-5 text-emerald-600" />
                  Learning loop
                </CardTitle>
                <CardDescription>Read, manipulate, test, repeat.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {timeline.map((item, index) => (
                  <div key={item.label} className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {index + 1}
                    </div>
                    <div className="space-y-1">
                      <p className="font-medium text-foreground">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.text}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          {principles.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="border-border/60 bg-card/80 shadow-sm">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle className="pt-3">{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">{description}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-border/60 bg-card/85 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                Product surface
              </CardTitle>
              <CardDescription>The platform is organized so theory and experimentation reinforce each other.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-border/60 bg-background/70 p-4">
                <p className="mb-2 flex items-center gap-2 font-medium text-foreground"><BookMarked className="h-4 w-4 text-amber-600" /> Learn</p>
                <p className="text-sm leading-6 text-muted-foreground">Guided explanations, progress cues, and lesson sequencing that reduce context switching.</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-4">
                <p className="mb-2 flex items-center gap-2 font-medium text-foreground"><Orbit className="h-4 w-4 text-emerald-600" /> Tools</p>
                <p className="text-sm leading-6 text-muted-foreground">A modular workbench for building chains, running simulations, validating grammar, and comparing outcomes.</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-4">
                <p className="mb-2 flex items-center gap-2 font-medium text-foreground"><LineChart className="h-4 w-4 text-cyan-600" /> Practice</p>
                <p className="text-sm leading-6 text-muted-foreground">Questions that expose common misunderstandings and force a prediction before the answer appears.</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-4">
                <p className="mb-2 flex items-center gap-2 font-medium text-foreground"><Telescope className="h-4 w-4 text-violet-600" /> Examples</p>
                <p className="text-sm leading-6 text-muted-foreground">Real examples that connect the theory to ranking, weather, queues, language, and other systems that evolve over time.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/85 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Technical footing
              </CardTitle>
              <CardDescription>Modern infrastructure, but the implementation serves pedagogy first.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {stack.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-4 rounded-2xl border border-border/60 bg-background/70 px-4 py-3">
                  <div>
                    <p className="font-medium text-foreground">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.value}</p>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="border-border/60 bg-card/85 shadow-sm">
            <CardHeader>
              <CardTitle>Why the new identity</CardTitle>
              <CardDescription>The refreshed mark mixes chain motion, a lab badge, and a sunrise palette instead of another cold systems diagram.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
              <p>The brand now leans warmer and more human. It keeps the circular transition motif, but frames it like an observatory emblem so the product feels exploratory rather than institutional.</p>
              <p>That visual direction matches the product itself: analytical, but not dry; precise, but still inviting to learners who are seeing stochastic systems for the first time.</p>
            </CardContent>
          </Card>

          <Card className="border-border/60 bg-card/85 shadow-sm">
            <CardHeader>
              <CardTitle>Contact and source</CardTitle>
              <CardDescription>Questions, feedback, and collaboration are all welcome.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button asChild variant="outline" className="gap-2 bg-background/70">
                <Link href="mailto:anishgiri163@gmail.com">
                  <Mail className="h-4 w-4" />
                  Contact
                </Link>
              </Button>
              <Button asChild variant="outline" className="gap-2 bg-background/70">
                <Link href="https://github.com/Leptons1618/Markov-Chain-Lab" target="_blank" rel="noreferrer">
                  <Github className="h-4 w-4" />
                  View Source
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
