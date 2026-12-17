import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "on-dark" | "on-light";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = "on-dark",
  size = "md",
  showTagline = false,
  className,
}: BrandLogoProps) {
  const isDark = variant === "on-dark";
  const iconDim = size === "sm" ? 28 : size === "lg" ? 44 : 34;

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-[10px] border shrink-0",
          isDark
            ? "bg-[#081629] border-gold-500/45"
            : "bg-[#081629] border-navy-800"
        )}
        style={{ width: iconDim, height: iconDim }}
        aria-hidden="true"
      >
        {/* Gold Scissors + Heritage Crest inspired by Born Elite brand mark */}
        <svg
          viewBox="0 0 48 48"
          className="w-[78%] h-[78%]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M15.5 31.5C12.8 31.5 11 33.4 11 36C11 38.6 12.9 40.5 15.5 40.5C18.2 40.5 20.1 38.5 20.1 36C20.1 34.4 19.3 33.1 18.2 32.3L31 11.5L28 9.5L15.5 31.5Z"
            stroke="#D9B65F"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32.5 31.5C35.2 31.5 37 33.4 37 36C37 38.6 35.1 40.5 32.5 40.5C29.8 40.5 27.9 38.5 27.9 36C27.9 34.4 28.7 33.1 29.8 32.3L17 11.5L20 9.5L32.5 31.5Z"
            stroke="#D9B65F"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="21" r="1.6" fill="#D9B65F" />
          <path
            d="M9 28.5C10.5 24 14 21.5 18 21.5M39 28.5C37.5 24 34 21.5 30 21.5"
            stroke="#C8A24A"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="11.5" cy="23.5" r="1.3" fill="#C8A24A" />
          <circle cx="36.5" cy="23.5" r="1.3" fill="#C8A24A" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif font-semibold tracking-tight",
            size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg",
            isDark ? "text-white" : "text-navy-900"
          )}
        >
          Born Elite
        </span>
        {showTagline && (
          <span
            className={cn(
              "text-[10px] uppercase tracking-[0.2em] mt-1 font-medium",
              isDark ? "text-gold-400" : "text-gold-700"
            )}
          >
            Unisex Salon &amp; Spa
          </span>
        )}
      </span>
    </span>
  );
}
