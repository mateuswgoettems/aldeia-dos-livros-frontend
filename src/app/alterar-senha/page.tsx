import { ChangePasswordForm } from './components/ChangePasswordForm'

export default function ChangePasswordPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-[#2C1810]">
            Aldeia dos Livros
          </h1>
          <p className="text-[#7A4419] mt-1 text-sm">
            Defina sua nova senha para continuar
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8C4A0] p-8 shadow-sm">
          <h2 className="font-serif text-xl text-[#2C1810] mb-2">Nova senha</h2>
          <p className="text-[#7A4419] text-xs mb-6">
            Sua senha atual é provisória. Escolha uma senha com pelo menos 6
            caracteres, incluindo maiúscula, minúscula e um número ou caractere
            especial.
          </p>
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  )
}
