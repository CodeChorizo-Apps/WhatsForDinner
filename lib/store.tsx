"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { Ingredient, Recipe, ShoppingListItem } from "@/lib/types"
import type { DeductionSummary } from "@/lib/ingredientDeduction"

interface AppStore {
  ingredients: Ingredient[]
  addIngredient: (name: string, category: "pantry" | "fridge", options?: { singleUse?: boolean; quantity?: number; unit?: string }) => void
  removeIngredient: (name: string) => void
  clearIngredients: () => void
  applyDeductions: (summary: DeductionSummary) => void

  savedRecipes: Recipe[]
  saveRecipe: (recipe: Recipe) => void
  unsaveRecipe: (id: string) => void
  isRecipeSaved: (id: string) => boolean

  recentRecipes: Recipe[]
  addRecentRecipe: (recipe: Recipe) => void
  clearRecentRecipes: () => void

  shoppingList: ShoppingListItem[]
  addToShoppingList: (names: string[]) => number
  toggleShoppingItem: (id: string) => void
  removeShoppingItem: (id: string) => void
  clearCheckedItems: () => void
  clearShoppingList: () => void
}

const StoreContext = createContext<AppStore | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([])
  const [recentRecipes, setRecentRecipes] = useState<Recipe[]>([])
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  // Hydrate from localStorage once on mount
  useEffect(() => {
    try {
      const rawIngredients = localStorage.getItem("wfd-ingredients")
      const rawSaved = localStorage.getItem("wfd-saved-recipes")
      const rawRecent = localStorage.getItem("wfd-recent-recipes")
      const rawShopping = localStorage.getItem("wfd-shopping-list")
      if (rawIngredients) setIngredients(JSON.parse(rawIngredients))
      if (rawSaved) setSavedRecipes(JSON.parse(rawSaved))
      if (rawRecent) setRecentRecipes(JSON.parse(rawRecent))
      if (rawShopping) setShoppingList(JSON.parse(rawShopping))
    } catch {
      // ignore malformed data
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem("wfd-ingredients", JSON.stringify(ingredients))
  }, [ingredients, hydrated])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem("wfd-saved-recipes", JSON.stringify(savedRecipes))
  }, [savedRecipes, hydrated])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem("wfd-recent-recipes", JSON.stringify(recentRecipes))
  }, [recentRecipes, hydrated])

  useEffect(() => {
    if (!hydrated) return
    localStorage.setItem("wfd-shopping-list", JSON.stringify(shoppingList))
  }, [shoppingList, hydrated])

  function addIngredient(
    name: string,
    category: "pantry" | "fridge",
    options?: { singleUse?: boolean; quantity?: number; unit?: string },
  ) {
    setIngredients((prev) => {
      if (prev.some((i) => i.name.toLowerCase() === name.toLowerCase())) return prev
      return [...prev, {
        id: crypto.randomUUID(),
        name,
        category,
        singleUse: options?.singleUse ?? false,
        quantity:  options?.quantity,
        unit:      options?.unit,
      }]
    })
  }

  function applyDeductions(summary: DeductionSummary) {
    setIngredients((prev) => {
      let next = [...prev]
      for (const action of summary.actions) {
        if (action.kept) continue
        if (action.action === 'remove') {
          next = next.filter((i) => i.id !== action.ingredientId)
        } else if (action.action === 'update') {
          next = next.map((i) =>
            i.id === action.ingredientId
              ? { ...i, quantity: action.newQuantity, lowStock: false }
              : i,
          )
        } else if (action.action === 'low_stock') {
          next = next.map((i) =>
            i.id === action.ingredientId
              ? { ...i, quantity: action.newQuantity, lowStock: true }
              : i,
          )
        }
      }
      return next
    })
  }

  function removeIngredient(name: string) {
    setIngredients((prev) => prev.filter((i) => i.name !== name))
  }

  function clearIngredients() {
    setIngredients([])
  }

  function saveRecipe(recipe: Recipe) {
    setSavedRecipes((prev) => {
      if (prev.some((r) => r.id === recipe.id)) return prev
      return [...prev, recipe]
    })
  }

  function unsaveRecipe(id: string) {
    setSavedRecipes((prev) => prev.filter((r) => r.id !== id))
  }

  function isRecipeSaved(id: string) {
    return savedRecipes.some((r) => r.id === id)
  }

  function addRecentRecipe(recipe: Recipe) {
    setRecentRecipes((prev) => {
      const filtered = prev.filter((r) => r.id !== recipe.id)
      return [recipe, ...filtered].slice(0, 20)
    })
  }

  function clearRecentRecipes() {
    setRecentRecipes([])
  }

  // Returns the number of items actually added (excluding duplicates)
  function addToShoppingList(names: string[]): number {
    let added = 0
    setShoppingList((prev) => {
      const existingNames = new Set(prev.map((i) => i.name.toLowerCase()))
      const newItems = names
        .filter((n) => !existingNames.has(n.toLowerCase()))
        .map((n) => ({ id: crypto.randomUUID(), name: n, checked: false }))
      added = newItems.length
      return [...prev, ...newItems]
    })
    return added
  }

  function toggleShoppingItem(id: string) {
    setShoppingList((prev) =>
      prev.map((item) => item.id === id ? { ...item, checked: !item.checked } : item)
    )
  }

  function removeShoppingItem(id: string) {
    setShoppingList((prev) => prev.filter((item) => item.id !== id))
  }

  function clearCheckedItems() {
    setShoppingList((prev) => prev.filter((item) => !item.checked))
  }

  function clearShoppingList() {
    setShoppingList([])
  }

  return (
    <StoreContext.Provider
      value={{
        ingredients,
        addIngredient,
        removeIngredient,
        clearIngredients,
        applyDeductions,
        savedRecipes,
        saveRecipe,
        unsaveRecipe,
        isRecipeSaved,
        recentRecipes,
        addRecentRecipe,
        clearRecentRecipes,
        shoppingList,
        addToShoppingList,
        toggleShoppingItem,
        removeShoppingItem,
        clearCheckedItems,
        clearShoppingList,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useAppStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider")
  return ctx
}
