import { clsx } from 'clsx'

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={clsx('animate-pulse rounded-md bg-[#E8C4A0]/40', className)}
      aria-hidden
    />
  )
}
