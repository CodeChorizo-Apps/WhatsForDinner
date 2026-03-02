"use client"

import { X, AlertTriangle } from "lucide-react"
import type { Ingredient } from "@/lib/types"

interface IngredientListProps {
  ingredients: Ingredient[]
  onRemove: (name: string) => void
  category?: "pantry" | "fridge"
  emptyText: string
}

function badgeClasses(ingredient: Ingredient) {
  if (ingredient.lowStock) return "bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400"
  return ingredient.category === "fridge"
    ? "bg-accent/20 border border-accent/40 text-foreground"
    : "bg-primary/10 border border-primary/22 text-primary"
}

function removeClasses(ingredient: Ingredient) {
  if (ingredient.lowStock) return "text-amber-600/60 hover:text-amber-700 hover:bg-amber-500/15"
  return ingredient.category === "fridge"
    ? "text-foreground/50 hover:text-foreground hover:bg-accent/20"
    : "text-primary/60 hover:text-primary hover:bg-primary/18"
}

function formatQty(quantity: number, unit: string): string {
  const rounded = parseFloat(quantity.toFixed(1))
  return `${rounded} ${unit}`
}

export function IngredientList({ ingredients, onRemove, category, emptyText }: IngredientListProps) {
  const filtered = category ? ingredients.filter((i) => i.category === category) : ingredients

  if (filtered.length === 0) {
    return <p className="text-sm text-muted-foreground/65 italic font-sans py-0.5">{emptyText}</p>
  }

  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="ingredients">
      {filtered.map((ingredient) => (
        <span
          key={ingredient.id}
          role="listitem"
          className={`animate-badge-pop inline-flex items-center gap-1.5 pl-3.5 pr-2 py-1.5 rounded-full text-sm font-medium ${badgeClasses(ingredient)}`}
        >
          {ingredient.lowStock && (
            <AlertTriangle className="size-3 shrink-0 opacity-70" aria-label="low stock" />
          )}
          <span>
            {ingredient.name}
            {ingredient.quantity !== undefined && ingredient.unit && (
              <span className="ml-1 opacity-60 text-xs font-normal">
                {formatQty(ingredient.quantity, ingredient.unit)}
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={() => onRemove(ingredient.name)}
            className={`flex items-center justify-center size-4 rounded-full transition-colors duration-150 ${removeClasses(ingredient)}`}
            aria-label={`Remove ${ingredient.name}`}
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  )
}
