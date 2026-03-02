"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronDown } from "lucide-react"
import { Header } from "@/components/header"
import { PantrySection } from "@/components/pantry-section"
import { RecipeResults } from "@/components/recipe-results"
import { EmptyState } from "@/components/empty-state"
import { useAppStore } from "@/lib/store"
import type { Recipe } from "@/lib/types"

export default function Home() {
  const { ingredients, addIngredient, removeIngredient } = useAppStore()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [hasGenerated, setHasGenerated] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const resultsRef = useRef<HTMLDivElement>(null)

  // Auto-generate recipes whenever ingredients change, debounced 600ms
  useEffect(() => {
    if (ingredients.length === 0) {
      setRecipes([])
      setHasGenerated(false)
      setError(null)
      setIsLoading(false)
      return
    }

    abortRef.current?.abort()

    const controller = new AbortController()
    abortRef.current = controller

    const timer = setTimeout(async () => {
      setIsLoading(true)
      setError(null)
      const ingredientNames = ingredients.map((i) => i.name).join(",")
      try {
        const res = await fetch(
          `/api/recipes?ingredients=${encodeURIComponent(ingredientNames)}`,
          { signal: controller.signal },
        )
        const data = await res.json()
        if (!res.ok) {
          setError(data?.error ?? "Something went wrong. Please try again.")
          setRecipes([])
        } else {
          setRecipes(Array.isArray(data) ? data : [])
        }
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return
        setError("Could not connect to the recipe service. Please try again.")
        setRecipes([])
      } finally {
        setHasGenerated(true)
        setIsLoading(false)
      }
    }, 600)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [ingredients])

  return (
    <div className="grain-overlay min-h-screen bg-background">
      {/* Sticky scroll-to-results button — mobile only */}
      {(hasGenerated || isLoading) && (
        <button
          type="button"
          onClick={() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
          className="
            md:hidden fixed bottom-[72px] left-1/2 -translate-x-1/2 z-30
            inline-flex items-center gap-2 h-10 px-5 rounded-full
            bg-primary text-primary-foreground
            text-xs font-semibold shadow-lg shadow-primary/30
            transition-all duration-200 hover:bg-primary/90 active:scale-95
            animate-fade-up
          "
          aria-label="Scroll to recipe results"
        >
          {isLoading ? "Finding recipes…" : "View recipes"}
          <ChevronDown className="size-3.5" aria-hidden="true" />
        </button>
      )}

      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Header />

        <div className="flex flex-col gap-14 pb-16">
          <PantrySection
            ingredients={ingredients}
            onAdd={addIngredient}
            onRemove={removeIngredient}
          />

          {error && (
            <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-5 py-4 text-center">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div ref={resultsRef}>
            {hasGenerated || isLoading ? (
              <RecipeResults
                recipes={recipes}
                hasGenerated={hasGenerated}
                isLoading={isLoading}
              />
            ) : (
              ingredients.length === 0 && <EmptyState />
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
