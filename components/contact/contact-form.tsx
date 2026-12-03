'use client'

import { useId, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
    topic: useId(),
    message: useId(),
  }
  const [values, setValues] = useState({ name: '', email: '', phone: '', topic: topics[0], message: '' })
  const [errors, setErrors] = useState<FormErrors>({})

  function updateField(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: FormErrors = {}
    if (!values.name.trim()) nextErrors.name = 'Please tell us your name.'
    if (!EMAIL_PATTERN.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (values.message.trim().length < 10) nextErrors.message = 'Share a few more details, at least 10 characters.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    toast.success('Message sent', { description: 'Our team will reply within one working day.' })
    setValues({ name: '', email: '', phone: '', topic: topics[0], message: '' })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.name}>Full name</Label>
          <Input
            id={ids.name}
            autoComplete="name"
            value={values.name}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${ids.name}-error` : undefined}
            onChange={(event) => updateField('name', event.target.value)}
            className="h-11 rounded-xl"
          />
          {errors.name && (
            <p id={`${ids.name}-error`} role="alert" className="text-xs">
              {errors.name}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.email}>Email</Label>
          <Input
            id={ids.email}
            type="email"
            autoComplete="email"
            value={values.email}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${ids.email}-error` : undefined}
            onChange={(event) => updateField('email', event.target.value)}
            className="h-11 rounded-xl"
          />
          {errors.email && (
            <p id={`${ids.email}-error`} role="alert" className="text-xs">
              {errors.email}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.phone}>Phone (optional)</Label>
          <Input
            id={ids.phone}
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={ids.topic}>Topic</Label>
          <select
            id={ids.topic}
            value={values.topic}
            onChange={(event) => updateField('topic', event.target.value)}
            className="h-11 cursor-pointer rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {topics.map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>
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
          className="min-h-36 resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {errors.message && (
          <p id={`${ids.message}-error`} role="alert" className="text-xs">
            {errors.message}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="h-11 w-fit rounded-full px-8">
        Send message
      </Button>
    </form>
  )
}
