"use client"

import { Package } from "lucide-react"
import { IngredientInput } from "@/components/ingredient-input"
import { IngredientList } from "@/components/ingredient-list"
import type { Ingredient } from "@/lib/types"

interface PantrySectionProps {
  ingredients: Ingredient[]
  onAdd: (ingredient: string, category: "pantry" | "fridge") => void
  onRemove: (name: string) => void
}

export function PantrySection({ ingredients, onAdd, onRemove }: PantrySectionProps) {
  return (
    <section aria-labelledby="pantry-heading">
      {/* Section label */}
      <div className="flex items-center gap-2.5 mb-5">
        <div className="flex items-center justify-center size-7 rounded-lg bg-primary/12 text-primary">
          <Package className="size-3.5" />
        </div>
        <h2
          id="pantry-heading"
          className="text-[11px] font-sans font-semibold uppercase tracking-[0.28em] text-muted-foreground"
        >
          Your Pantry
        </h2>
        {ingredients.length > 0 && (
          <span className="text-[10px] font-semibold text-primary bg-primary/10 border border-primary/18 rounded-full px-2 py-0.5">
            {ingredients.length}
          </span>
        )}
      </div>

      {/* Parchment panel */}
      <div className="relative rounded-2xl bg-parchment border border-border/70 shadow-sm overflow-hidden">
        {/* Subtle inner top highlight */}
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
          aria-hidden="true"
        />

        <div className="px-6 py-6 md:px-8 md:py-7 flex flex-col gap-5">
          <IngredientInput
            onAdd={onAdd}
            category="pantry"
            label="Add an ingredient"
            placeholder="e.g. chicken, garlic, pasta, cheese…"
          />

          {ingredients.length > 0 && (
            <div className="pt-1 border-t border-border/50">
              <IngredientList
                ingredients={ingredients}
                onRemove={onRemove}
                emptyText="No ingredients added yet"
              />
            </div>
          )}

          {ingredients.length === 0 && (
            <p className="text-sm text-muted-foreground/65 italic font-sans py-0.5">
              No ingredients added yet
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
