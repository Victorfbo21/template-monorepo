import type { ErrorResponse } from '@repo/contracts';

const TIMEOUT_MS = 30_000;

// Cabeçalhos de conexão, que valem só para um salto e não podem ser repassados.
const HOP_BY_HOP = [
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
];

/** Repassa a requisição para a API, preservando método, caminho, query, cabeçalhos e corpo. */
export async function proxyRequest(request: Request, apiUrl: string): Promise<Response> {
  const incoming = new URL(request.url);
  const target = new URL(incoming.pathname + incoming.search, apiUrl);

  // Impede que sequências como `%2e%2e` escapem do prefixo /api.
  if (!target.pathname.startsWith('/api/')) {
    return errorResponse('Rota não encontrada', 404);
  }

  const headers = new Headers(request.headers);
  for (const name of [...HOP_BY_HOP, 'host', 'content-length', 'expect', 'accept-encoding']) {
    headers.delete(name);
  }
  const host = request.headers.get('host');
  if (host && !headers.has('x-forwarded-host')) headers.set('x-forwarded-host', host);

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const init: RequestInit & { duplex?: 'half' } = {
    method: request.method,
    headers,
    redirect: 'manual',
    cache: 'no-store',
    signal: AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT_MS)]),
    ...(hasBody && { body: request.body, duplex: 'half' }),
  };

  let upstream: Response;
  try {
    upstream = await fetch(target, init);
  } catch (error) {
    console.error(`Falha ao acessar a API em ${target.origin}`, error);
    return errorResponse('API indisponível', 502);
  }

  const responseHeaders = new Headers(upstream.headers);
  // O fetch já descompacta o corpo, então esses cabeçalhos deixariam de corresponder.
  for (const name of [...HOP_BY_HOP, 'content-encoding', 'content-length']) {
    responseHeaders.delete(name);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  });
}

function errorResponse(message: string, status: number) {
  return Response.json({ message } satisfies ErrorResponse, { status });
}
