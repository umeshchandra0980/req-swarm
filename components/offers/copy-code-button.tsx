'use client'

import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

export function CopyCodeButton({ code }: { code: string }) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`Code ${code} copied`)
    } catch {
      toast(`Your offer code is ${code}`)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-full border border-dashed border-foreground/40 px-4 py-2 font-mono text-sm tracking-wider">
        {code}
      </span>
      <Button variant="outline" className="rounded-full" onClick={handleCopy}>
        <Copy className="size-4" aria-hidden="true" />
        Copy code
      </Button>
    </div>
  )
}
