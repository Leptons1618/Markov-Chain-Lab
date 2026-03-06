import { LoadingSprite } from "@/components/ui/loading-sprite"

export default function AdminLoading() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <LoadingSprite variant="badger" title="Preparing the control room" subtitle="Badger is lining up the ledgers and permission checks." />
    </div>
  )
}