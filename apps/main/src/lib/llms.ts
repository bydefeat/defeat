import { TECH } from "~/config/tech";
import { site } from "~/config/site";
import { LOCALES } from "~/lib/i18n";
import en from "~/locales/en.json";
import vi from "~/locales/vi.json";

type Messages = typeof vi;
const SERVICES = Object.keys(vi.services) as (keyof Messages["services"])[];

const title = (m: Messages) => `${m.hero.titleTop} ${m.hero.titleBefore} ${m.hero.titleAfter}`;
const services = (m: Messages) => SERVICES.map((k) => `- **${m.services[k].title}**: ${m.services[k].desc}`).join("\n");

function section(m: Messages, heading: string) {
  return `## ${heading}\n\n### ${title(m)}\n\n${m.hero.desc}\n\n### ${m.nav.services}\n\n${services(m)}\n\n### ${m.tech.title}\n\n${TECH.map(([, name]) => name).join(", ")}`;
}

export function llmsTxt() {
  return `# ${site.name}

> ${en.hero.desc}

${title(en)}

- Website: ${site.url}
- Languages: ${LOCALES.map((l) => l.name).join(", ")}

## Services

${services(en)}

## Technologies

${TECH.map(([, name]) => name).join(", ")}

## Pages

- [Home](${site.url}/): ${title(en)}

## Optional

- [Full content (English and Vietnamese)](${site.url}/llms-full.txt)
`;
}

export function llmsFullTxt() {
  return `# ${site.name}

> ${en.hero.desc}

- Website: ${site.url}
- Languages: ${LOCALES.map((l) => l.name).join(", ")}

${section(en, "English")}

${section(vi, "Tiếng Việt")}
`;
}

export const textResponse = (body: string) => new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
