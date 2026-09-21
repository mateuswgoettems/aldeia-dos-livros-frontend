// The API's error messages are English and written for developers, so the auth
// route handlers never forward them. They pick the pt-BR message the forms show
// from the GraphQL error code instead.

export type AuthOperation = 'login' | 'signup' | 'changePassword'

type GraphQLErrorLike = { extensions?: { code?: string } }

const STATUS_BY_CODE: Partial<Record<string, number>> = {
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
}

const SHARED_MESSAGES: Partial<Record<string, string>> = {
  TOO_MANY_REQUESTS:
    'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
}

const OPERATION_MESSAGES: Record<
  AuthOperation,
  { fallback: string; byCode: Partial<Record<string, string>> }
> = {
  login: {
    fallback: 'Não foi possível entrar. Tente novamente.',
    byCode: { UNAUTHENTICATED: 'Email ou senha incorretos.' },
  },
  signup: {
    fallback: 'Não foi possível criar a conta. Tente novamente.',
    byCode: { CONFLICT: 'Email, CPF ou nome de usuário já cadastrado.' },
  },
  changePassword: {
    // The API answers FORBIDDEN when the session is fine and only the typed
    // password is wrong, and UNAUTHENTICATED when the session itself is gone.
    fallback: 'Não foi possível alterar a senha. Tente novamente.',
    byCode: {
      FORBIDDEN: 'Senha atual incorreta.',
      UNAUTHENTICATED: 'Sua sessão expirou. Entre novamente.',
    },
  },
}

export function describeAuthError(
  operation: AuthOperation,
  errors: GraphQLErrorLike[] | undefined,
): { status: number; message: string } {
  const code = errors?.[0]?.extensions?.code ?? ''
  const { fallback, byCode } = OPERATION_MESSAGES[operation]
  return {
    status: STATUS_BY_CODE[code] ?? 400,
    message: byCode[code] ?? SHARED_MESSAGES[code] ?? fallback,
  }
}
