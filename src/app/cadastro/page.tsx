import Link from 'next/link'
import { SignupForm } from './components/SignupForm'

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-[#2C1810]">
            Aldeia dos Livros
          </h1>
          <p className="text-[#7A4419] mt-1 text-sm">Crie sua conta</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8C4A0] p-8 shadow-sm">
          <h2 className="font-serif text-xl text-[#2C1810] mb-6">Cadastro</h2>
          <SignupForm />
          <p className="text-sm text-[#7A4419] mt-4 text-center">
            Já tem conta?{' '}
            <Link href="/login" className="text-[#C4522A] font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
