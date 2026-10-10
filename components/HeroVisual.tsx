export default function HeroVisual() {
  return (
    <div className="relative mx-auto max-w-lg" aria-hidden="true">
      <div className="relative rounded-2xl bg-surface border border-line shadow-xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-3 w-3 rounded-full bg-red-400" />
          <div className="h-3 w-3 rounded-full bg-yellow-400" />
          <div className="h-3 w-3 rounded-full bg-green-400" />
          <div className="ml-auto h-6 w-24 rounded bg-pale" />
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <svg className="h-6 w-6 text-primary" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="h-3 w-3/4 rounded bg-line" />
              <div className="h-2.5 w-1/2 rounded bg-line mt-2" />
            </div>
          </div>

          <div className="rounded-xl bg-pale p-4">
            <div className="flex items-end gap-2 h-24">
              <div className="flex-1 rounded-t bg-primary/20 h-1/3" />
              <div className="flex-1 rounded-t bg-primary/30 h-1/2" />
              <div className="flex-1 rounded-t bg-primary/40 h-2/3" />
              <div className="flex-1 rounded-t bg-primary/50 h-3/4" />
              <div className="flex-1 rounded-t bg-primary/60 h-full" />
              <div className="flex-1 rounded-t bg-primary/70 h-5/6" />
              <div className="flex-1 rounded-t bg-primary/80 h-4/5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line p-3">
              <div className="h-2.5 w-2/3 rounded bg-line mb-2" />
              <div className="h-4 w-1/2 rounded bg-primary/20" />
            </div>
            <div className="rounded-xl border border-line p-3">
              <div className="h-2.5 w-2/3 rounded bg-line mb-2" />
              <div className="h-4 w-1/2 rounded bg-accent/20" />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -top-4 -right-4 h-24 w-24 rounded-full bg-secondary/20 blur-2xl" />
      <div className="absolute -bottom-4 -left-4 h-32 w-32 rounded-full bg-primary/10 blur-2xl" />
    </div>
  );
}
