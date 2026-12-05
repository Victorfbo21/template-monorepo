# syntax=docker/dockerfile:1
# O contexto do build é a raiz do monorepo: docker build -f apps/api/Dockerfile .

FROM node:24-slim AS base
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV CI=true HUSKY=0 COREPACK_ENABLE_DOWNLOAD_PROMPT=0 TURBO_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

# Reduz o monorepo ao que a API usa.
FROM base AS pruner
COPY . .
RUN pnpm dlx turbo@2.11.13 prune @repo/api --docker

FROM base AS builder
COPY --from=pruner /app/out/json/ .
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
COPY --from=pruner /app/out/full/ .
RUN pnpm turbo run build --filter=@repo/api
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm --filter=@repo/api deploy --prod --legacy /prod

FROM node:24-slim AS runner
ENV NODE_ENV=production PORT=3333
WORKDIR /app
COPY --from=builder /prod .
USER node
EXPOSE 3333
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+process.env.PORT+'/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "dist/server.js"]
