import { LoadingSprite } from "@/components/ui/loading-sprite"

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <LoadingSprite variant="squirrel" title="Collecting examples" subtitle="Squirrel is arranging the next set of case studies." />
    </div>
  )
}
