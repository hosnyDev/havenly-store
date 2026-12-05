import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ContactForm } from '../components/contact/ContactForm';
import { SectionHeading } from '../components/home/SectionHeading';
import { FaqList } from '../components/ui/FaqList';
import { Icon, type IconName } from '../components/ui/Icon';
import { company } from '../content/company';
import { supportFaqs } from '../content/contact';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';

function ContactCard({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex gap-4 rounded-3xl bg-white p-5 shadow-card sm:flex-col sm:p-6">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent">
        <Icon name={icon} className="size-6" />
      </span>
      <div className="min-w-0">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="mt-1 flex flex-col items-start text-[15px] leading-relaxed text-ink-muted">
          {children}
        </div>
      </div>
    </li>
  );
}

const linkClass = 'font-semibold text-accent-strong underline-offset-2 hover:underline';

export function ContactPage() {
  usePageTitle('Contact us');
  const { address } = company;
  return (
    <>
      <section className="relative overflow-hidden bg-night-900 pb-28 text-white sm:pb-32">
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-accent/25 blur-3xl"
        />
        <div className={cn(container, 'relative pt-16 text-center sm:pt-24')}>
          <p className="text-sm font-bold tracking-[0.18em] text-glow uppercase">Contact</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.035em] sm:text-6xl">
            We’re here to help.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-night-muted sm:text-xl">
            Real people in Portland, seven days a week. {company.replyTime}
          </p>
        </div>
      </section>

      <div className={cn(container, 'relative -mt-20 sm:-mt-24')}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ContactCard icon="phone" title="Call us">
            <a href={company.phone.href} className={linkClass}>
              {company.phone.display}
            </a>
            <p>
              {company.hours[0].days}, {company.hours[0].time}
            </p>
          </ContactCard>
          <ContactCard icon="mail" title="Email us">
            <a href={`mailto:${company.emails.support}`} className={cn(linkClass, 'break-words')}>
              {company.emails.support}
            </a>
            <p>{company.replyTime}</p>
          </ContactCard>
          <ContactCard icon="truck" title="Track an order">
            <p>Order number and email, no account needed.</p>
            <Link to="/track" className={linkClass}>
              Find my order
            </Link>
          </ContactCard>
          <ContactCard icon="sparkles" title="Press and partners">
            <a href={`mailto:${company.emails.press}`} className={cn(linkClass, 'break-words')}>
              {company.emails.press}
            </a>
            <a href={`mailto:${company.emails.partners}`} className={cn(linkClass, 'break-words')}>
              {company.emails.partners}
            </a>
          </ContactCard>
        </ul>
      </div>

      <section
        aria-labelledby="message-title"
        className={cn(container, 'grid items-start gap-8 py-16 sm:py-20 lg:grid-cols-[1.5fr_1fr]')}
      >
        <div className="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line/60 sm:p-10">
          <h2 id="message-title" className="text-2xl font-bold sm:text-3xl">
            Send us a message
          </h2>
          <p className="mt-2 mb-8 text-ink-muted">
            Tell us what’s going on and we’ll get back to you. For order questions, include your
            order number so we can jump straight in.
          </p>
          <ContactForm />
        </div>

        <aside aria-labelledby="visit-title" className="flex flex-col gap-4">
          <div className="overflow-hidden rounded-3xl bg-night-900 text-white">
            <div
              aria-hidden="true"
              className="relative h-44 bg-[linear-gradient(rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:28px_28px]"
            >
              <div className="absolute top-[30%] left-[-10%] h-3 w-[130%] -rotate-12 bg-white/10" />
              <div className="absolute top-0 left-[58%] h-full w-3 rotate-6 bg-white/10" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full">
                <span className="absolute inset-x-0 bottom-0 mx-auto size-10 animate-ping rounded-full bg-glow/30" />
                <Icon name="mapPin" className="relative size-10 text-glow drop-shadow-lg" />
              </div>
            </div>
            <div className="p-6">
              <h2 id="visit-title" className="text-lg font-bold">
                Our Portland home base
              </h2>
              <address className="mt-2 text-[15px] leading-relaxed text-night-muted not-italic">
                {company.legalName}
                <br />
                {address.line1}
                <br />
                {address.city}, {address.region} {address.postalCode}
              </address>
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Icon name="clock" className="size-5 text-accent" /> Support hours
            </h2>
            <dl className="mt-3 flex flex-col gap-2 text-[15px]">
              {company.hours.map((slot: (typeof company.hours)[number]) => (
                <div key={slot.days} className="flex justify-between gap-4">
                  <dt className="text-ink-muted">{slot.days}</dt>
                  <dd className="font-semibold text-ink">{slot.time}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </section>

      <section
        id="faq"
        aria-labelledby="support-faq-title"
        className={cn(
          container,
          'grid scroll-mt-24 gap-10 pb-20 sm:pb-24 lg:grid-cols-[1fr_1.6fr]',
        )}
      >
        <SectionHeading
          id="support-faq-title"
          eyebrow="Support FAQ"
          title="Shipping, returns and warranty."
          body="The quick answers. Anything else, send us a message above."
        />
        <FaqList items={supportFaqs} />
      </section>
    </>
  );
}
