import { getSession } from '@/lib/auth/session'

export default async function OperatorDashboard() {
  const session = await getSession()

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-[#2C1810] mb-2">Dashboard</h1>
      <p className="text-[#7A4419]">Welcome, {session?.email}</p>
    </div>
  )
}
