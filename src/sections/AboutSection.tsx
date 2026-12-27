import { ScrollReveal } from '@/components/ScrollReveal';
import { content } from '@/content';

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative mx-auto w-full max-w-6xl border-t border-border pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-20 sm:px-8 md:py-32"
    >
      <div className="max-w-5xl space-y-5 sm:space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-muted-foreground md:text-3xl">
          {content.sections.aboutHeading}
        </h2>
        <ScrollReveal
          text={content.profile.summary}
          className="font-[family-name:var(--font-heading)] text-[clamp(1.25rem,4.6vw,2.95rem)] leading-[1.24] font-medium tracking-[-0.02em]"
        />
      </div>
    </section>
  );
}
