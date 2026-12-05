import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { UsersView } from './users-view';

const alice = {
  id: 1,
  name: 'Alice',
  email: 'alice@example.com',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const page = (data: unknown[]) => ({ data, meta: { page: 1, limit: 10, total: data.length } });

function renderView(handler: (url: string, init?: RequestInit) => Response) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => handler(url, init));
  vi.stubGlobal('fetch', fetchMock);

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <UsersView />
    </QueryClientProvider>,
  );

  return fetchMock;
}

describe('UsersView', () => {
  it('lista os usuários vindos da API', async () => {
    renderView(() => Response.json(page([alice])));

    expect(await screen.findByText('alice@example.com')).toBeInTheDocument();
  });

  it('valida o formulário antes de chamar a API', async () => {
    const fetchMock = renderView(() => Response.json(page([])));
    await screen.findByText('Nenhum usuário encontrado.');

    await userEvent.click(screen.getByRole('button', { name: 'Adicionar usuário' }));

    expect(screen.getByText('O nome deve ter pelo menos 2 caracteres')).toBeInTheDocument();
    expect(screen.getByText('E-mail inválido')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('mostra a mensagem de erro devolvida pela API', async () => {
    renderView((_url, init) =>
      init?.method === 'POST'
        ? Response.json({ message: 'Já existe um usuário com este e-mail' }, { status: 409 })
        : Response.json(page([])),
    );

    await userEvent.type(screen.getByLabelText('Nome'), 'Alice');
    await userEvent.type(screen.getByLabelText('E-mail'), 'alice@example.com');
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar usuário' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe um usuário com este e-mail',
    );
  });
});
