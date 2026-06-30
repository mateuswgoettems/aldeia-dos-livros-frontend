import { Skeleton } from '@/components/ui/Skeleton'

export default function LoanDetailLoading() {
  return (
    <div className="p-8 space-y-4">
      <Skeleton className="h-6 w-20" />
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-5 w-24" />
      <div className="mt-6 grid grid-cols-2 gap-4 max-w-sm">
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
        <Skeleton className="h-14" />
      </div>
    </div>
  )
}
