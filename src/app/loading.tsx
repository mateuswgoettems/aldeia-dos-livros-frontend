import { Skeleton } from '@/components/ui/Skeleton'

export default function HomeLoading() {
  return (
    <div>
      <div className="bg-[#2C1810] py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-5 w-36 mb-6 bg-white/10" />
          <Skeleton className="h-12 w-96 mb-3 bg-white/10" />
          <Skeleton className="h-12 w-80 mb-6 bg-white/10" />
          <Skeleton className="h-5 w-full max-w-lg mb-8 bg-white/10" />
          <div className="flex gap-4">
            <Skeleton className="h-11 w-44 bg-white/10" />
            <Skeleton className="h-11 w-36 bg-white/10" />
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <Skeleton className="h-8 w-56 mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[3/4] w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
