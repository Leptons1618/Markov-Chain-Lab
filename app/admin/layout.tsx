import { AdminLayout } from "@/components/admin/admin-layout"
import { getCurrentAdmin } from "@/lib/admin-auth"
import { redirect } from "next/navigation"

export default async function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  const adminUser = await getCurrentAdmin()

  if (!adminUser) {
    redirect("/learn")
  }

  return <AdminLayout>{children}</AdminLayout>
}
