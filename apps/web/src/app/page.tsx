import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { navigation } from '@/lib/navigation';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Projeto pronto para começar</h1>
        <p className="text-muted-foreground">Next.js no front e Express com Knex na API.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {navigation.map((item) => (
          <Link key={item.href} href={item.href}>
            <Card className="hover:bg-accent transition-colors">
              <CardHeader>
                <CardTitle>{item.title}</CardTitle>
                <CardDescription>{item.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
