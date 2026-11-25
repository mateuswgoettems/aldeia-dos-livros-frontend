'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { resolveLoginRedirect } from '@/lib/auth/jwt'
import {
  changePasswordSchema,
  ChangePasswordFormData,
} from '../validators/change-password'

export function ChangePasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = async (values: ChangePasswordFormData) => {
    setServerError(null)
    const changePassword = () =>
      fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        }),
      })

    let res: Response
    try {
      res = await changePassword()
      // The access token may have expired while the form was open: renew it and retry once.
      if (res.status === 401) {
        const refreshed = await fetch('/api/auth/refresh', { method: 'POST' })
        if (refreshed.ok) res = await changePassword()
      }
    } catch {
      setServerError('Não foi possível conectar. Tente novamente.')
      return
    }

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      setServerError(data.error ?? 'Não foi possível alterar a senha')
      return
    }

    const data = (await res.json()) as { ok: true; entityType: string }
    // Full-page navigation: the auth cookies just changed, and the client
    // router may hold RSC payloads prefetched with the old (still-flagged)
    // token, which would bounce the user straight back here.
    window.location.assign(resolveLoginRedirect(data.entityType, null))
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input
        label="Senha atual"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <Input
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <Input
        label="Confirmar nova senha"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      {serverError && (
        <p role="alert" className="text-sm text-red-500">
          {serverError}
        </p>
      )}
      <Button type="submit" loading={isSubmitting} className="w-full">
        Salvar nova senha
      </Button>
    </form>
  )
}
