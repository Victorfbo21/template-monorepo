import type { HealthResponse } from '@repo/contracts';

export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ status: 'ok' } satisfies HealthResponse);
}
