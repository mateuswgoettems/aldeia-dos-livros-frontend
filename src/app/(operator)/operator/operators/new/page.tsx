import { OperatorForm } from '../components/OperatorForm'

export default function NewOperatorPage() {
  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-brown-900 mb-6">New Operator</h1>
      <OperatorForm mode="create" />
    </div>
  )
}
