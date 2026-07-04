import { Skeleton } from '@/components/ui/Skeleton'

export default function MyAreaLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Skeleton className="h-9 w-48 mb-8" />
      <div className="grid lg:grid-cols-3 gap-8">
        <Skeleton className="h-64 rounded-2xl" />
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-6 w-40 mb-4" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
