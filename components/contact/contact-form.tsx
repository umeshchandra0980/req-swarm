'use client'

import { useId, useState, type FormEvent } from 'react'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { GlassSelect } from '@/components/liquid-glass/glass-select'
import { toast } from '@/components/liquid-glass/glass-toast'
import { Label } from '@/components/ui/label'

const topics = ['Product question', 'Order or delivery', 'Trade-in', 'After-sale service', 'Something else']
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface FormErrors {
  name?: string
  email?: string
  message?: string
}

export function ContactForm() {
  const ids = {
    name: useId(),
    email: useId(),
    phone: useId(),
    message: useId(),
  }
  const [values, setValues] = useState({ name: '', email: '', phone: '', topic: topics[0], message: '' })
  const [errors, setErrors] = useState<FormErrors>({})

  function updateField(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSend() {
    const nextErrors: FormErrors = {}
    if (!values.name.trim()) nextErrors.name = 'Please tell us your name.'
    if (!EMAIL_PATTERN.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (values.message.trim().length < 10) nextErrors.message = 'Share a few more details, at least 10 characters.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      throw new Error('Please complete the highlighted fields.')
    }

    toast.success('Message sent', { description: 'Our team will reply within one working day.' })
    setValues({ name: '', email: '', phone: '', topic: topics[0], message: '' })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.name}>Full name</Label>
          <GlassInput
            id={ids.name}
            size="lg"
            material="tinted"
            autoComplete="name"
            value={values.name}
            clearLabel="Clear name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${ids.name}-error` : undefined}
            onValueChange={(next) => updateField('name', next)}
            className="w-full bg-neutral-100/90 text-neutral-950"
          />
          {errors.name && (
            <p id={`${ids.name}-error`} role="alert" className="text-xs">
              {errors.name}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.email}>Email</Label>
          <GlassInput
            id={ids.email}
            size="lg"
            material="tinted"
            type="email"
            autoComplete="email"
            value={values.email}
            clearLabel="Clear email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${ids.email}-error` : undefined}
            onValueChange={(next) => updateField('email', next)}
            className="w-full bg-neutral-100/90 text-neutral-950"
          />
          {errors.email && (
            <p id={`${ids.email}-error`} role="alert" className="text-xs">
              {errors.email}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.phone}>Phone (optional)</Label>
          <GlassInput
            id={ids.phone}
            size="lg"
            material="tinted"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            clearLabel="Clear phone"
            onValueChange={(next) => updateField('phone', next)}
            className="w-full bg-neutral-100/90 text-neutral-950"
          />
        </div>
        <GlassSelect
          label="Topic"
          tempo="quick"
          value={values.topic}
          onValueChange={(next) => next && updateField('topic', next)}
          options={topics.map((topic) => ({ value: topic, label: topic }))}
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={ids.message}>Message</Label>
        <textarea
          id={ids.message}
          rows={6}
          value={values.message}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${ids.message}-error` : undefined}
          onChange={(event) => updateField('message', event.target.value)}
          className="min-h-36 resize-y rounded-2xl border border-input bg-neutral-100/60 px-4 py-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {errors.message && (
          <p id={`${ids.message}-error`} role="alert" className="text-xs">
            {errors.message}
          </p>
        )}
      </div>

      <GlassActionButton
        size="lg"
        material="tinted"
        className="w-fit bg-neutral-950 text-white"
        pendingLabel="Sending"
        successLabel="Sent"
        errorLabel="Check details"
        resetAfter={3000}
        onAction={handleSend}
      >
        Send message
      </GlassActionButton>
    </form>
  )
}
