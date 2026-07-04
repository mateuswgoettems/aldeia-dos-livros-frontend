import { getSession } from '@/lib/auth/session'
import { redirect } from 'next/navigation'
import { LoanForm } from '../components/LoanForm'

export default async function NewLoanPage() {
  const session = await getSession()
  if (!session) redirect('/login')

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-brown-900 mb-6">Novo Empréstimo</h1>
      <LoanForm operatorId={session.sub} />
    </div>
  )
}
