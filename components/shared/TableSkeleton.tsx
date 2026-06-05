import { Skeleton } from "@/components/ui/skeleton"

interface TableSkeletonProps {
  rows?: number
  columns?: number
}

export function TableSkeleton({ rows = 5, columns = 4 }: TableSkeletonProps) {
  return (
    <div className="w-full space-y-4 py-4">
      {/* Search/Header Actions Area Skeleton */}
      <div className="flex items-center justify-between pb-2">
        <Skeleton className="h-9 w-64 rounded-md" />
        <Skeleton className="h-9 w-32 rounded-md" />
      </div>

      {/* Table Head Skeleton */}
      <div className="border rounded-md bg-card overflow-hidden">
        <div className="border-b bg-muted/50 px-4 py-3 flex gap-4">
          {Array.from({ length: columns }).map((_, idx) => (
            <Skeleton key={`head-col-${idx}`} className="h-4 flex-1 rounded-sm" />
          ))}
        </div>

        {/* Table Rows Skeletons */}
        <div className="divide-y px-4">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div key={`row-${rIdx}`} className="py-4 flex gap-4 items-center">
              {Array.from({ length: columns }).map((_, cIdx) => (
                <Skeleton key={`col-${rIdx}-${cIdx}`} className="h-4 flex-1 rounded-sm" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
