import { Button } from "~/components/shadcn/ui/button";
import { site } from "~/config/site";

export function Hero() {
  return (
    <section className="mx-auto flex min-h-dvh max-w-5xl flex-col items-start justify-center gap-6 px-6">
      <img src="/defeat-text.png" alt={site.name} width={1354} height={279} className="h-8 w-auto" />
      <p className="max-w-xl text-lg text-muted-foreground">{site.description}</p>
      <Button>Liên hệ</Button>
    </section>
  );
}
