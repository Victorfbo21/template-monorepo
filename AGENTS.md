# Guia para desenvolvedores e agentes de IA

## Idioma

Identificadores e mensagens de commit em inglês. Documentação, comentários, textos da interface e
mensagens de erro exibidas ao usuário em português.

## Fluxo de uma requisição

```text
Navegador -> Next (/api/*, proxy) -> Express: routes -> controller -> service -> repository -> SQL Server
```

## API (`apps/api`)

- ESM com `NodeNext`: imports relativos terminam em `.js`.
- Cada feature fica em `src/modules/<nome>/` e exporta um `ApiModule`
  ([src/shared/module.ts](apps/api/src/shared/module.ts)).
  - `controller`: valida a entrada com os schemas de `contracts` e define o status HTTP.
  - `service`: regras de negócio. Não conhece HTTP nem Knex.
  - `repository`: único lugar com consultas Knex.
- O Express 5 encaminha promessas rejeitadas ao tratador de erros: não é preciso `try/catch` nos
  controllers. Para responder 404 ou 409, lance `NotFoundError` ou `ConflictError`.
- Variáveis de ambiente são declaradas e validadas em
  [src/shared/config/env.ts](apps/api/src/shared/config/env.ts). Não leia `process.env` em outros
  pontos.

## Particularidades do SQL Server

- O banco precisa existir antes das migrations (`pnpm db:up` cuida disso em desenvolvimento).
- Garanta unicidade com constraint e trate a violação (`isUniqueViolation`), em vez de consultar
  antes de gravar.
- `whereLike` do Knex força collation sensível a maiúsculas. Use `where(coluna, 'like', padrão)` e
  escape `%`, `_` e `[`.
- `returning()` usa `OUTPUT`, que falha em tabelas com trigger.
- Grave datas em UTC (`SYSUTCDATETIME()`), com `datetime2`.
- Paginação com `offset` exige `orderBy`.

## Migrations

- Crie com `pnpm --filter ./apps/api db:make <nome_em_snake_case>`.
- São registradas **sem extensão**, para o mesmo banco aceitar `.ts` e `.js`.
- Não edite uma migration já aplicada em algum ambiente: crie outra.
- No deploy, a API antiga ainda pode estar no ar enquanto a migration roda. Prefira mudanças
  compatíveis com a versão anterior.

## Web (`apps/web`)

- O navegador só chama caminhos relativos `/api/...`, por meio de
  [src/lib/api-client.ts](apps/web/src/lib/api-client.ts), que valida a resposta com o contrato.
- Dados remotos são lidos e alterados com TanStack Query.
- Código de cada feature em `src/features/<nome>/`; páginas em `src/app/` só compõem a tela.
- Não use `NEXT_PUBLIC_*` para valores que mudam por ambiente: eles são fixados no build.
- Componentes de UI seguem o shadcn: `pnpm dlx shadcn@latest add <componente>` dentro de `apps/web`.

## Criar um módulo novo

1. Schemas e tipos em `packages/contracts/src/<nome>.ts`, exportados no `index.ts`.
2. Migration em `apps/api/src/database/migrations/`.
3. Pasta `apps/api/src/modules/<nome>/` com repository, service, controller, documentação OpenAPI
   e o `ApiModule`.
4. Registre o módulo em `apps/api/src/modules/index.ts`. Rotas e documentação vêm junto.
5. No web, crie `src/features/<nome>/`, a página em `src/app/<nome>/` e o item em
   `src/lib/navigation.ts`.
6. Teste o service sem banco e o comportamento HTTP em `apps/api/test/`.

<!-- example:users:start -->

O módulo de usuários é a referência completa desses passos.

<!-- example:users:end -->

## Antes de concluir uma alteração

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build
pnpm test:integration   # com `pnpm db:up`
```
