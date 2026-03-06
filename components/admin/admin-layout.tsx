"use client"

import { ReactNode, useState, useEffect } from "react"
import type { RealtimeChannel } from "@supabase/supabase-js"
import { LayoutDashboard, Users, HelpCircle, Sparkles } from "lucide-react"
import { useAuth } from "@/components/auth/auth-provider"
import { usePathname, useRouter } from "next/navigation"
import { DeleteAccountDialog } from "@/components/auth/delete-account-dialog"
import { MainNav } from "@/components/main-nav"

interface AdminLayoutProps {
  children: ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  useEffect(() => {
    if (!user) {
      return
    }

    try {
      sessionStorage.setItem(
        `adminStatusCache_${user.id}`,
        JSON.stringify({
          isAdmin: true,
          timestamp: Date.now(),
        }),
      )
    } catch {
      // Ignore sessionStorage errors.
    }
  }, [user])

  useEffect(() => {
    if (!user) {
      return
    }

    let channel: RealtimeChannel | null = null

    import('@/lib/supabase/client').then(({ createClient }) => {
      const supabase = createClient()

      channel = supabase
        .channel(`admin-status:${user.id}`, {
          config: {
            broadcast: { self: true },
          },
        })
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'admin_users',
            filter: `user_id=eq.${user.id}`,
          },
          (payload) => {
            if (payload.eventType === 'DELETE') {
              try {
                sessionStorage.removeItem(`adminStatusCache_${user.id}`)
              } catch {
                // Ignore sessionStorage errors.
              }

              router.replace('/learn')
              router.refresh()
            }
          }
        )
        .subscribe()
    }).catch((error) => {
      console.error('Failed to set up Realtime subscription:', error)
    })

    return () => {
      if (channel) {
        import('@/lib/supabase/client').then(({ createClient }) => {
          const supabase = createClient()
          supabase.removeChannel(channel!)
        }).catch(() => {
          // Ignore cleanup errors
        })
      }
    }
  }, [router, user])

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/courses", label: "Courses" },
    { href: "/admin/practice-questions", label: "Practice Questions", icon: HelpCircle },
    { href: "/admin/examples", label: "Examples", icon: Sparkles },
    { href: "/admin/identity", label: "Identity", icon: Users },
  ]

  return (
    <div className="min-h-screen bg-background">
      <MainNav currentPath={pathname} isAdmin={true} adminNavItems={navItems} />
      <div className="min-h-[calc(100vh-4rem)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </div>
      
      <DeleteAccountDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} />
    </div>
  )
}
