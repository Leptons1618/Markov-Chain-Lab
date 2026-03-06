import { LoadingSprite } from "@/components/ui/loading-sprite"

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <LoadingSprite variant="rabbit" title="Setting up the story" subtitle="Rabbit is gathering the warm-up tour." />
    </div>
  )
}
