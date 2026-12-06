'use client'

import { Copy } from 'lucide-react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { toast } from '@/components/liquid-glass/glass-toast'

export function CopyCodeButton({ code }: { code: string }) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`Code ${code} copied`)
    } catch {
      toast.info(`Your offer code is ${code}`)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-full border border-dashed border-foreground/40 px-4 py-2 font-mono text-sm tracking-wider">
        {code}
      </span>
      <GlassButton
        size="md"
        material="tinted"
        className="bg-neutral-950 text-white"
        icon={<Copy aria-hidden="true" />}
        iconPosition="start"
        onClick={handleCopy}
      >
        Copy code
      </GlassButton>
    </div>
  )
}
