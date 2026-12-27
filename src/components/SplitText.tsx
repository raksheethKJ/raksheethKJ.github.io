import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { SplitText as GSAPSplitText } from 'gsap/SplitText';
import { useRef, type CSSProperties } from 'react';

gsap.registerPlugin(GSAPSplitText, useGSAP);

export interface SplitTextProps {
  text: string;
  className?: string;
  tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
  stagger?: number;
  duration?: number;
  delay?: number;
  yOffset?: number;
  textAlign?: CSSProperties['textAlign'];
  onComplete?: () => void;
}

/*
 * Adapted from @react-bits/SplitText-TS-TW:
 * - Never hides text via CSS visibility/opacity before JS runs (content remains
 *   readable if JS animation fails).
 * - Triggers immediately on mount so hero name finishes revealing within 1s
 *   (no blocking font-load gate).
 * - Animates transform (y) and opacity only; static under prefers-reduced-motion.
 * - Uses aria-label on the heading with aria-hidden split glyphs for screen readers.
 */
export function SplitText({
  text,
  className = '',
  tag = 'h1',
  stagger = 0.028,
  duration = 0.42,
  delay = 0.04,
  yOffset = 22,
  textAlign,
  onComplete,
}: SplitTextProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const onCompleteRef = useRef(onComplete);

  useGSAP(
    () => {
      onCompleteRef.current = onComplete;
    },
    { dependencies: [onComplete] },
  );

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !text) return;

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      if (reduced) {
        onCompleteRef.current?.();
        return;
      }

      const split = new GSAPSplitText(el, {
        type: 'chars,words',
        aria: 'none',
        charsClass: 'inline-block will-change-transform',
        wordsClass: 'inline-block whitespace-nowrap',
      });

      const targets = split.chars;
      if (!targets.length) {
        split.revert();
        onCompleteRef.current?.();
        return;
      }

      for (const ch of targets) {
        ch.setAttribute('aria-hidden', 'true');
      }

      const tween = gsap.from(targets, {
        y: yOffset,
        opacity: 0,
        duration,
        delay,
        ease: 'power3.out',
        stagger,
        clearProps: 'transform,opacity,willChange',
        onComplete: () => {
          split.revert();
          onCompleteRef.current?.();
        },
      });

      const onVisibilityChange = () => {
        if (document.hidden) {
          tween.progress(1);
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      return () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
        tween.kill();
        split.revert();
      };
    },
    { scope: ref, dependencies: [text, stagger, duration, delay, yOffset] },
  );

  const Tag = tag;

  return (
    <Tag
      ref={ref}
      aria-label={text}
      className={className}
      style={textAlign ? { textAlign } : undefined}
    >
      {text}
    </Tag>
  );
}

export default SplitText;
