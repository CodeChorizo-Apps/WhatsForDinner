"use client"

import { ShoppingBasket, Trash2 } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { IngredientInput } from "@/components/ingredient-input"
import { IngredientList } from "@/components/ingredient-list"

export default function IngredientsPage() {
  const { ingredients, addIngredient, removeIngredient, clearIngredients } = useAppStore()

  const pantryItems = ingredients.filter((i) => i.category === "pantry")
  const fridgeItems = ingredients.filter((i) => i.category === "fridge")

  return (
    <div className="grain-overlay min-h-screen bg-background">
      <main className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">

        {/* Page header */}
        <div className="flex items-start justify-between mb-10">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center size-8 rounded-xl bg-primary/12 text-primary">
                <ShoppingBasket className="size-4" />
              </div>
              <h1 className="font-serif text-3xl md:text-4xl text-foreground">Ingredients</h1>
            </div>
            <p className="text-sm text-muted-foreground pl-[42px]">
              What you have on hand
            </p>
          </div>

          {ingredients.length > 0 && (
            <button
              type="button"
              onClick={clearIngredients}
              className="
                flex items-center gap-2 h-9 px-3.5 rounded-xl
                text-xs font-medium text-muted-foreground
                border border-border/70 bg-background
                hover:border-destructive/40 hover:text-destructive hover:bg-destructive/5
                transition-all duration-200
              "
            >
              <Trash2 className="size-3.5" />
              Clear all
            </button>
          )}
        </div>

        <div className="flex flex-col gap-6">

          {/* Add ingredient panel */}
          <div className="relative rounded-2xl bg-parchment border border-border/70 shadow-sm overflow-hidden">
            <div
              className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent"
              aria-hidden="true"
            />
            <div className="px-6 py-6 md:px-8 md:py-7">
              <IngredientInput
                onAdd={(name, cat, opts) => addIngredient(name, cat, opts)}
                category="pantry"
                label="Add an ingredient"
                placeholder="e.g. chicken, garlic, pasta…"
              />
            </div>
          </div>

          {ingredients.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground italic">
              No ingredients added yet. Start typing above.
            </p>
          ) : (
            <>
              {/* Pantry section */}
              {pantryItems.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                      Pantry
                    </h2>
                    <span className="text-[10px] font-semibold text-primary bg-primary/10 border border-primary/18 rounded-full px-2 py-0.5">
                      {pantryItems.length}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-card border border-border/60 px-5 py-4">
                    <IngredientList
                      ingredients={ingredients}
                      onRemove={removeIngredient}
                      category="pantry"
                      emptyText=""
                    />
                  </div>
                </section>
              )}

              {/* Fridge section */}
              {fridgeItems.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-3">
                    <h2 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                      Fridge
                    </h2>
                    <span className="text-[10px] font-semibold text-primary bg-primary/10 border border-primary/18 rounded-full px-2 py-0.5">
                      {fridgeItems.length}
                    </span>
                  </div>
                  <div className="rounded-2xl bg-card border border-border/60 px-5 py-4">
                    <IngredientList
                      ingredients={ingredients}
                      onRemove={removeIngredient}
                      category="fridge"
                      emptyText=""
                    />
                  </div>
                </section>
              )}

              {/* Summary footer */}
              <div className="flex items-center gap-3 pt-2 text-xs text-muted-foreground/70">
                <div className="h-px flex-1 bg-border/50" aria-hidden="true" />
                <span>{ingredients.length} total ingredient{ingredients.length !== 1 ? "s" : ""} on hand</span>
                <div className="h-px flex-1 bg-border/50" aria-hidden="true" />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
