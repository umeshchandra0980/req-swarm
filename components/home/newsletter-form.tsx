'use client'

import Link from 'next/link'
import { useId, useState, type FormEvent } from 'react'
import { Mail } from 'lucide-react'
import { GlassActionButton } from '@/components/liquid-glass/glass-action-button'
import { GlassInput } from '@/components/liquid-glass/glass-input'
import { toast } from '@/components/liquid-glass/glass-toast'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function NewsletterForm() {
  const inputId = useId()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubscribe() {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.')
      throw new Error('Invalid email address')
    }
    setError(null)
    toast.success('You are subscribed', { description: 'Launch alerts will arrive in your inbox.' })
    setEmail('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex w-full max-w-md flex-col gap-2">
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <GlassInput
          id={inputId}
          size="lg"
          type="email"
          material="tinted"
          value={email}
          autoComplete="email"
          placeholder="you@example.com"
          clearLabel="Clear email"
          start={<Mail aria-hidden="true" />}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : undefined}
          onValueChange={(next) => {
            setEmail(next)
            if (error) setError(null)
          }}
          className="w-full bg-neutral-100/90 text-neutral-950 sm:flex-1"
        />
        <GlassActionButton
          size="lg"
          material="tinted"
          className="bg-neutral-950 text-white"
          pendingLabel="Subscribing"
          successLabel="Subscribed"
          errorLabel="Fix email"
          resetAfter={3000}
          onAction={handleSubscribe}
        >
          Subscribe
        </GlassActionButton>
      </div>
      {error && (
        <p id={`${inputId}-error`} role="alert" className="text-xs text-foreground">
          {error}
        </p>
      )}
    </form>
  )
}
