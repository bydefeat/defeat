import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@defeat/ui/components/accordion";
import { Badge } from "@defeat/ui/components/badge";
import { Button } from "@defeat/ui/components/button";
import { Card } from "@defeat/ui/components/card";
import { Field, FieldLabel } from "@defeat/ui/components/field";
import { Input } from "@defeat/ui/components/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@defeat/ui/components/select";
import { Separator } from "@defeat/ui/components/separator";
import { Textarea } from "@defeat/ui/components/textarea";
import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ArrowIcon, MailIcon, PhoneIcon, TelegramIcon, ZaloIcon } from "~/components/icons";
import { contact } from "~/config/site";
import { FOCUS } from "~/features/hero/hero";
import { SLANT, Upright } from "~/features/home/cta";

const SERVICES = ["software", "web", "mobile", "team", "source", "cloud"] as const;
const FIELD =
  "h-11 rounded-xl border-white/12 bg-white/[0.03] px-3.5 text-[15px] text-white placeholder:text-white/30 focus-visible:border-white/40 focus-visible:ring-white/15 md:text-sm dark:bg-white/[0.03]";
// SelectTrigger sizes itself via data-[size]; override that and its dark hover too.
const SELECT = `${FIELD} w-full data-[size=default]:h-11 data-placeholder:text-white/30 dark:hover:bg-white/[0.05]`;
const MENU = "rounded-xl bg-neutral-950/95 p-1 text-white ring-white/10 backdrop-blur-xl";
const OPTION = "min-h-9 rounded-lg px-2.5 text-white/70 focus:bg-white/[0.06] focus:text-white";
const LABEL = "text-[13px] font-normal text-white/70";

export function ContactHero() {
  const { t } = useTranslation();
  return (
    <section className="relative z-10 px-5 pt-36 pb-16 sm:pt-44">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(60%_70%_at_50%_0%,rgb(255_255_255/0.09),transparent_70%)]"
      />
      <div aria-hidden className="dotfield pointer-events-none absolute inset-x-0 top-0 -z-10 h-[30rem] opacity-40 [--y:20%]" />
      <div className="mx-auto max-w-6xl">
        <p className="text-sm text-white/45">{t("nav.contact")}</p>
        <h1 className="mt-4 max-w-3xl text-[2.4rem] leading-[1.05] font-semibold tracking-tight text-balance text-white sm:text-6xl">
          {t("contactPage.title")}
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-pretty text-white/55 sm:text-base">{t("contactPage.desc")}</p>
      </div>
    </section>
  );
}

function useFlag(ms = 2400) {
  const [on, setOn] = useState<string | null>(null);
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => setOn(null), ms);
    return () => clearTimeout(id);
  }, [on, ms]);
  return [on, setOn] as const;
}

export function Channels() {
  const { t } = useTranslation();
  const items = [
    { key: "zalo", value: contact.phone, href: contact.zalo, Icon: ZaloIcon },
    { key: "telegram", value: contact.telegramHandle, href: contact.telegram, Icon: TelegramIcon },
    { key: "email", value: contact.email, href: `mailto:${contact.email}`, Icon: MailIcon },
    { key: "phone", value: contact.phone, href: `tel:${contact.tel}`, Icon: PhoneIcon },
  ] as const;
  const copy = (value: string) =>
    navigator.clipboard?.writeText(value).then(() => toast(t("contactPage.copied"), { description: value }), () => {});

  return (
    <section aria-labelledby="quick" className="reveal">
      <h2 id="quick" className="text-sm text-white/45">
        {t("contactPage.quick")}
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map(({ key, value, href, Icon }) => {
          const external = href.startsWith("http");
          return (
            <li key={key}>
              <Card className="group relative flex-row items-center gap-0 overflow-visible rounded-2xl bg-white/[0.03] py-0 ring-white/10 transition-colors hover:bg-white/[0.06] hover:ring-white/20">
                <a
                  href={href}
                  {...(external && { target: "_blank", rel: "noopener" })}
                  className={`${FOCUS} flex min-w-0 flex-1 items-center gap-4 rounded-2xl p-4`}
                >
                  <span className="grid size-11 shrink-0 -skew-x-[14deg] place-items-center rounded-[9px] ring-1 ring-white/15 transition-colors group-hover:bg-white group-hover:text-black">
                    <Icon className="size-[18px] skew-x-[14deg]" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-xs text-white/45">{t(`contactPage.channels.${key}`)}</span>
                    <span className="truncate font-semibold tracking-tight text-white tabular-nums">{value}</span>
                  </span>
                </a>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copy(value)}
                  aria-label={`${t("contactPage.copy")}: ${value}`}
                  className="mr-3 text-xs text-white/45 hover:bg-white/[0.08] hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 dark:hover:bg-white/[0.08]"
                >
                  {t("contactPage.copy")}
                </Button>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Brief() {
  const { t } = useTranslation();
  const [sent, setSent] = useFlag(6000);
  const budgets = t("contactPage.form.budgets", { returnObjects: true });

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    const body = [
      `${t("contactPage.form.name")}: ${v("name")}`,
      `${t("contactPage.form.reach")}: ${v("reach")}`,
      `${t("contactPage.form.service")}: ${v("service")}`,
      `${t("contactPage.form.budget")}: ${v("budget")}`,
      "",
      v("message"),
    ].join("\n");
    location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`${t("contactPage.form.subject")} – ${v("name")}`)}&body=${encodeURIComponent(body)}`;
    setSent("1");
  };

  return (
    <form onSubmit={submit} aria-labelledby="brief" className="reveal">
      <Card className="gap-0 rounded-[28px] bg-[#0b0b0b]/90 p-2 ring-white/12 backdrop-blur-xl">
        <div className="rounded-[22px] bg-[radial-gradient(120%_100%_at_100%_0%,rgb(255_255_255/0.07),transparent_60%)] p-5 ring-1 ring-white/8 sm:p-7">
          <h2 id="brief" className="text-2xl font-semibold tracking-tight text-white">
            {t("contactPage.form.title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-pretty text-white/50">{t("contactPage.form.desc")}</p>
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="c-name" className={LABEL}>{t("contactPage.form.name")}</FieldLabel>
              <Input id="c-name" name="name" required autoComplete="name" className={FIELD} />
            </Field>
            <Field>
              <FieldLabel htmlFor="c-reach" className={LABEL}>{t("contactPage.form.reach")}</FieldLabel>
              <Input id="c-reach" name="reach" required autoComplete="email" className={FIELD} />
            </Field>
            <Field>
              <FieldLabel htmlFor="c-service" className={LABEL}>{t("contactPage.form.service")}</FieldLabel>
              <Select name="service" required>
                <SelectTrigger id="c-service" className={SELECT}>
                  <SelectValue placeholder={t("contactPage.form.servicePick")} />
                </SelectTrigger>
                <SelectContent position="popper" className={MENU}>
                  {[...SERVICES.map((k) => t(`services.${k}.title`)), t("contactPage.form.other")].map((v) => (
                    <SelectItem key={v} value={v} className={OPTION}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="c-budget" className={LABEL}>{t("contactPage.form.budget")}</FieldLabel>
              <Select name="budget" defaultValue={budgets.at(-1)}>
                <SelectTrigger id="c-budget" className={SELECT}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" className={MENU}>
                  {budgets.map((b) => (
                    <SelectItem key={b} value={b} className={OPTION}>
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="c-message" className={LABEL}>{t("contactPage.form.message")}</FieldLabel>
              <Textarea
                id="c-message"
                name="message"
                required
                rows={5}
                placeholder={t("contactPage.form.messageHint")}
                className={`${FIELD} min-h-32 resize-y py-3`}
              />
            </Field>
          </div>
          <Button type="submit" variant="brand" className={`${SLANT} mt-7 h-12 w-full px-5 hover:bg-white/85`}>
            <Upright>
              <MailIcon className="size-[18px]" />
              {t("contactPage.form.submit")}
            </Upright>
          </Button>
          <p aria-live="polite" className="mt-3 min-h-4 text-center text-xs text-white/55">
            {sent && `${t("contactPage.form.sent")} · ${contact.email}`}
          </p>
        </div>
      </Card>
    </form>
  );
}

export function Steps() {
  const { t } = useTranslation();
  const steps = t("contactPage.steps", { returnObjects: true });
  return (
    <section aria-labelledby="steps" className="relative z-10 mx-auto max-w-6xl px-5 pt-24">
      <h2 id="steps" className="reveal text-3xl font-semibold tracking-tight text-white sm:text-5xl">
        {t("contactPage.stepsTitle")}
      </h2>
      <ol className="mt-10 grid gap-3 md:grid-cols-3">
        {steps.map((s, i) => (
          <Card key={s.title} role="listitem" className="reveal relative gap-0 rounded-2xl bg-white/[0.03] p-6 ring-white/10">
            <div className="flex items-center gap-3">
              <Badge className={`${SLANT} size-8 bg-white p-0 text-sm font-semibold text-black tabular-nums`}>
                <span className="skew-x-[14deg]">{i + 1}</span>
              </Badge>
              {i < steps.length - 1 && (
                <Separator className="hidden flex-1 bg-transparent bg-[linear-gradient(90deg,rgb(255_255_255/0.25),transparent)] md:block" />
              )}
              {i < steps.length - 1 && <ArrowIcon aria-hidden className="size-4 rotate-90 text-white/30 md:hidden" />}
            </div>
            <h3 className="mt-6 text-lg font-semibold tracking-tight text-white">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">{s.desc}</p>
          </Card>
        ))}
      </ol>
    </section>
  );
}

export function Faq() {
  const { t } = useTranslation();
  const faq = t("contactPage.faq", { returnObjects: true });
  return (
    <section aria-labelledby="faq" className="relative z-10 mx-auto grid max-w-6xl gap-10 px-5 pt-24 pb-28 lg:grid-cols-[1fr_1.6fr]">
      <h2 id="faq" className="reveal text-3xl font-semibold tracking-tight text-white sm:text-5xl">
        {t("contactPage.faqTitle")}
      </h2>
      <Accordion type="single" collapsible className="reveal">
        {faq.map((f) => (
          <AccordionItem key={f.q} value={f.q} className="border-white/10 not-last:border-b">
            <AccordionTrigger className="py-5 text-base text-white hover:no-underline focus-visible:ring-white/40 **:data-[slot=accordion-trigger-icon]:text-white/45">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-[15px] leading-relaxed text-white/60">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
