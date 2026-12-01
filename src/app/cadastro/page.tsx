import Link from 'next/link'
import { SignupForm } from './components/SignupForm'
import { site } from '@/lib/site'

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-brown-900">{site.name}</h1>
          <p className="text-brown-600 mt-1 text-sm">Crie sua conta</p>
        </div>
        <div className="bg-white rounded-2xl border border-brown-200 p-8 shadow-sm">
          <h2 className="font-serif text-xl text-brown-900 mb-6">Cadastro</h2>
          <SignupForm />
          <p className="text-sm text-brown-600 mt-4 text-center">
            Já tem conta?{' '}
            <Link href="/login" className="text-terracotta font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
