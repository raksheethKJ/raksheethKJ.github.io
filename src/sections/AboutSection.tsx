import { ScrollReveal } from '@/components/ScrollReveal';
import { content } from '@/content';

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative mx-auto w-full max-w-6xl border-t border-border px-6 py-24 sm:px-8 md:py-32"
    >
      <div className="max-w-5xl space-y-16">
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold tracking-tight text-muted-foreground md:text-3xl">
            {content.sections.aboutHeading}
          </h2>
          <ScrollReveal
            text={content.profile.summary}
            className="font-[family-name:var(--font-heading)] text-[clamp(1.7rem,3.6vw,2.95rem)] leading-[1.2] font-medium tracking-[-0.02em]"
          />
        </div>

        <div className="grid gap-12 border-t border-border pt-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-16">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              {content.sections.educationHeading}
            </h3>
            <ul className="divide-y divide-border border-y border-border">
              {content.education.map((item) => (
                <li key={item.qualification} className="space-y-1.5 py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-[family-name:var(--font-heading)] text-lg font-medium text-foreground">
                      {item.qualification}
                    </p>
                    <span className="text-sm font-medium tabular-nums text-accent">
                      {item.score}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {item.institution}
                    {item.status ? ` · ${item.status}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              {content.sections.coursesHeading}
            </h3>
            <ul className="divide-y divide-border border-y border-border">
              {content.courses.map((course) => (
                <li key={course.title} className="py-4 text-sm leading-relaxed text-foreground">
                  {course.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
