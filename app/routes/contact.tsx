import {
  ArrowUpRightIcon,
  ChatCircleDotsIcon,
  EnvelopeSimpleIcon,
  FacebookLogoIcon,
  GithubLogoIcon,
  MegaphoneIcon,
  PaperPlaneTiltIcon,
  PhoneIcon,
  TelegramLogoIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react';
import { useRef, useState, type FormEvent } from 'react';
import { CARD, FIELD, FOCUS, Page, Reveal, Steps } from '../components/Page';
import { Select } from '../components/Select';
import { toast } from '../components/Toast';
import { CONTACT, SERVICES, SITE, TEXT, useLang } from '../i18n';
import { ACCENT } from '../ui';

const vi = TEXT.vi.contact;
const url = `${SITE}/contact`;

export const meta = () => [
  { title: `${vi.title} | DEFEAT` },
  { name: 'description', content: vi.meta },
  { tagName: 'link', rel: 'canonical', href: url },
  { property: 'og:type', content: 'website' },
  { property: 'og:url', content: url },
  { property: 'og:title', content: `${vi.title} | DEFEAT` },
  { property: 'og:description', content: vi.meta },
  { property: 'og:image', content: `${SITE}/og.png` },
  { name: 'twitter:card', content: 'summary_large_image' },
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      url,
      mainEntity: {
        '@type': 'Organization',
        name: 'DEFEAT',
        url: SITE,
        email: CONTACT.email,
        telephone: CONTACT.tel,
        sameAs: [CONTACT.facebook, CONTACT.github, CONTACT.news],
        contactPoint: { '@type': 'ContactPoint', contactType: 'sales', email: CONTACT.email, telephone: CONTACT.tel, availableLanguage: ['vi', 'en'] },
      },
    },
  },
];

function Channel({ href, icon: I, label, value, ext }: { href: string; icon: typeof PhoneIcon; label: string; value: string; ext?: boolean }) {
  return (
    <a
      href={href}
      {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={`group ${CARD} flex h-full items-center gap-4 p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgb(231_32_35/0.35),0_24px_40px_-24px_rgb(231_32_35/0.45)] ${FOCUS}`}
    >
      <span className="gloss grid size-12 shrink-0 place-items-center rounded-2xl text-white">
        <I weight="fill" className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-(--fg)/55">{label}</span>
        <span className="block truncate font-semibold">{value}</span>
      </span>
      <ArrowUpRightIcon weight="bold" className="size-4 shrink-0 text-(--fg)/30 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#e72023]" />
    </a>
  );
}

function Brief() {
  const lang = useLang();
  const t = TEXT[lang].contact.form;
  const services = TEXT[lang].services;
  const [sent, setSent] = useState(false);
  const [bad, setBad] = useState(false);
  const svc = useRef<{ focus: () => void }>(null);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? '').trim();
    if (!v('service')) {
      setBad(true);
      svc.current?.focus();
      toast(t.servicePick, { kind: 'error' });
      return;
    }
    const body = [`${t.name}: ${v('name')}`, `${t.reach}: ${v('reach')}`, `${t.service}: ${v('service')}`, `${t.budget}: ${v('budget')}`, '', v('message')].join('\n');
    location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`${t.subject} – ${v('name')}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
    toast(t.sent, { desc: CONTACT.email, kind: 'info' });
  };

  const L = 'mb-1.5 block text-sm font-medium';
  return (
    <form onSubmit={submit} className={`${CARD} p-[6px]`}>
      <div className="panel-tint rounded-[22px] p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight font-stretch-125%">{t.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-(--fg)/60">{t.desc}</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <label>
            <span className={L}>{t.name}</span>
            <input name="name" required autoComplete="name" className={FIELD} />
          </label>
          <label>
            <span className={L}>{t.reach}</span>
            <input name="reach" required autoComplete="email" className={FIELD} />
          </label>
          <label onClick={(e) => e.preventDefault()}>
            <span className={L}>{t.service}</span>
            <Select ref={svc} name="service" placeholder={t.servicePick} invalid={bad} onChange={() => setBad(false)} options={[...SERVICES.map((s) => services[s.slug].title), t.other]} className={FIELD} />
          </label>
          <label onClick={(e) => e.preventDefault()}>
            <span className={L}>{t.budget}</span>
            <Select name="budget" defaultValue={t.budgets[t.budgets.length - 1]} options={t.budgets} className={FIELD} />
          </label>
          <label className="sm:col-span-2">
            <span className={L}>{t.message}</span>
            <textarea name="message" required rows={5} placeholder={t.messageHint} className={`${FIELD} resize-y`} />
          </label>
        </div>
        <button type="submit" className={`group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition hover:brightness-110 ${ACCENT} ${FOCUS}`}>
          {t.submit}
          <PaperPlaneTiltIcon weight="fill" className={`size-4 transition-transform duration-500 ${sent ? 'translate-x-1 -translate-y-1' : 'group-hover:translate-x-0.5'}`} />
        </button>
      </div>
    </form>
  );
}

export default function Contact() {
  const lang = useLang();
  const t = TEXT[lang].contact;
  const channels = [
    { href: CONTACT.zalo, icon: ChatCircleDotsIcon, label: t.channels.zalo, value: CONTACT.phone, ext: true },
    { href: CONTACT.telegram, icon: TelegramLogoIcon, label: t.channels.telegram, value: CONTACT.telegramHandle, ext: true },
    { href: `mailto:${CONTACT.email}`, icon: EnvelopeSimpleIcon, label: t.channels.email, value: CONTACT.email },
    { href: `tel:${CONTACT.tel}`, icon: PhoneIcon, label: t.channels.phone, value: CONTACT.phone },
  ];
  const groups = [
    { href: CONTACT.news, icon: MegaphoneIcon, label: t.groups.news },
    { href: CONTACT.chat, icon: UsersThreeIcon, label: t.groups.chat },
    { href: CONTACT.facebook, icon: FacebookLogoIcon, label: 'Facebook' },
    { href: CONTACT.github, icon: GithubLogoIcon, label: 'GitHub' },
  ];

  return (
    <Page lang={lang} title={t.title} desc={t.desc} cta={false}>
      <section className="relative mx-auto grid max-w-7xl gap-10 px-6 pb-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div>
          <Reveal x={-32}>
            <h2 className="text-sm text-(--fg)/50">{t.quick}</h2>
          </Reveal>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {channels.map((c, i) => (
              <li key={c.label}>
                <Reveal x={-32} delay={i * 4} className="h-full">
                  <Channel {...c} />
                </Reveal>
              </li>
            ))}
          </ul>

          <Reveal x={-32} delay={4}>
            <h2 className="mt-10 text-sm text-(--fg)/50">{t.community}</h2>
          </Reveal>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {groups.map(({ href, icon: I, label }, i) => (
              <li key={href}>
                <Reveal x={-24} delay={6 + i * 3}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className={`group inline-flex items-center gap-2 rounded-full bg-(--island) py-2 pr-4 pl-2 text-sm font-medium shadow-[0_0_0_1px_var(--edge)] transition hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgb(231_32_35/0.4)] ${FOCUS}`}
                  >
                    <span className="grid size-7 place-items-center rounded-full bg-(--fg) text-(--bg) transition-colors group-hover:bg-[#e72023] group-hover:text-white">
                      <I weight="fill" className="size-3.5" />
                    </span>
                    {label}
                  </a>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <Reveal x={40} className="lg:sticky lg:top-28 lg:self-start">
          <Brief />
        </Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-20 pb-8">
        <Reveal x={-32}>
          <h2 className="text-3xl font-semibold tracking-tight font-stretch-125% sm:text-4xl">{t.stepsTitle}</h2>
        </Reveal>
        <div className="mt-8">
          <Steps items={t.steps} />
        </div>
      </section>
    </Page>
  );
}
