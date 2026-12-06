'use client'

import { useId, useState, type FormEvent } from 'react'
import { CircleCheck, CircleX, Truck } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassInput } from '@/components/liquid-glass/glass-input'

type DeliveryResult = { status: 'available'; date: string } | { status: 'unavailable' } | null

const PIN_PATTERN = /^\d{6}$/
const SERVICEABLE_PIN_PATTERN = /^[1-8]\d{5}$/

function estimateDelivery(pin: string): DeliveryResult {
  if (!PIN_PATTERN.test(pin)) return null
  if (!SERVICEABLE_PIN_PATTERN.test(pin)) return { status: 'unavailable' }

  const deliveryDate = new Date()
  deliveryDate.setDate(deliveryDate.getDate() + 2)
  return {
    status: 'available',
    date: deliveryDate.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }),
  }
}

export function PinChecker() {
  const inputId = useId()
  const messageId = useId()
  const [pin, setPin] = useState('')
  const [result, setResult] = useState<DeliveryResult>(null)
  const [hasError, setHasError] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const estimate = estimateDelivery(pin.trim())
    setHasError(estimate === null)
    setResult(estimate)
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border p-5">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Truck className="size-4" aria-hidden="true" />
        Check delivery
      </p>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <label htmlFor={inputId} className="sr-only">
          Delivery PIN code
        </label>
        <GlassInput
          id={inputId}
          size="lg"
          material="tinted"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          placeholder="Enter 6-digit PIN"
          value={pin}
          clearLabel="Clear PIN"
          aria-invalid={hasError || undefined}
          aria-describedby={messageId}
          onValueChange={(next) => {
            setPin(next.replace(/\D/g, ''))
            setHasError(false)
            setResult(null)
          }}
          className="w-full flex-1 bg-neutral-100/90 text-neutral-950"
        />
        <GlassButton
          type="submit"
          size="lg"
          material="tinted"
          className="bg-neutral-950 text-white"
        >
          Check
        </GlassButton>
      </form>
      <p id={messageId} aria-live="polite" className="min-h-5 text-sm">
        {hasError && <span className="text-muted-foreground">Enter a valid 6-digit PIN code.</span>}
        {result?.status === 'available' && (
          <span className="flex items-center gap-2">
            <CircleCheck className="size-4 text-primary" aria-hidden="true" />
            Free delivery by <span className="font-medium">{result.date}</span>
          </span>
        )}
        {result?.status === 'unavailable' && (
          <span className="flex items-center gap-2 text-muted-foreground">
            <CircleX className="size-4" aria-hidden="true" />
            Delivery is not available to this PIN code yet.
          </span>
        )}
      </p>
    </div>
  )
}
