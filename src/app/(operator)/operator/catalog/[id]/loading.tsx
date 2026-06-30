import { Skeleton } from '@/components/ui/Skeleton'

export default function PublicationDetailLoading() {
  return (
    <div className="p-8 space-y-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-9 w-96" />
      <Skeleton className="h-5 w-48" />
      <div className="mt-6 grid grid-cols-2 gap-4 max-w-sm">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    </div>
  )
}
