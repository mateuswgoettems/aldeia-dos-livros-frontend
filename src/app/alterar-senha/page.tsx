import { ChangePasswordForm } from './components/ChangePasswordForm'
import { site } from '@/lib/site'

export default function ChangePasswordPage() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-brown-900">{site.name}</h1>
          <p className="text-brown-600 mt-1 text-sm">
            Troque sua senha de acesso
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-brown-200 p-8 shadow-sm">
          <h2 className="font-serif text-xl text-brown-900 mb-2">Nova senha</h2>
          <p className="text-brown-600 text-xs mb-6">
            Informe sua senha atual e escolha uma nova com pelo menos 6
            caracteres, incluindo maiúscula, minúscula e um número ou caractere
            especial.
          </p>
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  )
}
