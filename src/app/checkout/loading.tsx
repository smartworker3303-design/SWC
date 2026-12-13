export default function CheckoutLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 min-h-screen">
      <div className="space-y-3 border-b border-gold-500/10 pb-4">
        <div className="h-4 w-36 rounded skeleton-shimmer bg-luxury-charcoal" />
        <div className="h-8 w-56 rounded skeleton-shimmer bg-luxury-charcoal" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel border border-gold-500/15 p-6 sm:p-7 rounded-xl space-y-4">
            <div className="h-5 w-44 rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="h-10 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-10 rounded skeleton-shimmer bg-luxury-charcoal" />
              <div className="h-10 rounded skeleton-shimmer bg-luxury-charcoal" />
            </div>
          </div>
          <div className="glass-panel border border-gold-500/15 p-6 sm:p-7 rounded-xl space-y-4">
            <div className="h-5 w-52 rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="h-10 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-10 rounded skeleton-shimmer bg-luxury-charcoal" />
              <div className="h-10 rounded skeleton-shimmer bg-luxury-charcoal" />
            </div>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="glass-panel border border-gold-500/20 p-6 sm:p-7 rounded-xl space-y-6">
            <div className="h-6 w-36 rounded skeleton-shimmer bg-luxury-charcoal" />
            <div className="flex gap-4">
              <div className="w-20 h-20 rounded-md skeleton-shimmer bg-luxury-charcoal flex-shrink-0" />
              <div className="flex-grow space-y-2">
                <div className="h-4 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
                <div className="h-3 w-28 rounded skeleton-shimmer bg-luxury-charcoal" />
                <div className="h-4 w-20 rounded skeleton-shimmer bg-luxury-charcoal" />
              </div>
            </div>
            <div className="space-y-3 border-t border-gold-500/10 pt-4">
              <div className="h-4 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
              <div className="h-4 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
              <div className="h-6 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
            </div>
            <div className="h-12 w-full rounded skeleton-shimmer bg-luxury-charcoal" />
          </div>
        </div>
      </div>
    </div>
  );
}
