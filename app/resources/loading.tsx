import { LoadingSprite } from "@/components/ui/loading-sprite"

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <LoadingSprite variant="badger" title="Opening the library" subtitle="Badger is pulling the right references off the shelf." />
    </div>
  )
}
