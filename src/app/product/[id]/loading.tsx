export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen bg-transparent text-white font-sans py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      <div className="h-4 w-40 rounded skeleton-shimmer bg-luxury-charcoal" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="lg:col-span-6 space-y-4">
          <div className="h-[320px] sm:h-[480px] lg:h-[550px] w-full rounded-sm skeleton-shimmer bg-luxury-charcoal border border-gold-500/15" />
          <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 sm:h-24 rounded skeleton-shimmer bg-luxury-charcoal border border-gold-500/10" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 space-y-6">
          <div className="h-3 w-32 rounded skeleton-shimmer bg-luxury-charcoal" />
          <div className="h-10 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
          <div className="h-4 w-40 rounded skeleton-shimmer bg-luxury-charcoal" />
          <div className="border-y border-gray-900 py-5 space-y-2">
            <div className="h-3 w-28 rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="h-9 w-40 rounded skeleton-shimmer bg-luxury-charcoal" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="h-12 rounded-sm skeleton-shimmer bg-luxury-charcoal" />
            <div className="h-12 rounded-sm skeleton-shimmer bg-luxury-charcoal" />
          </div>
          <div className="h-11 w-full rounded-sm skeleton-shimmer bg-luxury-charcoal" />
          <div className="space-y-2 pt-2">
            <div className="h-3.5 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="h-3.5 w-5/6 rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="h-3.5 w-4/6 rounded skeleton-shimmer bg-luxury-charcoal" />
          </div>
        </div>
      </div>
    </div>
  );
}
