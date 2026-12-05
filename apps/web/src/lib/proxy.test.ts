// @vitest-environment node
import { createServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { text } from 'node:stream/consumers';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { proxyRequest } from './proxy';

let server: Server;
let apiUrl: string;
let received: { request: IncomingMessage; body: string };

beforeAll(async () => {
  server = createServer(async (request, response) => {
    received = { request, body: await text(request) };
    if (request.method === 'DELETE') {
      response.writeHead(204).end();
      return;
    }
    response.writeHead(201, { 'content-type': 'application/json', 'x-origin': 'api' });
    response.end('{"ok":true}');
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  apiUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.close();
});

describe('proxy da API', () => {
  it('preserva método, caminho, query, cabeçalhos e corpo', async () => {
    const response = await proxyRequest(
      new Request('http://web.local/api/items?page=2', {
        method: 'POST',
        headers: { authorization: 'Bearer abc', 'content-type': 'application/json' },
        body: '{"name":"Ação"}',
      }),
      apiUrl,
    );

    expect(received.request.method).toBe('POST');
    expect(received.request.url).toBe('/api/items?page=2');
    expect(received.request.headers.authorization).toBe('Bearer abc');
    expect(received.body).toBe('{"name":"Ação"}');
    expect(response.status).toBe(201);
    expect(response.headers.get('x-origin')).toBe('api');
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it('repassa respostas sem corpo', async () => {
    const response = await proxyRequest(
      new Request('http://web.local/api/items/1', { method: 'DELETE' }),
      apiUrl,
    );

    expect(response.status).toBe(204);
  });

  it('não permite sair do prefixo /api', async () => {
    const response = await proxyRequest(new Request('http://web.local/api/%2e%2e/docs'), apiUrl);

    expect(response.status).toBe(404);
  });

  it('responde 502 quando a API está fora do ar', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await proxyRequest(
      new Request('http://web.local/api/items'),
      'http://127.0.0.1:1',
    );

    expect(response.status).toBe(502);
    log.mockRestore();
  });
});
