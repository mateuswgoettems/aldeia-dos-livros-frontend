'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useMutation } from '@apollo/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { z } from 'zod'
import {
  CreateOperatorDocument,
  UpdateOperatorDocument,
  RemoveOperatorDocument,
  OperatorsDocument,
} from '@/gql/__generated__/graphql'

const PASSWORD_REGEX = /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/

const createSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(60),
  username: z.string().min(3, 'Username must be at least 3 characters').max(20),
  email: z.string().email('Invalid email address').max(80),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(32)
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase and a number or special character'),
})

const editSchema = createSchema.extend({
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .max(32)
    .regex(PASSWORD_REGEX, 'Password must contain uppercase, lowercase and a number or special character')
    .optional()
    .or(z.literal('')),
})

type CreateFormData = z.infer<typeof createSchema>
type EditFormData = z.infer<typeof editSchema>

interface EditProps {
  mode: 'edit'
  operator: { id: number; fullName: string; username: string; email: string }
}
interface CreateProps {
  mode: 'create'
}
type Props = EditProps | CreateProps

export function OperatorForm(props: Props) {
  const router = useRouter()
  const isEdit = props.mode === 'edit'

  const createForm = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
  })

  const editForm = useForm<EditFormData>({
    resolver: zodResolver(editSchema),
    defaultValues: isEdit
      ? { fullName: props.operator.fullName, username: props.operator.username, email: props.operator.email, password: '' }
      : undefined,
  })

  const form = (isEdit ? editForm : createForm) as typeof editForm
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = form

  const [createOperator] = useMutation(CreateOperatorDocument, {
    refetchQueries: [{ query: OperatorsDocument }],
  })
  const [updateOperator] = useMutation(UpdateOperatorDocument, {
    refetchQueries: [{ query: OperatorsDocument }],
  })
  const [removeOperator] = useMutation(RemoveOperatorDocument, {
    refetchQueries: [{ query: OperatorsDocument }],
  })

  const onSubmit = async (values: CreateFormData | EditFormData) => {
    try {
      if (isEdit) {
        const input: Record<string, string> = {}
        if (values.fullName) input.fullName = values.fullName
        if (values.username) input.username = values.username
        if (values.email) input.email = values.email
        if (values.password) input.password = values.password
        await updateOperator({ variables: { id: props.operator.id, input } })
      } else {
        await createOperator({ variables: { input: values as CreateFormData } })
      }
      router.push('/operator/operators')
      router.refresh()
    } catch (err) {
      setError('root', { message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' })
    }
  }

  const handleDelete = async () => {
    if (!isEdit) return
    if (!confirm(`Remove operator "${props.operator.fullName}"? This cannot be undone.`)) return
    try {
      await removeOperator({ variables: { id: props.operator.id } })
      router.push('/operator/operators')
      router.refresh()
    } catch (err) {
      setError('root', { message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      <div>
        <label className="block text-sm font-medium text-brown-900 mb-1">Full Name</label>
        <Input {...register('fullName')} placeholder="Full name" />
        {errors.fullName && <p className="text-red-600 text-xs mt-1">{errors.fullName.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-brown-900 mb-1">Username</label>
        <Input {...register('username')} placeholder="username" />
        {errors.username && <p className="text-red-600 text-xs mt-1">{errors.username.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-brown-900 mb-1">Email</label>
        <Input {...register('email')} type="email" placeholder="email@example.com" />
        {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-brown-900 mb-1">
          Password{' '}
          {isEdit && <span className="text-brown-600 font-normal">(leave blank to keep current)</span>}
        </label>
        <Input {...register('password')} type="password" placeholder="••••••••" />
        {errors.password && <p className="text-red-600 text-xs mt-1">{errors.password.message}</p>}
      </div>

      {errors.root && (
        <p role="alert" className="text-sm text-red-500">{errors.root.message}</p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {isEdit ? 'Save Changes' : 'Create Operator'}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        {isEdit && (
          <button
            type="button"
            onClick={handleDelete}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            Remove
          </button>
        )}
      </div>
    </form>
  )
}
