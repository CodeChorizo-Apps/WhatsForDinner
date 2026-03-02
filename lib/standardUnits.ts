export const INGREDIENT_STANDARDS = {
  // MEATS (Usually 1lb packs)
  CHICKEN_BREAST: { unit: 'oz', size: 16, type: 'depletable', threshold: 0.8 },
  GROUND_BEEF:    { unit: 'oz', size: 16, type: 'depletable', threshold: 0.8 },
  BACON:          { unit: 'slices', size: 12, type: 'depletable', threshold: 0.75 },

  // DAIRY (Staples used in increments)
  MILK:   { unit: 'oz',    size: 128, type: 'staple', lowStock: 0.1  }, // 1 Gallon
  EGGS:   { unit: 'count', size: 12,  type: 'staple', lowStock: 0.15 },
  BUTTER: { unit: 'stick', size: 4,   type: 'staple', lowStock: 0.25 },

  // PRODUCE
  ONION:       { unit: 'count', size: 1,  type: 'depletable', threshold: 1.0 },
  GARLIC:      { unit: 'clove', size: 10, type: 'staple',     lowStock: 0.2  },
  SPINACH_BAG: { unit: 'oz',   size: 10,  type: 'depletable', threshold: 0.7 },

  // PANTRY
  FLOUR:         { unit: 'cup', size: 18, type: 'staple',     lowStock: 0.1  },
  CHICKEN_BROTH: { unit: 'oz', size: 32,  type: 'depletable', threshold: 0.8, opens: true },
} as const

export type StandardKey = keyof typeof INGREDIENT_STANDARDS
export type IngredientStandard = (typeof INGREDIENT_STANDARDS)[StandardKey]
