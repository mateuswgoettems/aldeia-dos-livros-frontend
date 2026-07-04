import { BookOpen, Layers, Users } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'

export interface LibraryStats {
  publications: number
  copies: number
  activeReaders: number
}

const ITEMS = [
  { key: 'publications', icon: BookOpen, label: 'Títulos no Acervo' },
  { key: 'copies', icon: Layers, label: 'Exemplares' },
  { key: 'activeReaders', icon: Users, label: 'Leitores Ativos' },
] as const

export function StatsStrip({ stats }: { stats: LibraryStats | null }) {
  return (
    <section className="bg-cream-dark border-y border-brown-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {ITEMS.map(({ key, icon: Icon, label }) => (
            <div key={key} className="text-center">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full mb-3 bg-terracotta/12">
                <Icon size={20} className="text-terracotta" />
              </div>
              <div className="font-serif text-2xl font-bold text-brown-900">
                {stats ? stats[key] : <Skeleton className="h-8 w-16 mx-auto" />}
              </div>
              <div className="text-sm text-brown-600 font-sans mt-1">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
