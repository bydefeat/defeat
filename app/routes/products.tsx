import { Page } from '../components/Page';
import { ProductShowcase } from '../components/ProductsSection';
import { SITE, TEXT, useLang } from '../i18n';
import { listProducts } from '../lib/products';

const vi = TEXT.vi.productsPage;
const url = `${SITE}/products`;

export const meta = () => [
  { title: `${vi.title} | DEFEAT` },
  { name: 'description', content: vi.desc },
  { tagName: 'link', rel: 'canonical', href: url },
  { property: 'og:type', content: 'website' },
  { property: 'og:url', content: url },
  { property: 'og:title', content: `${vi.title} | DEFEAT` },
  { property: 'og:description', content: vi.desc },
  { property: 'og:image', content: `${SITE}/og.png` },
  { name: 'twitter:card', content: 'summary_large_image' },
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: listProducts('vi').map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.meta.title, url: `${SITE}/products/${p.slug}` })),
    },
  },
];

export default function Products() {
  const lang = useLang();
  const p = TEXT[lang].productsPage;
  return (
    <Page lang={lang} title={p.title} desc={p.desc}>
      <section className="relative mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 pb-8">
        {listProducts(lang).map((x) => (
          <ProductShowcase key={x.slug} slug={x.slug} lang={lang} heading="h2" />
        ))}
      </section>
    </Page>
  );
}
