"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, Copy, AlertCircle, Info, ExternalLink, ShieldCheck } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"

interface AdminSetupGuideProps {
  title?: string
  description?: string
}

export function AdminSetupGuide({
  title = "Admin Setup Guide",
  description = "Grant the first administrator without weakening the protected admin workspace.",
}: AdminSetupGuideProps) {
  const { user } = useAuth()
  const [email, setEmail] = useState("")
  const [copied, setCopied] = useState(false)

  const sqlQuery = `INSERT INTO admin_users (user_id, email)
SELECT id, email
FROM auth.users
WHERE email = '${email || "user-email@example.com"}'
ON CONFLICT (user_id) DO NOTHING;`

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const selfAddSql = user
    ? `INSERT INTO admin_users (user_id, email)
VALUES ('${user.id}', '${user.email}')
ON CONFLICT (user_id) DO NOTHING;`
    : null

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <section className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          <ShieldCheck className="h-3.5 w-3.5" />
          Bootstrap admin access
        </div>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>
        </div>
      </section>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          Admin privileges are managed through the <code className="rounded bg-muted px-1 py-0.5 text-sm">admin_users</code> table in Supabase.
          Users must sign up first, then you can promote them with the SQL below.
        </AlertDescription>
      </Alert>

      {user && (
        <Card>
          <CardHeader>
            <CardTitle>Your current account</CardTitle>
            <CardDescription>Useful if you want to bootstrap admin access for yourself.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Email</Label>
              <p className="mt-1 rounded bg-muted p-2 font-mono text-sm">{user.email}</p>
            </div>
            <div>
              <Label>User ID</Label>
              <p className="mt-1 break-all rounded bg-muted p-2 font-mono text-sm">{user.id}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-emerald-600" />
            Method 1: SQL Editor
          </CardTitle>
          <CardDescription>The fastest and most reliable bootstrap path.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Email address</Label>
            <div className="flex gap-2">
              <Input
                id="admin-email"
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="flex-1"
              />
              <Button onClick={() => handleCopy(sqlQuery)} variant="outline">
                {copied ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy SQL
                  </>
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Enter the email of the user you want to promote.</p>
          </div>

          <div className="space-y-2">
            <Label>SQL query</Label>
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-sm"><code>{sqlQuery}</code></pre>
          </div>

          <ol className="ml-4 list-decimal space-y-1 text-sm text-muted-foreground">
            <li>Open your Supabase project dashboard.</li>
            <li>Go to <strong>SQL Editor</strong>.</li>
            <li>Paste the query above and run it.</li>
            <li>Sign out and back in for the new admin session to be recognized.</li>
          </ol>

          <Button variant="outline" onClick={() => window.open("https://supabase.com/dashboard", "_blank")} className="w-full">
            <ExternalLink className="mr-2 h-4 w-4" />
            Open Supabase Dashboard
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Method 2: Table Editor</CardTitle>
          <CardDescription>Useful if you prefer a visual workflow over raw SQL.</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="ml-4 list-decimal space-y-2 text-sm text-muted-foreground">
            <li>Find the user in <strong>Authentication → Users</strong>.</li>
            <li>Copy the user’s UUID.</li>
            <li>Open <strong>Table Editor → admin_users</strong>.</li>
            <li>Insert a row with the UUID and email address.</li>
            <li>Save the row and have the user refresh their session.</li>
          </ol>
        </CardContent>
      </Card>

      {selfAddSql && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle>Quick add yourself</CardTitle>
            <CardDescription>Use this if you are bootstrapping the very first admin account.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <pre className="overflow-x-auto rounded-lg border border-border bg-background p-4 text-sm"><code>{selfAddSql}</code></pre>
            <Button onClick={() => handleCopy(selfAddSql)} variant="outline">
              <Copy className="mr-2 h-4 w-4" />
              Copy self-bootstrap SQL
            </Button>
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                After running this SQL, sign out and sign back in so the server-gated admin routes pick up your new role.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}
    </div>
  )
}