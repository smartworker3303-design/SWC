export default function RootLoading() {
  return (
    <div className="min-h-screen bg-transparent text-white font-sans py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      <div className="space-y-3">
        <div className="h-6 w-48 rounded-full skeleton-shimmer bg-luxury-charcoal" />
        <div className="h-10 w-80 max-w-full rounded skeleton-shimmer bg-luxury-charcoal" />
        <div className="h-4 w-96 max-w-full rounded skeleton-shimmer bg-luxury-charcoal" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="glass-panel overflow-hidden flex flex-col">
            <div className="h-72 w-full skeleton-shimmer border-b border-gold-500/10 bg-luxury-charcoal" />
            <div className="p-6 flex flex-col gap-3">
              <div className="h-2.5 w-24 rounded skeleton-shimmer bg-luxury-charcoal" />
              <div className="h-4 w-4/5 rounded skeleton-shimmer bg-luxury-charcoal" />
              <div className="h-5 w-24 rounded skeleton-shimmer bg-luxury-charcoal mt-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
