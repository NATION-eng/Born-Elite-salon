import React from "react";
import { cn } from "@/lib/utils";

interface MarkProps {
  className?: string;
}

/** Custom Born Elite clipper mark — haircuts & male grooming only */
export function ClipperMark({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <path d="M8 3v3M12 3v3M16 3v3" />
      <rect x="6" y="6" width="12" height="5" rx="1.5" />
      <path d="M7.5 11L9 20a1.5 1.5 0 0 0 1.5 1h3A1.5 1.5 0 0 0 15 20l1.5-9" />
      <circle cx="12" cy="15.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Custom Born Elite braid mark — female hair & braiding only */
export function BraidMark({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <path d="M9 3c0 2.5 6 3 6 5.5S9 11.5 9 14s6 3 6 5.5c0 .7-.2 1.2-.6 1.5" />
      <path d="M15 3c0 2.5-6 3-6 5.5S15 11.5 15 14s-6 3-6 5.5c0 .7.2 1.2.6 1.5" />
      <path d="M10.5 21h3" />
    </svg>
  );
}

/** Custom Born Elite comb mark — kids cuts & braids only */
export function CombMark({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <path d="M4 9h16a1 1 0 0 1 1 1v2H3v-2a1 1 0 0 1 1-1Z" />
      <path d="M5 12v5M8 12v5M11 12v5M14 12v5M17 12v5M19 12v4" />
    </svg>
  );
}

/** Custom Born Elite spa oil / nail polish bottle mark — nails, lashes & spa only */
export function SpaBottleMark({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <rect x="9.5" y="3" width="5" height="6" rx="1" />
      <path d="M6.5 12.5A3.5 3.5 0 0 1 10 9h4a3.5 3.5 0 0 1 3.5 3.5V19a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-6.5Z" />
      <path d="M9.5 15h5" />
    </svg>
  );
}

/** Custom Born Elite loyalty stamp mark */
export function StampMark({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 12.5l2.3 2.3 4.8-5.2" />
    </svg>
  );
}

/** Custom Born Elite membership / gift card mark */
export function MemberCardMark({ className }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5", className)}
      aria-hidden="true"
    >
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
      <path d="M7 14.5h4" />
    </svg>
  );
}

export function CategoryMark({
  category,
  className,
}: {
  category: "male" | "female" | "kids" | "spa";
  className?: string;
}) {
  switch (category) {
    case "male":
      return <ClipperMark className={className} />;
    case "female":
      return <BraidMark className={className} />;
    case "kids":
      return <CombMark className={className} />;
    case "spa":
      return <SpaBottleMark className={className} />;
  }
}
