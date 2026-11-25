'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { signupSchema, SignupFormData } from '../validators/signup'

export function SignupForm() {
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = async (values: SignupFormData) => {
    setServerError(null)
    let res: Response
    try {
      res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cpf: values.cpf,
          fullName: values.fullName,
          username: values.username,
          email: values.email,
          password: values.password,
          phone: values.phone || undefined,
        }),
      })
    } catch {
      setServerError('Não foi possível conectar. Tente novamente.')
      return
    }

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      setServerError(data.error ?? 'Não foi possível criar a conta')
      return
    }

    // Full-page navigation: the user was anonymous when this page loaded, so
    // any prefetched RSC payload for /minha-area predates the new cookies.
    window.location.assign('/minha-area')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="CPF"
        placeholder="000.000.000-00"
        error={errors.cpf?.message}
        {...register('cpf')}
      />
      <Input
        label="Nome completo"
        placeholder="Seu nome"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <Input
        label="Nome de usuário"
        placeholder="usuario"
        error={errors.username?.message}
        {...register('username')}
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="voce@email.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Senha"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Input
        label="Telefone (opcional)"
        placeholder="51999999999"
        error={errors.phone?.message}
        {...register('phone')}
      />
      {serverError && (
        <p role="alert" className="text-sm text-red-500">
          {serverError}
        </p>
      )}
      <Button type="submit" loading={isSubmitting} className="w-full">
        Criar conta
      </Button>
    </form>
  )
}
