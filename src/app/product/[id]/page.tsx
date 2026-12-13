"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { 
  Heart, 
  Star, 
  MessageSquare, 
  ChevronLeft, 
  ChevronRight,
  Smartphone, 
  Clock, 
  Award,
  ShieldCheck,
  Truck,
  Sparkles,
  Eye,
  ArrowRight,
  ShoppingBag,
  ShoppingCart
} from "lucide-react";
import { useProducts } from "../../../context/ProductsContext";
import { useWishlist } from "../../../context/WishlistContext";
import { getActiveDiscount } from "../../../utils/discount";
import CountdownTimer from "../../../components/CountdownTimer";
import HoverPrefetchLink from "../../../components/HoverPrefetchLink";
import ProductDetailLoading from "./loading";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const { id: rawId } = use(params);
  const router = useRouter();
  const { products, isLoading } = useProducts();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>("");

  // Warm up /checkout route right away so clicking "Order Now" is instant
  useEffect(() => {
    router.prefetch("/checkout");
  }, [router]);

  // Decode URI component so spaces/special characters match correctly
  const decodedId = decodeURIComponent(rawId).trim();

  // Find the product by exact id, decoded id, or case-insensitive match
  const product = products.find(p => 
    p.id === rawId || 
    p.id === decodedId || 
    p.id.toLowerCase() === decodedId.toLowerCase()
  );

  // Derive active color safely without setState inside an effect
  const activeColor =
    product?.colors && product.colors.length > 0
      ? product.colors.includes(selectedColor)
        ? selectedColor
        : product.colors[0]
      : "";

  if (isLoading) {
    return <ProductDetailLoading />;
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 text-center space-y-6">
        <h1 className="font-serif text-3xl font-bold text-gold-500">Timepiece Not Found</h1>
        <p className="text-gray-400 text-sm max-w-md">
          The requested timepiece model ID &quot;{decodedId || rawId}&quot; could not be located in Saleem Watch Center&apos;s catalog.
        </p>
        <Link 
          href="/" 
          className="gold-gradient-bg text-black font-extrabold text-xs uppercase tracking-widest px-6 py-3.5"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const isHandWatch = product.category === "hand-watches";
  const favorite = isInWishlist(product.id);
  const discountInfo = getActiveDiscount(product);
  const specEntries = Object.entries(product.specs || {});
  const hasSpecsOrColors = (product.colors && product.colors.length > 0) || specEntries.length > 0;

  // Extract gallery images (up to 5)
  const galleryImages = (product.images && product.images.length > 0)
    ? product.images
    : (product.image ? [product.image] : []);

  // Get up to 3 related products (same category, excluding current product)
  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const getWhatsAppLink = (productName: string, color?: string) => {
    const colorSpec = color ? ` (Color: ${color})` : "";
    const text = encodeURIComponent(`Hi Saleem Watch Center, I am highly interested in purchasing the "${productName}"${colorSpec} from swc.com. Please share availability details!`);
    return `https://wa.me/923212200321?text=${text}`;
  };

  // Shared details block: placed under gallery on desktop (lg) and below description on mobile
  const specsAndBadgesSection = (
    <div className="space-y-6">
      {/* Luxury badges check */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-gray-900 py-5 text-xs text-gray-400">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-gold-500 flex-shrink-0" />
          <span>100% Genuine Caliber</span>
        </div>
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-gold-500 flex-shrink-0" />
          <span>SWC Official Warranty</span>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-gold-500 flex-shrink-0" />
          <span>Secure Shipping Insured</span>
        </div>
      </div>

      {/* Technical Specifications Table */}
      {hasSpecsOrColors && (
        <div className="space-y-3">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-widest border-b border-gray-900 pb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-gold-500" />
            Technical Specifications
          </h3>
          <div className="border border-gold-500/10 divide-y divide-gray-900">
            {product.colors && product.colors.length > 0 && (
              <div className="grid grid-cols-2 p-3 text-xs bg-luxury-charcoal/20 gap-2">
                <span className="text-gray-500 font-light">Available Colours</span>
                <span className="text-gold-400 font-medium text-right">{product.colors.join(", ")}</span>
              </div>
            )}
            {specEntries.map(([specKey, specVal]) => (
              <div key={specKey} className="grid grid-cols-2 p-3 text-xs bg-luxury-charcoal/20 gap-2">
                <span className="text-gray-500 font-light">{specKey}</span>
                <span className="text-gray-300 font-medium text-right">{specVal}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // Customer Reviews Section
  const customerReviewsSection =
    product.customerReviews && product.customerReviews.length > 0 ? (
      <div className="pt-4 space-y-6">
        <div className="text-left space-y-1 border-b border-gray-900 pb-2">
          <p className="text-gold-500 text-[10px] tracking-widest uppercase font-semibold">Client Endorsements</p>
          <h2 className="font-serif text-xl font-bold">Customer Reviews</h2>
        </div>
        <div className="flex flex-col gap-4">
          {product.customerReviews.map((review) => (
            <div key={review.id} className="glass-panel p-5 text-left flex flex-col space-y-3 relative">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-2">
                    {review.name}
                    {review.verified && (
                      <span className="bg-gold-500/20 text-gold-400 text-[8px] px-1.5 py-0.5 rounded border border-gold-500/30">
                        Verified
                      </span>
                    )}
                  </h4>
                  <p className="text-[9px] text-gray-500">{review.date}</p>
                </div>
                <div className="flex text-gold-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${i < review.rating ? "fill-gold-500" : "text-gray-700"}`} />
                  ))}
                </div>
              </div>
              {review.title && <h5 className="font-serif font-bold text-gold-400 text-xs">{review.title}</h5>}
              <p className="text-gray-300 text-xs italic leading-relaxed">&quot;{review.text}&quot;</p>
              {review.images && review.images.length > 0 && (
                <div className="flex gap-2 pt-2 mt-auto">
                  {review.images.map((img, idx) => (
                    <div key={idx} className="relative w-10 h-10 border border-gold-500/20 rounded overflow-hidden">
                      <Image src={img} alt="Review image" fill className="object-cover" sizes="40px" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <div className="min-h-screen bg-transparent text-white font-sans py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12 text-left">
      
      {/* Navigation breadcrumbs */}
      <div>
        <Link 
          href={
            product.category === "wall-clocks" 
              ? "/wall-clock" 
              : product.subcategory === "womens" 
                ? "/women-watch" 
                : "/"
          } 
          className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gold-400 font-bold uppercase transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to {
            product.category === "wall-clocks" 
              ? "Wall Clocks" 
              : product.subcategory === "womens" 
                ? "Women's Watches" 
                : "Men's Watches"
          }
        </Link>
      </div>

      {/* Product Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        
        {/* Left Image, Thumbnail Gallery & Desktop Details Column */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Main Large Image Display */}
          <div className="relative h-[320px] sm:h-[480px] lg:h-[550px] w-full bg-black border border-gold-500/15 overflow-hidden flex items-center justify-center group shadow-2xl rounded-sm">
            <Image 
              src={galleryImages[selectedImageIndex] || product.image}
              alt={product.name}
              fill
              priority
              quality={95}
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              sizes="(max-width: 1024px) 100vw, 800px"
            />
            {/* Discount Badge */}
            {discountInfo.hasDiscount && (
              <span className="absolute top-4 left-4 bg-gradient-to-r from-red-600 to-amber-600 text-white text-xs font-black tracking-wider uppercase px-3.5 py-1.5 z-10 shadow-xl rounded-sm border border-red-400/40">
                {discountInfo.discountText || `${Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)}% OFF`}
              </span>
            )}
            {product.tag && (
              <span className={`absolute top-4 ${discountInfo.hasDiscount ? "left-28 sm:left-32" : "left-4"} bg-gold-600 text-black text-[9px] font-black tracking-widest uppercase px-3 py-1.5 z-10 shadow-lg`}>
                {product.tag}
              </span>
            )}
            {galleryImages.length > 1 && (
              <span className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-sm border border-gold-500/20 text-gold-400 text-[10px] font-mono font-bold px-2.5 py-1 rounded shadow pointer-events-none">
                {selectedImageIndex + 1} / {galleryImages.length}
              </span>
            )}
            
            {discountInfo.hasDiscount && product.discountExpiresAt && (
              <div className="absolute top-4 right-4 z-20 pointer-events-none transform scale-90 origin-top-right">
                <CountdownTimer expiresAt={product.discountExpiresAt} />
              </div>
            )}
            
            {/* Prev/Next Image Navigation Overlay */}
            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedImageIndex((prev) => (prev === 0 ? galleryImages.length - 1 : prev - 1));
                  }}
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-gold-500/80 hover:text-black text-gold-500 border border-gold-500/30 rounded-full transition-colors z-20"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedImageIndex((prev) => (prev === galleryImages.length - 1 ? 0 : prev + 1));
                  }}
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-gold-500/80 hover:text-black text-gold-500 border border-gold-500/30 rounded-full transition-colors z-20"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Multiple Images Thumbnail Strip (Max 5 Images) */}
          {galleryImages.length > 1 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gold-400 uppercase tracking-widest font-bold">
                  Timepiece Gallery ({galleryImages.length} Views)
                </span>
                <span className="text-[9px] text-gray-500 font-light">Click to switch view</span>
              </div>
              <div className="grid grid-cols-5 gap-3">
                {galleryImages.map((imgUrl, idx) => {
                  const isActive = selectedImageIndex === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative h-20 sm:h-24 bg-black rounded border transition-all cursor-pointer overflow-hidden group ${
                        isActive
                          ? "border-gold-500 ring-2 ring-gold-500/40 shadow-[0_0_15px_rgba(212,175,55,0.3)] scale-[1.02]"
                          : "border-gold-500/15 hover:border-gold-500/40 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.name} view ${idx + 1}`}
                        fill
                        quality={90}
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 20vw, 150px"
                      />
                      {isActive && (
                        <div className="absolute inset-0 bg-gold-500/10 pointer-events-none" />
                      )}
                      <span className={`absolute top-1 left-1 text-[8px] font-bold px-1 rounded ${
                        isActive ? "bg-gold-500 text-black font-black" : "bg-black/70 text-gray-400"
                      }`}>
                        #{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Desktop Only: Fill left-column area under gallery with Badges, Specs & Reviews */}
          <div className="hidden lg:block space-y-6 pt-2">
            {specsAndBadgesSection}
            {customerReviewsSection}
          </div>
        </div>

        {/* Right Details & Actions Column */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Header Metadata */}
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1 text-[10px] text-gold-400 uppercase tracking-widest font-black">
              {isHandWatch ? <Smartphone className="w-3.5 h-3.5 text-gold-500" /> : <Clock className="w-3.5 h-3.5 text-gold-500" />}
              {isHandWatch ? "Executive Wristwatch" : "Luxury Wall Clock"}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {product.name}
            </h1>
            
            {/* Rating */}
            <div className="flex items-center gap-2 text-xs text-gold-500 pt-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${i < Math.floor(product.rating) ? "fill-gold-500 text-gold-500" : "text-gray-700"}`} 
                  />
                ))}
              </div>
              <span className="font-bold text-white pl-1">{product.rating}</span>
              <span className="text-gray-500">({product.reviews} customer reviews)</span>
            </div>
          </div>

          {/* Pricing Banner */}
          <div className="border-y border-gray-900 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest">
                  {discountInfo.hasDiscount && product.originalPrice && product.originalPrice > product.price ? "Promotional Sale Price" : "Premium Price"}
                </span>
                {discountInfo.hasDiscount && (
                  <span className="bg-red-500/20 text-red-400 border border-red-500/40 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                    {discountInfo.discountText || `${Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)}% OFF`}
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl sm:text-4xl font-extrabold text-gold-400">
                  Rs. {discountInfo.price.toLocaleString()}
                </span>
                {discountInfo.hasDiscount && product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-gray-500 line-through text-lg font-mono">
                    Rs. {product.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
              {discountInfo.hasDiscount && product.originalPrice && product.originalPrice > product.price && (
                <p className="text-xs text-green-400 font-semibold flex items-center gap-1 pt-0.5">
                  <span>⚡ Special Savings:</span>
                  <span>Rs. {(product.originalPrice - product.price).toLocaleString()} ({Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% discount)</span>
                </p>
              )}
            </div>
            
            {discountInfo.isTimerActive && discountInfo.expiresAt && (
              <div className="pt-2 sm:pt-0 sm:ml-auto">
                <CountdownTimer 
                  expiresAt={discountInfo.expiresAt} 
                  onExpire={() => window.location.reload()} 
                />
              </div>
            )}
          </div>

          {/* Purchase Actions — Order Now first, Inquire on WhatsApp second, Add to Cart third */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <Link 
                href={`/checkout?productId=${encodeURIComponent(product.id)}&color=${encodeURIComponent(activeColor)}&qty=1`}
                className="flex-1 gold-gradient-bg text-black font-extrabold text-xs tracking-widest uppercase py-4 px-6 text-center flex items-center justify-center gap-2 hover:opacity-90 transition-all cursor-pointer shadow-[0_4px_25px_rgba(212,175,55,0.3)]"
              >
                <ShoppingBag className="w-4 h-4" />
                Order Now
              </Link>
              <a 
                href={getWhatsAppLink(product.name, activeColor)}
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 border border-gold-500 text-gold-500 hover:bg-gold-500 hover:text-black transition-all py-4 px-6 text-xs font-extrabold uppercase tracking-widest text-center flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(212,175,55,0.12)] hover:shadow-[0_4px_25px_rgba(212,175,55,0.35)]"
              >
                <MessageSquare className="w-4 h-4" />
                Inquire on WhatsApp
              </a>
            </div>

            {/* Add to Cart Button */}
            <button 
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`w-full inline-flex items-center justify-center gap-2 border px-5 py-3 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer ${
                favorite 
                  ? "bg-gold-500/15 border-gold-500 text-gold-400" 
                  : "border-gray-800 text-gray-300 hover:border-gold-500/50 hover:text-gold-400 bg-black/40"
              }`}
            >
              <ShoppingCart className={`w-4 h-4 ${favorite ? "text-gold-400" : ""}`} />
              {favorite ? "Added to Cart" : "Add to Cart"}
            </button>
          </div>

          {/* Color Variation Selector if available */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-3 border-y border-gray-900 py-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-gold-500" />
                  Available Watch Colours
                </span>
                {activeColor && (
                  <span className="text-xs text-gold-400 font-semibold font-mono">
                    Selected: <span className="text-white">{activeColor}</span>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((colorName) => {
                  const isSelected = activeColor.toLowerCase() === colorName.toLowerCase();
                  return (
                    <button
                      key={colorName}
                      type="button"
                      onClick={() => setSelectedColor(colorName)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                        isSelected 
                          ? "bg-gold-500 text-black border-gold-400 font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)] scale-105" 
                          : "bg-black/60 text-gray-300 border-gold-500/20 hover:border-gold-500/60 hover:text-white"
                      }`}
                    >
                      <span 
                        className={`w-3 h-3 rounded-full border inline-block ${isSelected ? 'border-black' : 'border-gold-500/40'}`}
                        style={{ 
                          backgroundColor: colorName.toLowerCase().includes("black") ? "#111" 
                            : colorName.toLowerCase().includes("blue") ? "#1e40af"
                            : colorName.toLowerCase().includes("gold") ? "#d4af37"
                            : colorName.toLowerCase().includes("silver") ? "#cbd5e1"
                            : colorName.toLowerCase().includes("rose") ? "#b76e79"
                            : colorName.toLowerCase().includes("green") ? "#065f46"
                            : colorName.toLowerCase().includes("brown") ? "#78350f"
                            : colorName.toLowerCase().includes("white") ? "#ffffff"
                            : "#555"
                        }}
                      />
                      <span>{colorName}</span>
                      {isSelected && <span className="text-[10px] font-bold">✓</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Description */}
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed font-light">
            {product.description}
          </p>

          {/* Mobile Only: Badges, Technical Specs & Customer Reviews after Description */}
          <div className="lg:hidden space-y-6 pt-2">
            {specsAndBadgesSection}
            {customerReviewsSection}
          </div>

        </div>

      </div>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-gray-900 pt-16 space-y-8">
          <div className="text-left space-y-2">
            <p className="text-gold-500 text-xs tracking-widest uppercase font-semibold">Carefully Curated</p>
            <h2 className="font-serif text-2xl font-bold">Related Masterpieces</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {relatedProducts.map((relProduct) => {
              const relFavorite = isInWishlist(relProduct.id);
              const relDiscount = getActiveDiscount(relProduct);
              return (
                <div 
                  key={relProduct.id}
                  className="glass-panel glass-panel-hover overflow-hidden flex flex-col group relative"
                >
                  {/* Discount Badge */}
                  {relDiscount.hasDiscount && (
                    <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 items-start">
                      <span className="bg-gradient-to-r from-red-600 to-amber-600 text-white text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-md border border-red-400/30">
                        {relDiscount.discountText || `${Math.round(((relProduct.originalPrice! - relProduct.price) / relProduct.originalPrice!) * 100)}% OFF`}
                      </span>
                      {relDiscount.isTimerActive && relDiscount.expiresAt && (
                        <CountdownTimer 
                          expiresAt={relDiscount.expiresAt} 
                          onExpire={() => window.location.reload()} 
                        />
                      )}
                    </div>
                  )}

                  <button 
                    onClick={(e) => { e.preventDefault(); toggleWishlist(relProduct.id); }}
                    className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 border border-gold-500/20 text-gold-500 shadow-sm"
                    aria-label="Add to Cart"
                  >
                    <Heart className={`w-3.5 h-3.5 ${relFavorite ? "fill-gold-500" : ""}`} />
                  </button>

                  <HoverPrefetchLink href={`/product/${encodeURIComponent(relProduct.id)}`} className="relative h-60 w-full overflow-hidden bg-black flex items-center justify-center border-b border-gold-500/10">
                    <Image 
                      src={relProduct.image}
                      alt={relProduct.name}
                      fill
                      quality={90}
                      className="object-cover scale-100 group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="bg-gold-500 text-black px-4 py-2 font-extrabold text-[10px] uppercase tracking-widest flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </div>
                    </div>
                  </HoverPrefetchLink>

                  <div className="p-5 space-y-3 flex flex-col justify-between flex-grow">
                    <div className="space-y-1">
                      <h4 className="font-serif text-md font-bold text-white group-hover:text-gold-400 transition-colors">
                        {relProduct.name}
                      </h4>
                      <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="text-gold-400 text-sm font-serif font-bold">
                          Rs. {relDiscount.price.toLocaleString()}
                        </span>
                        {relDiscount.hasDiscount && relProduct.originalPrice && relProduct.originalPrice > relProduct.price && (
                          <span className="text-gray-500 line-through text-xs font-mono">
                            Rs. {relProduct.originalPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <HoverPrefetchLink 
                      href={`/product/${encodeURIComponent(relProduct.id)}`}
                      className="text-[10px] font-extrabold text-gray-400 group-hover:text-gold-400 transition-all uppercase tracking-widest flex items-center gap-1 pt-2 border-t border-gray-900"
                    >
                      View Timepiece
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    </HoverPrefetchLink>
                  </div>

                </div>
              );
            })}
          </div>
        </section>
      )}

    </div>
  );
}
