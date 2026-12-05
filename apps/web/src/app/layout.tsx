import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { navigation } from '@/lib/navigation';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'template-monorepo',
  description: 'Aplicação criada a partir do starter monorepo',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="border-b">
          <nav className="mx-auto flex max-w-4xl items-center gap-6 p-4 text-sm">
            <Link href="/" className="font-semibold">
              template-monorepo
            </Link>
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} className="text-muted-foreground">
                {item.title}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-4xl p-4 py-8">
          <Providers>{children}</Providers>
        </main>
      </body>
    </html>
  );
}
