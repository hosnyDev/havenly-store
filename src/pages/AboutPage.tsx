import { CtaBand } from '../components/home/CtaBand';
import { SectionHeading } from '../components/home/SectionHeading';
import { ProductImage } from '../components/product/ProductImage';
import { Icon, type IconName } from '../components/ui/Icon';
import { benefits, milestones, openRoles, stats, story, team, values } from '../content/about';
import { company } from '../content/company';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';

function initials(name: string) {
  return name
    .split(' ')
    .map((part: string) => part[0])
    .join('');
}

export function AboutPage() {
  usePageTitle('About us');
  return (
    <>
      <section className="relative overflow-hidden bg-night-900 text-white">
        <div
          aria-hidden="true"
          className="absolute -top-40 right-[-10%] size-[520px] rounded-full bg-accent/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-[-30%] left-[-10%] size-[420px] rounded-full bg-glow/10 blur-3xl"
        />
        <div className={cn(container, 'relative py-16 sm:py-24')}>
          <p className="text-sm font-bold tracking-[0.18em] text-glow uppercase">About Havenly</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-[-0.035em] sm:text-6xl sm:leading-[1.05]">
            Security that feels like home.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-night-muted sm:text-xl">
            We started Havenly because protecting your home shouldn’t take a contract, a technician
            or a 40-page manual. Just good gear, honest prices and people who care.
          </p>
          <dl className="mt-12 grid grid-cols-2 gap-3 sm:mt-16 lg:grid-cols-4">
            {stats.map((stat: (typeof stats)[number]) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse rounded-2xl bg-white/6 p-5 ring-1 ring-white/12 backdrop-blur-sm sm:p-6"
              >
                <dt className="mt-1 text-sm text-night-muted">{stat.label}</dt>
                <dd className="text-3xl font-extrabold tracking-tight sm:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        aria-labelledby="story-title"
        className={cn(container, 'grid items-center gap-12 py-20 sm:py-24 lg:grid-cols-2')}
      >
        <div>
          <SectionHeading
            id="story-title"
            eyebrow="Our story"
            title="It started with a break-in and a bad quote."
          />
          <div className="mt-6 flex flex-col gap-4 text-lg leading-relaxed text-ink-muted">
            {story.map((paragraph: string) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div aria-hidden="true" className="relative">
          <div className="grid grid-cols-2 gap-4">
            <ProductImage
              src="/images/products/wyze-cam-v4.webp"
              className="aspect-square rounded-[2rem] bg-white shadow-card"
              imgClassName="p-8"
            />
            <ProductImage
              src="/images/products/wyze-cam-pan-v3.webp"
              className="mt-12 aspect-square rounded-[2rem] bg-white shadow-card"
              imgClassName="p-8"
            />
            <ProductImage
              src="/images/products/wyze-duo-cam-doorbell.webp"
              className="-mt-12 aspect-square rounded-[2rem] bg-white shadow-card"
              imgClassName="p-8"
            />
            <ProductImage
              src="/images/products/wyze-sense-motion-sensor.webp"
              className="aspect-square rounded-[2rem] bg-white shadow-card"
              imgClassName="p-10"
            />
          </div>
          <figure className="absolute bottom-[-1.5rem] left-1/2 w-[85%] -translate-x-1/2 rounded-2xl bg-night-900 p-5 text-white shadow-lift sm:w-[70%]">
            <blockquote className="text-[15px] leading-snug font-semibold">
              “We built the store we wished existed when we needed it.”
            </blockquote>
            <figcaption className="mt-2 text-sm text-night-muted">
              Maya Okafor, co-founder
            </figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="values-title" className="bg-canvas py-20 sm:py-24">
        <div className={container}>
          <SectionHeading
            id="values-title"
            eyebrow="What we believe"
            title="Four promises, kept every day."
            align="center"
          />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value: (typeof values)[number]) => (
              <li key={value.title} className="rounded-3xl bg-white p-6 shadow-card sm:p-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent">
                  <Icon name={value.icon as IconName} className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold">{value.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{value.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="milestones-title" className={cn(container, 'py-20 sm:py-24')}>
        <SectionHeading
          id="milestones-title"
          eyebrow="The journey"
          title="Seven years, one idea."
        />
        <ol className="mt-12 grid gap-8 md:grid-cols-5 md:gap-4">
          {milestones.map((milestone: (typeof milestones)[number], position: number) => (
            <li key={milestone.year} className="relative pl-8 md:pt-10 md:pl-0">
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-1 left-0 size-4 rounded-full ring-4 ring-accent-soft md:top-0',
                  position === milestones.length - 1 ? 'bg-glow' : 'bg-accent',
                )}
              />
              {position < milestones.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-6 bottom-[-2rem] left-[7px] w-0.5 bg-line md:top-[7px] md:right-[-1rem] md:bottom-auto md:left-6 md:h-0.5 md:w-auto"
                />
              )}
              <p className="text-sm font-bold text-accent tabular">{milestone.year}</p>
              <h3 className="mt-1 text-lg font-bold">{milestone.title}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-ink-muted">{milestone.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="team-title" className="bg-canvas py-20 sm:py-24">
        <div className={container}>
          <SectionHeading
            id="team-title"
            eyebrow="The team"
            title="The people behind your peace of mind."
            body="A small team in Portland, Oregon, plus a few remote friends."
          />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((person: (typeof team)[number]) => (
              <li key={person.name} className="flex gap-5 rounded-3xl bg-white p-6 shadow-card">
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-xl font-extrabold text-white',
                    person.tone,
                  )}
                >
                  {initials(person.name)}
                </span>
                <div>
                  <h3 className="text-lg font-bold">{person.name}</h3>
                  <p className="text-sm font-semibold text-accent-strong">{person.role}</p>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{person.bio}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="careers"
        aria-labelledby="careers-title"
        className={cn(container, 'scroll-mt-24 py-20 sm:py-24')}
      >
        <div className="grid gap-10 rounded-[2.5rem] bg-night-900 p-8 text-white sm:p-12 lg:grid-cols-[1fr_1.2fr] lg:p-16">
          <div>
            <SectionHeading
              id="careers-title"
              eyebrow="Careers"
              title="Help us protect the next million homes."
              tone="dark"
            />
            <ul className="mt-8 flex flex-col gap-3">
              {benefits.map((benefit: string) => (
                <li key={benefit} className="flex items-start gap-3 text-night-muted">
                  <Icon name="check" className="mt-0.5 size-5 shrink-0 text-glow" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-[0.18em] text-night-muted uppercase">
              Open roles
            </h3>
            <ul className="mt-4 flex flex-col gap-3">
              {openRoles.map((role: (typeof openRoles)[number]) => (
                <li
                  key={role.title}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/6 p-5 ring-1 ring-white/12"
                >
                  <div>
                    <p className="font-semibold">{role.title}</p>
                    <p className="mt-0.5 text-sm text-night-muted">
                      {role.team} · {role.location}
                    </p>
                  </div>
                  <a
                    href={`mailto:${company.emails.careers}?subject=${encodeURIComponent(`Application: ${role.title}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-night-900 transition hover:bg-glow"
                  >
                    Apply <span className="sr-only">for {role.title}</span>
                    <Icon name="arrowRight" className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-night-muted">
              Don’t see your role? Write to{' '}
              <a
                href={`mailto:${company.emails.careers}`}
                className="font-semibold text-white underline-offset-2 hover:underline"
              >
                {company.emails.careers}
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
