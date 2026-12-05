import { proxyRequest } from '@/lib/proxy';

// Não usamos `rewrites` do Next porque o destino ficaria fixado no build.
export const dynamic = 'force-dynamic';

function handler(request: Request) {
  return proxyRequest(request, process.env.API_URL || 'http://localhost:3333');
}

export {
  handler as DELETE,
  handler as GET,
  handler as HEAD,
  handler as OPTIONS,
  handler as PATCH,
  handler as POST,
  handler as PUT,
};
