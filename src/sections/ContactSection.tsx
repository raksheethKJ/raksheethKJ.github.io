import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Copy, Download, Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/Button';
import { content } from '@/content';
import { useLayoutMode } from '@/hooks/useLayoutMode';
import { isMotionReduced, useMotionPreference } from '@/hooks/useMotionPreference';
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
  const { reduced: reducedMotion } = useMotionPreference();
  const { isPhone } = useLayoutMode();
  const sectionRef = useRef<HTMLElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const [opened, setOpened] = useState<boolean>(() => isMotionReduced());
  const [copied, setCopied] = useState(false);

  const showOpen = reducedMotion || opened;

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

      // Larger warm data record drop onto the envelope seal as #contact scrolls in.
      gsap.fromTo(
        seal,
        { y: -96, rotation: -18, scale: 0.88 },
        {
          y: 0,
          rotation: 0,
          scale: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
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
      className="relative mx-auto w-full max-w-6xl border-t border-border pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-20 sm:px-8 md:py-32"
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
          {/* Decorative yellow data record landing as the envelope seal */}
          <div className="pointer-events-none absolute top-0 left-1/2 z-30 -translate-x-1/2">
            <div
              ref={sealRef}
              aria-hidden="true"
              className="flex h-9 w-20 items-center justify-between rounded-full border-2 border-foreground bg-accent-warm px-3 shadow-[var(--record-shadow)] will-change-transform"
            >
              <span className="size-2.5 rounded-full bg-page" />
              <span className="h-[4px] w-6 rounded-full bg-page" />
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
                'pointer-events-none h-16 w-full origin-top border-b-2 border-accent bg-page transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                showOpen && 'opacity-70',
              )}
              style={{
                transform: showOpen ? 'rotateX(-165deg)' : 'rotateX(0deg)',
                transformStyle: 'preserve-3d',
              }}
            />

            {/* Letter rising cleanly inside the envelope */}
            <div
              className={cn(
                'relative z-10 space-y-6 p-5 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:p-8',
                showOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-85',
              )}
            >
              {/* Email row with Copy + "Copied" confirmation */}
              <div
                className={cn(
                  'flex gap-4 border-b border-border pb-6',
                  isPhone ? 'flex-col items-stretch' : 'flex-wrap items-center justify-between',
                )}
              >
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
                  className={isPhone ? 'h-12 w-full' : undefined}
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
              <div
                className={cn(
                  isPhone ? 'flex flex-col gap-3' : 'flex flex-wrap items-center gap-4',
                )}
              >
                {content.profile.links.map((link) => (
                  <Button
                    key={link.platform}
                    variant="primary"
                    spark
                    asChild
                    className={isPhone ? 'h-12 w-full' : undefined}
                  >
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
                  <Button
                    variant="quiet"
                    spark
                    asChild
                    className={isPhone ? 'h-12 w-full' : undefined}
                  >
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
                    aria-expanded={showOpen}
                    onClick={() => setOpened((current) => !current)}
                    className="inline-flex min-h-11 cursor-pointer items-center text-xs font-medium text-muted-foreground underline underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    {showOpen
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
