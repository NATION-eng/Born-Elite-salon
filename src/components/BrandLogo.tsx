import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "on-dark" | "on-light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

/**
 * Official Born Elite Unisex Salon & Spa logo mark & lockup.
 * Uses the authentic logo asset (`born-elite-logo-transparent.png`) on dark surfaces
 * and framed cleanly on the brand blue (`#002768`) on light surfaces.
 */
export function BrandLogo({
  variant = "on-dark",
  size = "md",
  className,
}: BrandLogoProps) {
  const heightClass =
    size === "sm"
      ? "h-10"
      : size === "lg"
      ? "h-16 sm:h-[72px]"
      : "h-11 sm:h-12";

  if (variant === "on-light") {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-[10px] bg-[#002768] px-3 py-1.5 shrink-0 select-none border border-gold-500/35",
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/born-elite-logo.png"
          alt="Born Elite Unisex Salon & Spa"
          className={cn("w-auto object-contain", heightClass)}
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center shrink-0 select-none", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/born-elite-logo-transparent.png"
        alt="Born Elite Unisex Salon & Spa"
        className={cn("w-auto object-contain", heightClass)}
      />
    </span>
  );
}
