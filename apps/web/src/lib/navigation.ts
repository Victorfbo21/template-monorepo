export interface NavigationItem {
  href: `/${string}`;
  title: string;
  description: string;
}

export const navigation: NavigationItem[] = [
  // example:users:start
  { href: '/users', title: 'Usuários', description: 'CRUD de exemplo, do banco até a tela.' },
  // example:users:end
];
