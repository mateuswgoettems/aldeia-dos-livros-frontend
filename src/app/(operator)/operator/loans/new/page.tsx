import { getApolloClient } from '@/lib/apollo/client'
import { graphql } from '@/gql/__generated__'
import { LoanForm } from '../components/LoanForm'

const UsersDocument = graphql(`
  query UsersForLoan {
    users {
      items {
        id
        fullName
        email
      }
    }
  }
`)

const AvailableCopiesDocument = graphql(`
  query AvailableCopies {
    copies(status: AVAILABLE) {
      id
      publicationId
    }
  }
`)

export default async function NewLoanPage() {
  const client = await getApolloClient()
  const [usersResult, copiesResult] = await Promise.all([
    client.query({ query: UsersDocument }),
    client.query({ query: AvailableCopiesDocument }),
  ])

  const users = usersResult.data.users.items
  const availableCopies = copiesResult.data.copies

  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-[#2C1810] mb-6">New Loan</h1>
      <LoanForm users={users} availableCopies={availableCopies} operatorId={0} />
    </div>
  )
}
