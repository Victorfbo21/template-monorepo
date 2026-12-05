# template-monorepo

Monorepo com **Next.js 16** no front e **Express 5 + Knex** na API, usando **SQL Server**,
TypeScript, pnpm + Turborepo, Docker e GitHub Actions. Web e API podem ser publicados juntos ou
separadamente.

<!-- init:start -->

## Criar um projeto a partir deste starter

1. No GitHub, clique em **Use this template** e clone o novo repositório.
2. Execute `pnpm install` e depois `pnpm init-project`.

O script renomeia o projeto, os pacotes, as imagens e o banco, gera os arquivos `.env`, zera as
versões, remove (se você quiser) o CRUD de exemplo e apaga a si mesmo. Sem perguntas:

```bash
pnpm init-project --name minha-loja --scope loja --remove-example --yes
```

<!-- init:end -->

## Requisitos

- Node.js 24 (`nvm use` lê o `.nvmrc`)
- pnpm 10 (a versão exata vem do campo `packageManager`)
- Docker com Compose. A imagem do SQL Server exige processador x86-64 e cerca de 2 GB de RAM.

## Começar

```bash
pnpm install
pnpm db:up        # cria os .env, sobe o SQL Server e cria o banco
pnpm db:migrate
pnpm db:seed      # opcional: dados de exemplo
pnpm dev
```

| Endereço                           | O que é                      |
| ---------------------------------- | ---------------------------- |
| http://localhost:3000              | Web                          |
| http://localhost:3333/docs         | Documentação OpenAPI da API  |
| http://localhost:3333/health/ready | API e conexão com o banco    |
| http://localhost:3000/health       | Web no ar (não consulta API) |

> **`Login failed for user 'sa'`?** O SQL Server também responde isso quando o banco `DB_NAME`
> ainda não existe: rode `pnpm db:up`. A senha do `sa` é definida na primeira subida; se você a
> mudar depois, apague o volume com `docker compose -f docker/compose.dev.yml down -v`.

## Comandos

| Comando                                   | Função                                         |
| ----------------------------------------- | ---------------------------------------------- |
| `pnpm dev`                                | Web, API e contratos com recarga automática    |
| `pnpm build`                              | Build de tudo                                  |
| `pnpm lint` / `pnpm typecheck`            | ESLint e verificação de tipos                  |
| `pnpm format` / `pnpm format:check`       | Prettier                                       |
| `pnpm test`                               | Testes que não precisam de banco               |
| `pnpm test:integration`                   | API contra o SQL Server (rode `db:up` antes)   |
| `pnpm db:up` / `pnpm db:down`             | Liga e desliga o SQL Server de desenvolvimento |
| `pnpm db:migrate` / `db:rollback`         | Aplica ou reverte migrations                   |
| `pnpm --filter ./apps/api db:make <nome>` | Cria uma migration                             |
| `pnpm --filter ./apps/api db:status`      | Lista migrations aplicadas e pendentes         |
| `pnpm docker:build`                       | Constrói as duas imagens                       |

## Estrutura

```text
apps/
  api/       Express, Knex, migrations e testes
  web/       Next.js (App Router), Tailwind 4, shadcn e TanStack Query
packages/
  contracts/          schemas Zod e tipos usados pelos dois lados
  eslint-config/      configuração compartilhada do ESLint
  typescript-config/  tsconfig base
docker/      Compose de desenvolvimento, da API e do web
compose.yml  deploy conjunto
```

As convenções de código e o passo a passo para criar um módulo estão em [AGENTS.md](AGENTS.md).

## Como o web fala com a API

O navegador chama `/api/*` no próprio Next, que repassa a requisição para `API_URL`
([apps/web/src/lib/proxy.ts](apps/web/src/lib/proxy.ts)). Com isso:

- não há CORS no uso normal;
- `API_URL` é lida em tempo de execução, então a mesma imagem serve qualquer ambiente;
- somente a API acessa o banco.

Se outro cliente precisar chamar a API diretamente pelo navegador, libere a origem em `CORS_ORIGIN`.

## Variáveis de ambiente

| Arquivo         | Usado por                     |
| --------------- | ----------------------------- |
| `apps/api/.env` | API local e SQL Server de dev |
| `apps/web/.env` | Web local                     |
| `.env`          | Deploy com Docker Compose     |

Cada um tem um `.env.example` comentado. `pnpm env:setup` cria os que faltam.

## Testes

Os testes de integração usam um banco separado, `<DB_NAME>_test`, criado e migrado
automaticamente. Eles apagam dados e se recusam a rodar em um banco sem o sufixo `_test`.

## Docker e deploy

São duas imagens, construídas sempre a partir da raiz do repositório. O SQL Server de produção é
**externo**: nenhum Compose de deploy sobe banco.

### Juntos

```bash
pnpm env:setup               # ou copie .env.example para .env
# edite o .env com os dados do SQL Server
docker compose up -d --build
```

O serviço `migrate` roda antes da API. Se ele falhar, a nova versão da API não sobe.

Para usar as imagens publicadas, defina `API_IMAGE`, `API_TAG`, `WEB_IMAGE` e `WEB_TAG` no `.env`:

```bash
docker compose pull
docker compose up -d --no-build
```

### Separados

```bash
docker compose --env-file .env -f docker/compose.api.yml up -d --build
docker compose --env-file .env -f docker/compose.web.yml up -d --build
```

- Em máquinas diferentes, defina `API_URL` no ambiente do web com o endereço da API.
- Na mesma máquina, o Compose avisa sobre "orphan containers", porque os arquivos compartilham o
  nome do projeto (e a rede). Isso é esperado: **não** use `--remove-orphans`.
- Dentro do deploy conjunto, `docker compose up -d --no-deps web` atualiza só o web.

### Sem Compose

```bash
docker build -f apps/api/Dockerfile -t api .
docker build -f apps/web/Dockerfile -t web .

docker run --env-file .env -e NODE_ENV=production api node dist/database/migrate.js latest
docker run --env-file .env -p 3333:3333 api
docker run -e API_URL=https://api.exemplo.com -p 3000:3000 web
```

### Cuidados em produção

- O `compose` publica a porta da API. Se só o web deve alcançá-la, remova o `ports` do serviço.
- Use `DOCS_ENABLED=false` se a documentação não deve ficar exposta.
- Para um SQL Server rodando na própria máquina do Docker, use `DB_HOST=host.docker.internal`. O
  banco de desenvolvimento (`db:up`) escuta apenas em `127.0.0.1` e não é alcançável assim.
- O projeto não traz autenticação. Adicione antes de expor dados reais.

## GitHub Actions

| Workflow             | Quando                     | O que faz                                                 |
| -------------------- | -------------------------- | --------------------------------------------------------- |
| `ci.yml`             | Pull requests              | Commits, formatação, lint, tipos, testes, build e imagens |
| `release.yml`        | Push na `main`             | Roda o CI, publica imagens e mantém os PRs de release     |
| `docker-publish.yml` | Chamado pelo `release.yml` | Publica uma imagem no GHCR                                |

Imagens publicadas em `ghcr.io/<owner>/<repo>-api` e `-web`:

| Tag                 | Origem                              |
| ------------------- | ----------------------------------- |
| `edge`, `sha-xxxxx` | Todo push na `main` que afeta o app |
| `X.Y.Z`, `latest`   | Merge de um PR de release           |

**Nenhum deploy é executado.** Quando o destino for definido, acrescente um job ao `release.yml`.

### Configuração do repositório

1. Em _Settings → Actions → General → Workflow permissions_, marque **Allow GitHub Actions to
   create and approve pull requests** (necessário para o release-please).
2. Use _squash merge_ com o título do PR no padrão
   [Conventional Commits](https://www.conventionalcommits.org/pt-br/): `feat:`, `fix:`, `chore:`...
3. Para exigir o CI antes do merge, proteja a `main`.

### Versões

O [release-please](https://github.com/googleapis/release-please) abre um PR de release por app, com
changelog. Ao fazer o merge, ele cria a tag (`api-v1.2.0`) e a imagem correspondente é publicada.

## Limitações conhecidas

- Mudanças apenas fora de `apps/<app>` (por exemplo em `packages/contracts`) geram imagens `edge`
  novas, mas não abrem release do app.
- O PR aberto pelo release-please com o `GITHUB_TOKEN` não dispara o CI. O CI roda quando o merge
  chega à `main`, antes de qualquer publicação. Se a proteção da `main` exigir o CI no PR, use um
  token de GitHub App ou PAT no release-please.
- **TypeScript 6.0** e **ESLint 9** estão fixados porque `typescript-eslint` ainda não aceita o
  TypeScript 7, e os plugins usados pela configuração do Next ainda não declaram suporte ao
  ESLint 10.
