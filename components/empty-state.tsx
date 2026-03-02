export function EmptyState() {
  return (
    <div className="py-20 flex flex-col items-center text-center gap-8">

      {/* SVG bowl illustration */}
      <div className="relative flex items-center justify-center" aria-hidden="true">
        {/* Outer dashed ring */}
        <div className="absolute size-44 rounded-full border-2 border-dashed border-primary/15" />
        {/* Inner soft fill */}
        <div className="absolute size-28 rounded-full bg-primary/5" />

        {/* Bowl SVG */}
        <svg
          width="96"
          height="80"
          viewBox="0 0 96 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative text-primary"
        >
          {/* Steam wisps */}
          <path
            d="M30 22 C28 17 32 13 30 8"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            className="opacity-40"
          />
          <path
            d="M48 18 C46 12 50 8 48 2"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            className="opacity-55"
          />
          <path
            d="M66 22 C64 17 68 13 66 8"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            className="opacity-40"
          />

          {/* Bowl rim (ellipse top) */}
          <ellipse
            cx="48" cy="38" rx="38" ry="9"
            stroke="currentColor" strokeWidth="2.5" fill="none"
            className="opacity-80"
          />

          {/* Bowl body */}
          <path
            d="M10 38 Q10 68 48 72 Q86 68 86 38"
            stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none"
            className="opacity-80"
          />

          {/* Inner bowl highlight */}
          <path
            d="M20 42 Q20 62 48 65 Q76 62 76 42"
            stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none"
            className="opacity-20"
          />

          {/* Dotted content lines — suggesting ingredients to be added */}
          <line x1="34" y1="50" x2="34" y2="50" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-25" />
          <line x1="42" y1="55" x2="42" y2="55" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-20" />
          <line x1="52" y1="52" x2="52" y2="52" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-25" />
          <line x1="60" y1="50" x2="60" y2="50" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-20" />
        </svg>

        {/* Orbiting accent dots */}
        <div className="absolute size-2 rounded-full bg-accent/50 top-4 right-9" />
        <div className="absolute size-1.5 rounded-full bg-primary/30 bottom-5 right-5" />
        <div className="absolute size-1 rounded-full bg-primary/20 bottom-6 left-8" />
        <div className="absolute size-1.5 rounded-full bg-accent/35 top-6 left-10" />
      </div>

      {/* Copy */}
      <div className="max-w-xs flex flex-col gap-2.5">
        <p className="font-serif text-2xl text-foreground leading-snug">
          Your kitchen is{" "}
          <span className="text-primary italic">waiting</span>
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
          Add ingredients from your pantry above and we&apos;ll find recipes
          that match what you already have.
        </p>
      </div>

      {/* Step trail */}
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground/55">
        <span>Add ingredients</span>
        <div className="w-4 h-px bg-muted-foreground/25" aria-hidden="true" />
        <span>Get recipes</span>
        <div className="w-4 h-px bg-muted-foreground/25" aria-hidden="true" />
        <span>Cook tonight</span>
      </div>
    </div>
  )
}
