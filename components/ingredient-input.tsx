"use client"

import { useState, type FormEvent } from "react"
import { Plus } from "lucide-react"

const COMMON_UNITS = [
  { value: 'oz',    label: 'oz' },
  { value: 'cup',   label: 'cup' },
  { value: 'lb',    label: 'lb' },
  { value: 'count', label: 'whole / count' },
  { value: 'clove', label: 'cloves' },
  { value: 'slice', label: 'slices' },
  { value: 'stick', label: 'sticks' },
]

interface IngredientInputProps {
  onAdd: (ingredient: string, category: "pantry" | "fridge", options?: { quantity?: number; unit?: string }) => void
  category: "pantry" | "fridge"
  label: string
  placeholder: string
}

export function IngredientInput({ onAdd, category, label, placeholder }: IngredientInputProps) {
  const [value, setValue]       = useState("")
  const [quantity, setQuantity] = useState("")
  const [unit, setUnit]         = useState("oz")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const items = value.split(",").map((s) => s.trim()).filter(Boolean)
    if (items.length === 0) return

    const qty = quantity ? parseFloat(quantity) : undefined
    const options = qty ? { quantity: qty, unit } : undefined

    items.forEach((item) => onAdd(item, category, options))
    setValue("")
    setQuantity("")
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <label
        htmlFor={`input-${category}`}
        className="text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-muted-foreground/80"
      >
        {label}
      </label>

      <div className="flex gap-2">
        {/* Name */}
        <input
          id={`input-${category}`}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="
            flex-1 min-w-0 h-12 px-4 rounded-xl
            border border-border/80 bg-background/75
            font-sans text-sm text-foreground
            placeholder:text-muted-foreground/50
            outline-none transition-all duration-200
            focus:border-primary/50 focus:bg-background focus:ring-2 focus:ring-primary/15
            hover:border-border
          "
        />

        {/* Qty */}
        <input
          type="number"
          min="0"
          step="any"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Qty"
          aria-label="Quantity (optional)"
          className="
            w-16 h-12 px-2.5 rounded-xl text-center
            border border-border/80 bg-background/75
            font-sans text-sm text-foreground
            placeholder:text-muted-foreground/35
            outline-none transition-all duration-200
            focus:border-primary/50 focus:bg-background focus:ring-2 focus:ring-primary/15
            hover:border-border
          "
        />

        {/* Unit — only visible when qty is filled */}
        {quantity && (
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            aria-label="Unit"
            className="
              h-12 px-2 rounded-xl
              border border-border/80 bg-background/75
              font-sans text-sm text-foreground
              outline-none transition-all duration-200
              focus:border-primary/50 focus:ring-2 focus:ring-primary/15
              hover:border-border cursor-pointer
            "
          >
            {COMMON_UNITS.map((u) => (
              <option key={u.value} value={u.value}>{u.label}</option>
            ))}
          </select>
        )}

        {/* Add */}
        <button
          type="submit"
          disabled={!value.trim()}
          aria-label="Add ingredient"
          className="
            inline-flex items-center gap-2 h-12 px-5 rounded-xl shrink-0
            bg-primary text-primary-foreground
            font-sans text-sm font-medium
            transition-all duration-200
            hover:bg-primary/90 hover:shadow-md hover:shadow-primary/20 hover:-translate-y-px
            active:translate-y-0 active:shadow-none
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50
          "
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="sr-only md:not-sr-only">Add</span>
        </button>
      </div>
    </form>
  )
}
