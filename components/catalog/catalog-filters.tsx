import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { brands } from '@/data/brands'
import { availableRams, availableStorages, priceRanges, segmentLabels, type CatalogFilters } from '@/lib/catalog'
import { formatStorage } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ProductSegment } from '@/types/shop'

interface CatalogFiltersPanelProps {
  idPrefix: string
  filters: CatalogFilters
  showBrandFilter: boolean
  onChange: (next: Partial<CatalogFilters>) => void
  onReset: () => void
}

function toggleItem<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item]
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="pb-1 text-sm font-semibold">{title}</legend>
      {children}
    </fieldset>
  )
}

function CheckboxOption({
  id,
  label,
  checked,
  onToggle,
}: {
  id: string
  label: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="size-4 cursor-pointer accent-primary"
      />
      {label}
    </label>
  )
}

function ChipButton({ active, label, onToggle }: { active: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={cn(
        'rounded-full border px-3 py-1.5 text-sm transition-colors',
        active
          ? 'border-foreground bg-foreground text-background'
          : 'border-border text-foreground hover:border-foreground/40',
      )}
    >
      {label}
    </button>
  )
}

const segments: (ProductSegment | 'all')[] = ['all', 'flagship', 'mid-range', 'foldable']

export function CatalogFiltersPanel({
  idPrefix,
  filters,
  showBrandFilter,
  onChange,
  onReset,
}: CatalogFiltersPanelProps) {
  return (
    <div className="flex flex-col gap-8">
      <FilterGroup title="Category">
        <div className="overflow-x-auto pb-1">
          <GlassTabs<ProductSegment | 'all'>
            aria-label="Category"
            size="sm"
            value={filters.segment}
            onValueChange={(segment) => onChange({ segment })}
            options={segments.map((segment) => ({
              value: segment,
              label: segment === 'all' ? 'All' : segmentLabels[segment],
            }))}
          />
        </div>
      </FilterGroup>

      {showBrandFilter && (
        <FilterGroup title="Brand">
          {brands.map((brand) => (
            <CheckboxOption
              key={brand.slug}
              id={`${idPrefix}-brand-${brand.slug}`}
              label={brand.name}
              checked={filters.brandSlugs.includes(brand.slug)}
              onToggle={() => onChange({ brandSlugs: toggleItem(filters.brandSlugs, brand.slug) })}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Price range">
        {priceRanges.map((range) => (
          <CheckboxOption
            key={range.id}
            id={`${idPrefix}-price-${range.id}`}
            label={range.label}
            checked={filters.priceRangeIds.includes(range.id)}
            onToggle={() => onChange({ priceRangeIds: toggleItem(filters.priceRangeIds, range.id) })}
          />
        ))}
      </FilterGroup>

      <FilterGroup title="RAM">
        <div className="flex flex-wrap gap-2">
          {availableRams.map((ram) => (
            <ChipButton
              key={ram}
              label={`${ram}GB`}
              active={filters.rams.includes(ram)}
              onToggle={() => onChange({ rams: toggleItem(filters.rams, ram) })}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Storage">
        <div className="flex flex-wrap gap-2">
          {availableStorages.map((storage) => (
            <ChipButton
              key={storage}
              label={formatStorage(storage)}
              active={filters.storages.includes(storage)}
              onToggle={() => onChange({ storages: toggleItem(filters.storages, storage) })}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Availability">
        <CheckboxOption
          id={`${idPrefix}-in-stock`}
          label="In stock only"
          checked={filters.inStockOnly}
          onToggle={() => onChange({ inStockOnly: !filters.inStockOnly })}
        />
      </FilterGroup>

      <button
        type="button"
        onClick={onReset}
        className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        Clear all filters
      </button>
    </div>
  )
}
