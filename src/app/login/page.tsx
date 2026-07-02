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

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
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
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })

    if (!res.ok) {
      const data = (await res.json()) as { error: string }
      setServerError(data.error ?? 'Login failed')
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
        label="Password"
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
        Sign in
      </Button>
    </form>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-serif text-3xl text-[#2C1810]">
            Aldeia dos Livros
          </h1>
          <p className="text-[#7A4419] mt-1 text-sm">Acesse sua conta</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E8C4A0] p-8 shadow-sm">
          <h2 className="font-serif text-xl text-[#2C1810] mb-6">Sign in</h2>
          <Suspense>
            <LoginForm />
          </Suspense>
          <p className="text-sm text-[#7A4419] mt-4 text-center">
            Não tem conta?{' '}
            <Link href="/cadastro" className="text-[#C4522A] font-medium hover:underline">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
