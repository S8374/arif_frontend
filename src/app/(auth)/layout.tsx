import Link from 'next/link';
import Image from 'next/image';
import { siteConfig } from '@/config/site';

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4">
            <Link href="/" className="flex items-center gap-2.5" aria-label={`${siteConfig.defaultName} home`}>
              <div className="relative size-10 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/20 shadow-sm">
                <Image src="/logo.png" alt={siteConfig.defaultName} fill sizes="40px" className="object-contain p-0.5" priority unoptimized />
              </div>
              <span className="text-xl font-serif font-bold tracking-tight text-foreground">
                {siteConfig.defaultName}
              </span>
            </Link>
        </div>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 py-12 md:py-20">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
