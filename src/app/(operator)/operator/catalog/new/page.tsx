import { PublicationForm } from '../components/PublicationForm'

export default function NewPublicationPage() {
  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-brown-900 mb-6">New Publication</h1>
      <PublicationForm />
    </div>
  )
}
