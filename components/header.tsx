"use client"

export function Header() {
  return (
    <header className="relative py-20 text-center overflow-hidden select-none">
      {/* Soft radial glow behind the title */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[320px] rounded-full bg-primary/8 blur-3xl"
        aria-hidden="true"
      />

      {/* Top eyebrow */}
      <div className="relative flex items-center justify-center gap-3 mb-8">
        <div className="h-px w-10 bg-primary/35" aria-hidden="true" />
        <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.32em] text-primary/70">
          Kitchen Discovery
        </span>
        <div className="h-px w-10 bg-primary/35" aria-hidden="true" />
      </div>

      {/* Main headline — split for typographic drama */}
      <div className="relative">
        <p className="font-serif text-5xl md:text-6xl lg:text-7xl text-foreground/80 leading-none tracking-tight">
          What&apos;s for
        </p>

        <div className="flex items-center justify-center gap-4 mt-1">
          <div className="h-px flex-1 max-w-20 bg-primary/20" aria-hidden="true" />
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl text-primary italic leading-none tracking-tight">
            Dinner?
          </h1>
          <div className="h-px flex-1 max-w-20 bg-primary/20" aria-hidden="true" />
        </div>
      </div>

      {/* Tagline */}
      <p className="relative mt-7 font-sans text-base md:text-lg text-muted-foreground max-w-xs mx-auto leading-relaxed text-pretty">
        Tell us what&apos;s in your kitchen — we&apos;ll find something delicious.
      </p>

      {/* Ornamental dots */}
      <div className="relative flex items-center justify-center gap-2 mt-9" aria-hidden="true">
        <span className="block size-1 rounded-full bg-primary/30" />
        <span className="block size-1.5 rounded-full bg-primary/55" />
        <span className="block size-1 rounded-full bg-primary/30" />
      </div>
    </header>
  )
}
