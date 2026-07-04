import { UserForm } from '../components/UserForm'

export default function NewUserPage() {
  return (
    <div className="p-8">
      <h1 className="font-serif text-3xl text-brown-900 mb-6">New User</h1>
      <UserForm />
    </div>
  )
}
