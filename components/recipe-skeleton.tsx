export function RecipeSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/55 bg-card">
      {/* Image placeholder */}
      <div className="shimmer aspect-[4/3] w-full" />

      {/* Content */}
      <div className="flex flex-col gap-3.5 p-5">
        {/* Title */}
        <div className="shimmer h-5 w-3/4 rounded-lg" />

        {/* Description lines */}
        <div className="flex flex-col gap-1.5">
          <div className="shimmer h-3.5 w-full rounded-md" />
          <div className="shimmer h-3.5 w-5/6 rounded-md" />
        </div>

        {/* Meta row */}
        <div className="flex gap-3">
          <div className="shimmer h-3.5 w-16 rounded-md" />
          <div className="shimmer h-3.5 w-20 rounded-md" />
        </div>

        {/* Ingredient tag placeholders */}
        <div className="flex flex-wrap gap-1.5">
          <div className="shimmer h-5 w-14 rounded-full" />
          <div className="shimmer h-5 w-20 rounded-full" />
          <div className="shimmer h-5 w-16 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export function RecipeSkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <RecipeSkeleton />
      <RecipeSkeleton />
      <RecipeSkeleton />
    </div>
  )
}
