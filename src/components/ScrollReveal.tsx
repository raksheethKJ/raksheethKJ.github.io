import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMemo, useRef } from 'react';
import { cn } from '@/lib/utils';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export interface ScrollRevealProps {
  text: string;
  baseOpacity?: number;
  className?: string;
}

/*
 * Lean replacement for @react-bits/ScrollReveal-TS-TW:
 * - Zero filter: blur() during or after reveal.
 * - Zero standalone scroll listener (driven solely by ScrollTrigger + Lenis).
 * - Uses useGSAP with scope for StrictMode cleanup.
 * - Hidden/dim start opacity is applied strictly inside JS so text stays fully
 *   readable if JS animation fails or prefers-reduced-motion is enabled.
 */
export function ScrollReveal({
  text,
  baseOpacity = 0.24,
  className,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      if (reduced) return;

      const wordEls = container.querySelectorAll<HTMLSpanElement>('[data-reveal-word]');
      if (wordEls.length === 0) return;

      gsap.fromTo(
        wordEls,
        { opacity: baseOpacity },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.08,
          scrollTrigger: {
            trigger: container,
            start: 'top 84%',
            end: 'bottom 62%',
            scrub: 0.45,
          },
        },
      );
    },
    { scope: containerRef, dependencies: [text, baseOpacity] },
  );

  return (
    <p
      ref={containerRef}
      aria-label={text}
      className={cn('text-foreground', className)}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            data-reveal-word
            aria-hidden="true"
            className="inline-block"
          >
            {word}
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </p>
  );
}
