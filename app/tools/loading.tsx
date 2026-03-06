import { LoadingSprite } from "@/components/ui/loading-sprite"

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-16">
      <LoadingSprite
        variant="squirrel"
        title="Preparing the workbench"
        subtitle="Squirrel is arranging states, edges, and a tidy simulation desk."
      />
    </div>
  )
}
