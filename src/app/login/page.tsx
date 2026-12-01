'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState, Suspense } from 'react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { resolveLoginRedirect } from '@/lib/auth/jwt'
import { site } from '@/lib/site'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})
type FormValues = z.infer<typeof schema>

function LoginForm() {
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect')
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (values: FormValues) => {
    setServerError(null)
    let res: Response
    try {
      res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
    } catch {
      setServerError('Não foi possível conectar. Tente novamente.')
      return
    }

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      setServerError(data.error ?? 'Não foi possível entrar. Verifique seus dados.')
      return
    }

    const data = (await res.json()) as {
      entityType: string
      mustChangePassword?: boolean
    }
    window.location.assign(
      resolveLoginRedirect(data.entityType, redirect, data.mustChangePassword),
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Senha"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {serverError && (
        <p role="alert" className="text-sm text-red-500">
          {serverError}
        </p>
      )}
      <Button type="submit" loading={isSubmitting} className="w-full">
        Entrar
      </Button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-brown-900">{site.name}</h1>
          <p className="text-brown-600 mt-1 text-sm">Acesse sua conta</p>
        </div>
        <div className="bg-white rounded-2xl border border-brown-200 p-8 shadow-sm">
          <h2 className="font-serif text-xl text-brown-900 mb-6">Entrar</h2>
          <Suspense>
            <LoginForm />
          </Suspense>
          <p className="text-sm text-brown-600 mt-4 text-center">
            Não tem conta?{' '}
            <Link href="/cadastro" className="text-terracotta font-medium hover:underline">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
