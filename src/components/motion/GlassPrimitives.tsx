"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useHydratedReducedMotion } from "./useHydratedReducedMotion";
import {
  DURATION,
  EASE_CALM,
  EASE_GLASS,
  EASE_SHUTTER,
  SPRING_MAGNETIC,
  VIEWPORT_ONCE,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Masked line-by-line headline reveal (fast start, long soft glass landing).
 * Plays once on intersection; never hides content from screen readers.
 */
export function LineReveal({
  children,
  delay = 0,
  immediate = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const prefersReduced = useHydratedReducedMotion();

  if (prefersReduced) {
    return <span className={cn("block", className)}>{children}</span>;
  }

  return (
    <span className={cn("block overflow-hidden", className)}>
      <motion.span
        className="block"
        initial={{ y: "105%", opacity: 0 }}
        {...(immediate
          ? { animate: { y: "0%", opacity: 1 } }
          : { whileInView: { y: "0%", opacity: 1 }, viewport: VIEWPORT_ONCE })}
        transition={{
          duration: DURATION.heroReveal,
          delay,
          ease: EASE_SHUTTER,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * GPU-composited layered parallax pane.
 * Shifts gently along Y while scrolling through the container, disabled on reduced motion.
 */
export function ParallaxPane({
  children,
  offset = 36,
  className,
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useHydratedReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <motion.div
        style={prefersReduced ? undefined : { y }}
        className="will-change-transform h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Image entrance: enters slightly oversized (1.07) and settles gently to 1.0 once.
 */
export function GlassImageScale({
  children,
  delay = 0,
  immediate = false,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const prefersReduced = useHydratedReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ scale: 1.07, opacity: 0.88 }}
      {...(immediate
        ? { animate: { scale: 1, opacity: 1 } }
        : { whileInView: { scale: 1, opacity: 1 }, viewport: VIEWPORT_ONCE })}
      transition={{
        duration: 0.9,
        delay,
        ease: EASE_SHUTTER,
      }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Number / price count-up that animates ONCE when first scrolled into view.
 * Screen readers immediately see the real formatted final value.
 */
export function CountUpNumber({
  value,
  prefix = "",
  suffix = "",
  durationMs = 850,
  formatLocale = true,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  formatLocale?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const prefersReduced = useHydratedReducedMotion();
  const [display, setDisplay] = useState<number>(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!inView || prefersReduced || hasAnimated.current) return;
    hasAnimated.current = true;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      // ease-out-expo curve
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Math.round(value * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, prefersReduced, value, durationMs]);

  const finalStr = `${prefix}${
    formatLocale ? Math.round(value).toLocaleString("en-NG") : value
  }${suffix}`;
  const currentNum = prefersReduced || !inView ? value : display;
  const shownStr = `${prefix}${
    formatLocale ? Math.round(currentNum).toLocaleString("en-NG") : currentNum
  }${suffix}`;

  return (
    <span ref={ref} aria-label={finalStr} className={className}>
      {shownStr}
    </span>
  );
}

/**
 * Subtle magnetic pull ONLY for primary booking buttons (max +-6px on pointer hover).
 * Automatically disabled on touchscreens and `prefers-reduced-motion`.
 */
export function MagneticButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useHydratedReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, SPRING_MAGNETIC);
  const sy = useSpring(y, SPRING_MAGNETIC);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 12;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 8;
    x.set(Math.max(-6, Math.min(6, dx)));
    y.set(Math.max(-5, Math.min(5, dy)));
  };

  const handlePointerLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={prefersReduced ? undefined : { x: sx, y: sy }}
      className={cn("inline-block will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered card / item rise (55ms stagger within 40-80ms target, plays once).
 */
export function StaggerGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useHydratedReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: DURATION.cardStagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const prefersReduced = useHydratedReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: DURATION.sectionReveal,
            ease: EASE_GLASS,
          },
        },
      }}
      className={cn("will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Horizontal glide showcase that reacts softly to vertical scroll on desktop
 * while preserving native crisp horizontal touch swipe on 390px mobile — zero scroll-jacking.
 */
export function HorizontalGlideTrack({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useHydratedReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const x = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -24]);

  return (
    <div ref={containerRef} className={cn("overflow-hidden", className)}>
      <motion.div
        style={prefersReduced ? undefined : { x }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Celebratory one-time SVG check draw + soft gold ring expansion for confirmations.
 */
export function CelebrationCheck({ className }: { className?: string }) {
  const prefersReduced = useHydratedReducedMotion();

  return (
    <div className={cn("relative inline-flex h-12 w-12 items-center justify-center shrink-0", className)}>
      {!prefersReduced && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 1.55, opacity: 0 }}
          transition={{ duration: 0.75, ease: EASE_GLASS }}
          className="absolute inset-0 rounded-full border-2 border-gold-500"
        />
      )}
      <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 text-white">
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
          <motion.path
            d="M5 13l4 4L19 7"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={prefersReduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE_CALM }}
          />
        </svg>
      </span>
    </div>
  );
}
