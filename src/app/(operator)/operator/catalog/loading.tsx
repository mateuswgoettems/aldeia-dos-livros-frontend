import { Skeleton } from '@/components/ui/Skeleton'

export default function CatalogLoading() {
  return (
    <div className="p-8">
      <Skeleton className="h-9 w-48 mb-6" />
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
  )
}
