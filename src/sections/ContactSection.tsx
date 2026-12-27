import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Copy, Download, Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/Button';
import { content } from '@/content';
import { resolvePublicUrl } from '@/lib/assetUrl';
import { cn } from '@/lib/utils';

gsap.registerPlugin(useGSAP, ScrollTrigger);

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy fallback.
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false,
  );
  // Start open under reduced motion so all links are immediately visible with no flap animation.
  const [opened, setOpened] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
      : false,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) setOpened(true);
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useGSAP(
    () => {
      if (reducedMotion) return;
      const section = sectionRef.current;
      const seal = sealRef.current;
      if (!section || !seal) return;

      // Warm data record drops onto the envelope seal as #contact scrolls in.
      gsap.fromTo(
        seal,
        { y: -56, rotation: -10, scale: 0.92 },
        {
          y: 0,
          rotation: 0,
          scale: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            end: 'top 42%',
            scrub: 0.45,
          },
        },
      );

      // Automatically open once scrolled into view (works even on tall 1080p/1920px screens).
      ScrollTrigger.create({
        trigger: section,
        start: 'top 85%',
        once: true,
        onEnter: () => setOpened(true),
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] },
  );

  const handleCopyEmail = async () => {
    const ok = await writeToClipboard(content.profile.email);
    if (!ok) return;
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2200);
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative mx-auto w-full max-w-6xl border-t border-border px-6 py-24 sm:px-8 md:py-32"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-10">
        <div className="space-y-3 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {content.sections.navContact}
          </h2>
          <p className="mx-auto max-w-[46ch] text-base leading-relaxed text-muted-foreground">
            {content.contact.lead}
          </p>
        </div>

        {/* Envelope container (pure transform + opacity, zero contact form) */}
        <div className="relative mx-auto w-full pt-8">
          {/* Warm data record landing as the envelope seal */}
          <div className="pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2">
            <div
              ref={sealRef}
              aria-hidden="true"
              className="flex h-8 w-20 items-center justify-between rounded-full border border-foreground/20 bg-accent-warm px-3 shadow-[0_12px_28px_-10px_rgba(242,163,27,0.5)] will-change-transform"
            >
              <span className="size-2 rounded-full bg-page/90" />
              <span className="h-[3px] w-6 rounded-full bg-page/75" />
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-[var(--radius-sheet)] border border-border bg-surface shadow-[var(--glass-shadow)]"
            style={{ perspective: '1000px' }}
          >
            {/* Hinged top envelope flap */}
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none h-16 w-full origin-top border-b border-border bg-surface-elevated transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                opened && 'opacity-65',
              )}
              style={{
                transform: opened ? 'rotateX(-165deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            />

            {/* Letter rising cleanly inside the envelope */}
            <div
              className={cn(
                'relative z-10 space-y-6 p-6 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:p-8',
                opened ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-85',
              )}
            >
              {/* Email row with Copy + "Copied" confirmation */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">
                    {content.contact.emailLabel}
                  </p>
                  <a
                    href={`mailto:${content.profile.email}`}
                    className="inline-flex max-w-full items-center gap-2 break-all font-[family-name:var(--font-heading)] text-lg font-semibold text-foreground underline decoration-accent underline-offset-4 transition-opacity hover:opacity-80 sm:text-xl"
                  >
                    <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{content.profile.email}</span>
                  </a>
                </div>

                <Button
                  variant="quiet"
                  spark
                  onClick={() => void handleCopyEmail()}
                  aria-live="polite"
                >
                  {copied ? (
                    <>
                      <Check className="size-4 text-accent" aria-hidden="true" />
                      {content.contact.copiedLabel}
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden="true" />
                      {content.contact.copyEmailLabel}
                    </>
                  )}
                </Button>
              </div>

              {/* LinkedIn, GitHub, and optional Download resume */}
              <div className="flex flex-wrap items-center gap-4">
                {content.profile.links.map((link) => (
                  <Button key={link.platform} variant="primary" spark asChild>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  </Button>
                ))}

                {content.profile.resumeUrl ? (
                  <Button variant="quiet" spark asChild>
                    <a
                      href={resolvePublicUrl(content.profile.resumeUrl)}
                      download={content.profile.resumeFileName}
                    >
                      <Download className="size-4" aria-hidden="true" />
                      {content.hero.downloadResume}
                    </a>
                  </Button>
                ) : null}
              </div>

              {!reducedMotion ? (
                <div className="pt-1">
                  <button
                    type="button"
                    aria-expanded={opened}
                    onClick={() => setOpened((current) => !current)}
                    className="cursor-pointer text-xs font-medium text-muted-foreground underline underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    {opened
                      ? content.contact.closeEnvelopeLabel
                      : content.contact.openEnvelopeLabel}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
