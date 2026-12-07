import { SiteHeader } from "~/components/site-header";
import { pageMeta } from "~/config/site";
import { Brief, Channels, ContactHero, Faq, Steps } from "~/features/contact/contact";
import { SiteFooter } from "~/features/home/cta";
import vi from "~/locales/vi.json";

export const meta = () => pageMeta({ title: vi.contactPage.title, description: vi.contactPage.meta, path: "/contact" });

export default function Contact() {
  return (
    <>
      <main>
        <ContactHero />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-5 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div className="lg:pt-2">
            <Channels />
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Brief />
          </div>
        </div>
        <Steps />
        <Faq />
      </main>
      <SiteFooter />
      <SiteHeader />
    </>
  );
}
