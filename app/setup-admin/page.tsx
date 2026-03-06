import { MainNav } from "@/components/main-nav"
import { AdminSetupGuide } from "@/components/admin/admin-setup-guide"

export default function SetupAdminPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.10),transparent_28%),linear-gradient(180deg,var(--background),color-mix(in_oklch,var(--background)_84%,var(--primary)_16%))]">
      <MainNav currentPath="/setup-admin" />
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <AdminSetupGuide title="First Admin Setup" description="Use this public bootstrap page to promote the very first administrator before entering the protected control room." />
      </main>
    </div>
  )
}