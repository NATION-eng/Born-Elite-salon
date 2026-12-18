"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import { DURATION, EASE_CALM, SPRING_PROGRESS } from "@/lib/motion";
import { useHydratedReducedMotion } from "./useHydratedReducedMotion";

/**
 * Root Glass Motion Provider:
 * - Enforces `prefers-reduced-motion` across all Framer Motion trees (`reducedMotion="user"`).
 * - Drives Lenis silky glass-like momentum on public & customer portal routes (disabled on `/admin`
 *   for crisp native table/form speed, and respects OS reduced motion automatically).
 * - Renders a subtle top hairline gold scroll-progress bar on public routes.
 * - Cross-fades route segments cleanly without white flashes.
 */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useHydratedReducedMotion();
  const isAdmin = pathname.startsWith("/admin");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, SPRING_PROGRESS);

  useEffect(() => {
    if (isAdmin || prefersReduced) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      duration: 1.15,
      smoothWheel: true,
      syncTouch: false, // keep native crisp mobile touch without hijacking
      wheelMultiplier: 0.95,
      autoRaf: true,
      anchors: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });

    return () => {
      lenis.destroy();
    };
  }, [isAdmin, prefersReduced]);

  return (
    <MotionConfig reducedMotion="user">
      {/* Hairline brushed-gold glass scroll progress indicator (public/portals only) */}
      {!isAdmin && !prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX, transformOrigin: "0% 50%" }}
          className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500"
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={prefersReduced ? false : { opacity: 0.92 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? undefined : { opacity: 0.95 }}
          transition={{
            duration: isAdmin ? 0.14 : DURATION.portalStep,
            ease: EASE_CALM,
          }}
          className="flex-1 flex flex-col"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
