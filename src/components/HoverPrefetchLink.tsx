"use client";

import Link, { LinkProps } from "next/link";
import { useRouter } from "next/navigation";
import { AnchorHTMLAttributes, ReactNode, useRef } from "react";

type HoverPrefetchLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> &
  LinkProps & {
    children: ReactNode;
    className?: string;
  };

/**
 * Link wrapper that disables eager viewport prefetching for large product grids
 * and instead prefetches the specific target route on hover or touch-start.
 */
export default function HoverPrefetchLink({
  href,
  children,
  onMouseEnter,
  onTouchStart,
  ...rest
}: HoverPrefetchLinkProps) {
  const router = useRouter();
  const prefetchedRef = useRef(false);

  const triggerPrefetch = () => {
    if (prefetchedRef.current) return;
    if (typeof href === "string") {
      prefetchedRef.current = true;
      router.prefetch(href);
    }
  };

  return (
    <Link
      href={href}
      prefetch={false}
      onMouseEnter={(e) => {
        triggerPrefetch();
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        triggerPrefetch();
        onTouchStart?.(e);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
