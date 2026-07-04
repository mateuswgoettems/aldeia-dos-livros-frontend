import Link from 'next/link'
import { KeyRound, User } from 'lucide-react'

export interface ProfileData {
  id: number
  fullName: string
  email: string
  cpf: string
  matricula: string
  username: string
  role: string
  phone?: string | null
  createdAt: unknown
}

const ROLE_LABEL: Record<string, string> = {
  STUDENT: 'Estudante',
  PROFESSOR: 'Professor(a)',
  STAFF: 'Funcionário(a)',
}

function formatDate(value: unknown) {
  return new Date(String(value)).toLocaleDateString('pt-BR')
}

export function ProfileCard({ me }: { me: ProfileData }) {
  const fields = [
    { label: 'Nome completo', value: me.fullName },
    { label: 'Email', value: me.email },
    { label: 'CPF', value: me.cpf },
    { label: 'Matrícula', value: me.matricula },
    { label: 'Nome de usuário', value: me.username },
    { label: 'Perfil', value: ROLE_LABEL[me.role] ?? me.role },
    { label: 'Telefone', value: me.phone || 'Não informado' },
    { label: 'Membro desde', value: formatDate(me.createdAt) },
  ]

  return (
    <div className="bg-white rounded-2xl border border-cream-dark overflow-hidden">
      <div className="bg-brown-900 px-6 py-5 flex items-center gap-4">
        <div className="w-12 h-12 bg-terracotta rounded-full flex items-center justify-center">
          <User size={22} className="text-white" />
        </div>
        <div>
          <h2 className="font-serif text-xl text-cream">Meu Perfil</h2>
          <p className="text-brown-400 text-xs font-sans">Dados do seu cadastro na biblioteca</p>
        </div>
      </div>

      <dl className="divide-y divide-cream-dark">
        {fields.map(({ label, value }) => (
          <div key={label} className="flex flex-col sm:flex-row sm:items-center px-6 py-3 gap-1 sm:gap-4">
            <dt className="w-44 shrink-0 text-xs font-sans font-semibold text-brown-600 uppercase tracking-wider">
              {label}
            </dt>
            <dd className="text-sm text-brown-900 font-sans">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="px-6 py-4 border-t border-cream-dark bg-warm-white">
        <Link
          href="/alterar-senha"
          className="inline-flex items-center gap-2 text-sm font-medium text-terracotta hover:text-terracotta-dark transition-colors"
        >
          <KeyRound size={15} />
          Alterar senha
        </Link>
        <p className="text-xs text-brown-500 font-sans mt-2">
          Para corrigir dados cadastrais, fale com um operador da biblioteca.
        </p>
      </div>
    </div>
  )
}
