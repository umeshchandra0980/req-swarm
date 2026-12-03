import type { ProductSpecs } from '@/types/shop'

const specLabels: Record<keyof ProductSpecs, string> = {
  display: 'Display',
  processor: 'Processor',
  camera: 'Camera',
  battery: 'Battery',
  software: 'Software',
  weight: 'Weight',
}

export function SpecTable({ specs }: { specs: ProductSpecs }) {
  const rows = Object.entries(specLabels) as [keyof ProductSpecs, string][]

  return (
    <dl className="divide-y divide-border rounded-2xl border border-border">
      {rows.map(([key, label]) => (
        <div key={key} className="grid grid-cols-[9rem_1fr] gap-4 px-5 py-4 text-sm sm:grid-cols-[11rem_1fr]">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="font-medium text-pretty">{specs[key]}</dd>
        </div>
      ))}
      <div className="grid grid-cols-[9rem_1fr] gap-4 px-5 py-4 text-sm sm:grid-cols-[11rem_1fr]">
        <dt className="text-muted-foreground">Connectivity</dt>
        <dd className="font-medium">5G, Wi-Fi 7, Bluetooth 5.4, NFC, USB-C</dd>
      </div>
    </dl>
  )
}
