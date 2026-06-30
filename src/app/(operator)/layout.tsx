import { ApolloProvider } from '@/lib/apollo/provider'
import { OperatorShell } from '@/components/layout/OperatorShell'

export default function OperatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ApolloProvider>
      <OperatorShell>{children}</OperatorShell>
    </ApolloProvider>
  )
}
