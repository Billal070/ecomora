export default function HeroVisual() {
  return (
    <div className="relative mx-auto max-w-lg" aria-hidden="true">
      <div className="absolute -top-6 -right-6 h-32 w-32 rounded-full bg-gradient-to-br from-secondary/20 to-primary/20 blur-2xl animate-float" />
      <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-gradient-to-tr from-primary/15 to-accent/15 blur-2xl animate-float-delayed" />

      <div className="relative rounded-2xl bg-surface border border-line shadow-card-elevated p-6 sm:p-8">
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/3 to-transparent pointer-events-none" />

        <div className="relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-3 w-3 rounded-full bg-red-400" />
            <div className="h-3 w-3 rounded-full bg-yellow-400" />
            <div className="h-3 w-3 rounded-full bg-green-400" />
            <div className="ml-auto h-6 w-24 rounded-full bg-pale" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-xl bg-pale/50 p-3 border border-line/50">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center">
                <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="h-3 w-3/4 rounded-full bg-line" />
                <div className="h-2.5 w-1/2 rounded-full bg-line mt-2" />
              </div>
            </div>

            <div className="rounded-xl bg-gradient-to-br from-pale to-surface border border-line/50 p-4">
              <div className="flex items-end gap-2 h-24">
                <div className="flex-1 rounded-t-md bg-gradient-to-t from-primary/15 to-primary/25 h-1/3" />
                <div className="flex-1 rounded-t-md bg-gradient-to-t from-primary/20 to-primary/35 h-1/2" />
                <div className="flex-1 rounded-t-md bg-gradient-to-t from-primary/25 to-primary/45 h-2/3" />
                <div className="flex-1 rounded-t-md bg-gradient-to-t from-primary/30 to-primary/55 h-3/4" />
                <div className="flex-1 rounded-t-md bg-gradient-to-t from-primary/40 to-primary/70 h-full" />
                <div className="flex-1 rounded-t-md bg-gradient-to-t from-primary/35 to-primary/60 h-5/6" />
                <div className="flex-1 rounded-t-md bg-gradient-to-t from-primary/30 to-primary/50 h-4/5" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-line/50 bg-surface p-3 shadow-card">
                <div className="h-2.5 w-2/3 rounded-full bg-line mb-2" />
                <div className="h-4 w-1/2 rounded-full bg-gradient-to-r from-primary/20 to-primary/30" />
              </div>
              <div className="rounded-xl border border-line/50 bg-surface p-3 shadow-card">
                <div className="h-2.5 w-2/3 rounded-full bg-line mb-2" />
                <div className="h-4 w-1/2 rounded-full bg-gradient-to-r from-accent/20 to-accent/30" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-4 -right-4 rounded-xl bg-surface border border-line shadow-card-hover p-3 animate-float">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
            <svg className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <div>
            <div className="h-2 w-16 rounded-full bg-line" />
            <div className="h-2 w-12 rounded-full bg-line mt-1" />
          </div>
        </div>
      </div>
    </div>
  );
}
