import { CheckIcon, EnvelopeSimpleIcon, LockKeyIcon, ShieldCheckIcon, TelegramLogoIcon, WarningIcon } from '@phosphor-icons/react';
import { useDeferredValue, useMemo, useState } from 'react';
import { CARD, CopyButton, FIELD, FOCUS, Page, Reveal, Steps } from '../components/Page';
import { BANK, CONTACT, SITE, TEXT, formatVnd, useLang } from '../i18n';
import { vietQrSvg } from '../lib/qr-svg';
import { vietQrPayload } from '../lib/vietqr';

const vi = TEXT.vi.payment;
const url = `${SITE}/payment`;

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
];

function Row({ label, value, mono, copy }: { label: string; value: string; mono?: boolean; copy?: { label: string; done: string } }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-(--edge) py-4 last:border-0">
      <span className="text-sm text-(--fg)/55">{label}</span>
      <span className="flex min-w-0 items-center gap-3">
        <span className={`truncate font-semibold ${mono ? 'font-mono text-lg tracking-wider' : ''}`}>{value}</span>
        {copy && <CopyButton value={value} label={copy.label} done={copy.done} />}
      </span>
    </div>
  );
}

function Account() {
  const lang = useLang();
  const t = TEXT[lang].payment;
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('');
  const note = `DEFEAT ${code || 'XXXX'}`;
  const q = useDeferredValue({ note, amount });
  const qr = useMemo(() => vietQrSvg(vietQrPayload({ bin: BANK.bin, number: BANK.number, amount: Number(q.amount) || undefined, note: q.note }), BANK.bin), [q.note, q.amount]);
  const copy = { label: t.copy, done: t.copied };

  return (
    <div className={`${CARD} grid gap-2 p-[6px] lg:grid-cols-[1.25fr_1fr]`}>
      <div className="p-6 sm:p-8">
        <h2 className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
          <span className="gloss grid size-8 place-items-center rounded-xl text-white">
            <LockKeyIcon weight="fill" className="size-4" />
          </span>
          {t.account}
        </h2>
        <div className="mt-5">
          <Row label={t.bank} value={BANK.name} />
          <Row label={t.number} value={BANK.number} mono copy={copy} />
          <Row label={t.holder} value={BANK.holder} copy={copy} />
        </div>

        <div className="mt-6 rounded-2xl bg-(--fg)/[0.03] p-5 shadow-[inset_0_0_0_1px_var(--edge)]">
          <p className="text-sm font-semibold">{t.note}</p>
          <p className="mt-1 text-sm text-(--fg)/55">{t.noteHint}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label>
              <span className="mb-1.5 block text-xs text-(--fg)/55">{t.code}</span>
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20))} placeholder={t.codeHint} className={`${FIELD} font-mono uppercase`} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs text-(--fg)/55">{t.amount}</span>
              <input value={amount} inputMode="numeric" onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder={t.amountHint} className={`${FIELD} tabular-nums`} />
            </label>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-(--island) px-4 py-3 shadow-[0_0_0_1px_var(--edge)]">
            <span className="truncate font-mono font-semibold tracking-wide">{note}</span>
            <CopyButton value={note} label={t.copy} done={t.copied} />
          </div>
          {amount && <p className="mt-3 text-sm text-(--fg)/60">{formatVnd(Number(amount), lang)}</p>}
        </div>
      </div>

      <div className="panel-tint flex flex-col items-center justify-center rounded-[22px] p-8">
        <div className="rounded-3xl bg-white p-4 shadow-[0_24px_48px_-20px_rgb(231_32_35/0.45),0_0_0_1px_rgb(0_0_0/0.05)]">
          <div role="img" aria-label={`VietQR ${BANK.name} ${BANK.number}`} className="size-56 sm:size-58 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: qr }} />
        </div>
        <p className="mt-6 max-w-60 text-center text-sm font-medium">{t.qr}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-(--island)/80 px-3 py-1.5 text-xs text-(--fg)/65 shadow-[0_0_0_1px_var(--edge)]">
          <ShieldCheckIcon weight="fill" className="size-3.5 text-[#22c55e]" />
          {t.badge}
        </span>
      </div>
    </div>
  );
}

export default function Payment() {
  const lang = useLang();
  const t = TEXT[lang].payment;

  return (
    <Page lang={lang} title={t.title} desc={t.desc}>
      <section className="relative mx-auto max-w-6xl px-6">
        <Reveal>
          <Account />
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-20">
        <Reveal x={-32}>
          <h2 className="text-3xl font-semibold tracking-tight font-stretch-125% sm:text-4xl">{t.stepsTitle}</h2>
        </Reveal>
        <div className="mt-8">
          <Steps items={t.steps} />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-6 pt-16 md:grid-cols-2">
        <Reveal x={-40} className="h-full">
          <div className={`${CARD} h-full p-7`}>
            <h2 className="text-xl font-semibold tracking-tight">{t.termsTitle}</h2>
            <ul className="mt-5 grid gap-3.5">
              {t.terms.map((x) => (
                <li key={x} className="flex gap-3 text-[15px] leading-relaxed text-(--fg)/75">
                  <span className="gloss mt-0.5 grid size-5 shrink-0 place-items-center rounded-full">
                    <CheckIcon weight="bold" className="size-[11px] text-white" />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal x={40} className="h-full">
          <div className={`${CARD} h-full p-7 shadow-[0_0_0_1px_rgb(245_158_11/0.35)]`}>
            <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <WarningIcon weight="fill" className="size-5 text-[#f59e0b]" />
              {t.safetyTitle}
            </h2>
            <ul className="mt-5 grid gap-3.5">
              {t.safety.map((x) => (
                <li key={x} className="flex gap-3 text-[15px] leading-relaxed text-(--fg)/75">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#f59e0b]" />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-16">
        <Reveal>
          <div className={`${CARD} flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center`}>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{t.help}</h2>
              <p className="mt-1 text-sm text-(--fg)/60">{t.helpDesc}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a href={`mailto:${CONTACT.email}`} className={`inline-flex items-center gap-2 rounded-xl bg-(--island) px-4 py-2.5 text-sm font-semibold shadow-[0_0_0_1px_var(--edge)] transition hover:bg-(--fg)/[0.04] ${FOCUS}`}>
                <EnvelopeSimpleIcon weight="bold" className="size-4" />
                {CONTACT.email}
              </a>
              <a href={CONTACT.telegram} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 rounded-xl bg-(--island) px-4 py-2.5 text-sm font-semibold shadow-[0_0_0_1px_var(--edge)] transition hover:bg-(--fg)/[0.04] ${FOCUS}`}>
                <TelegramLogoIcon weight="fill" className="size-4 text-[#229ed9]" />
                {CONTACT.telegramHandle}
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </Page>
  );
}
