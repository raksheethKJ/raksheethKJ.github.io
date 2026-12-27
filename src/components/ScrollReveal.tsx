import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMemo, useRef } from 'react';
import { useMotionPreference } from '@/hooks/useMotionPreference';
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
 * - Uses transform (y) and opacity only; readable if JS fails or motion paused.
 */
export function ScrollReveal({
  text,
  baseOpacity = 0.18,
  className,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { reduced } = useMotionPreference();
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container || reduced) return;

      const wordEls = container.querySelectorAll<HTMLSpanElement>('[data-reveal-word]');
      if (wordEls.length === 0) return;

      gsap.fromTo(
        wordEls,
        { opacity: baseOpacity, y: 12 },
        {
          opacity: 1,
          y: 0,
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
    { scope: containerRef, dependencies: [text, baseOpacity, reduced] },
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
