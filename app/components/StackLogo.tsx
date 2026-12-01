const STACK: [RegExp, string, 'dark' | 'invert' | null][] = [
  [/^next\.?js/i, 'nextdotjs', null],
  [/^react/i, 'react', 'dark'],
  [/^typescript/i, 'typescript', null],
  [/^postgres/i, 'postgresql', null],
  [/^drizzle/i, 'drizzle-orm', 'dark'],
  [/^valkey/i, 'valkey', 'dark'],
  [/^better auth/i, 'better-auth', 'invert'],
  [/^ant design/i, 'ant-design', null],
  [/^mcp|model context/i, 'mcp', 'dark'],
];

export function StackLogo({ name, className = 'size-4' }: { name: string; className?: string }) {
  const hit = STACK.find(([re]) => re.test(name));
  if (!hit) return null;
  const [, key, mode] = hit;
  const img = (src: string, cls: string) => <img src={src} alt="" width={16} height={16} loading="lazy" decoding="async" className={`${className} shrink-0 object-contain ${cls}`} />;
  if (mode === 'dark')
    return (
      <>
        {img(`/stack/${key}.svg`, 'dark:hidden')}
        {img(`/stack/${key}-dark.svg`, 'hidden dark:block')}
      </>
    );
  return img(`/stack/${key}.svg`, mode === 'invert' ? 'dark:invert' : '');
}
