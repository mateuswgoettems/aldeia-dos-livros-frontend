import { site } from '@/lib/site'

/** A thin strip above everything, back office included, saying this is a demo. */
export default function DemoBanner() {
  return (
    <div
      role="note"
      className="bg-terracotta-dark text-cream text-xs text-center px-4 py-1.5"
    >
      {site.demo.notice}{' '}
      <span className="whitespace-nowrap">
        Feito por{' '}
        <a
          href={site.demo.authorUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-white"
        >
          {site.demo.author}
        </a>
        .
      </span>
    </div>
  )
}
