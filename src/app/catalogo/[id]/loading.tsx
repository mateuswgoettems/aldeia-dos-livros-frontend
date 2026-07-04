import { Skeleton } from '@/components/ui/Skeleton'

export default function BookDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Skeleton className="h-4 w-36 mb-8" />
      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-1">
          <Skeleton className="aspect-[3/4] w-full rounded-2xl" />
          <Skeleton className="h-16 w-full mt-4 rounded-xl" />
        </div>
        <div className="lg:col-span-2">
          <Skeleton className="h-5 w-24 mb-4 rounded-full" />
          <Skeleton className="h-10 w-3/4 mb-2" />
          <Skeleton className="h-6 w-1/2 mb-6" />
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
