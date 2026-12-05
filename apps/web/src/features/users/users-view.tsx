'use client';

import type { User } from '@repo/contracts';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PAGE_SIZE } from './api';
import { useDeleteUser, useUsers } from './hooks';
import { UserForm } from './user-form';
import { UsersTable } from './users-table';

export function UsersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<User>();
  const users = useUsers({ page, search: search.trim() });
  const remove = useDeleteUser();

  const total = users.data?.meta.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function handleDelete(user: User) {
    if (!window.confirm(`Remover ${user.name}?`)) return;

    remove.mutate(user.id, {
      onSuccess: () => {
        if (editing?.id === user.id) setEditing(undefined);
        // Ao remover o último item de uma página, volta para a anterior.
        if (users.data?.data.length === 1 && page > 1) setPage(page - 1);
      },
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Usuários</h1>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? 'Editar usuário' : 'Novo usuário'}</CardTitle>
        </CardHeader>
        <CardContent>
          <UserForm
            key={editing?.id ?? 'new'}
            user={editing}
            onDone={() => setEditing(undefined)}
          />
        </CardContent>
      </Card>

      <div className="space-y-3">
        <Input
          type="search"
          aria-label="Buscar por nome ou e-mail"
          placeholder="Buscar por nome ou e-mail"
          maxLength={100}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />

        {remove.error && (
          <p role="alert" className="text-destructive text-sm">
            {remove.error.message}
          </p>
        )}

        {users.isPending ? (
          <p className="text-muted-foreground text-sm">Carregando...</p>
        ) : users.isError ? (
          <div role="alert" className="space-y-2">
            <p className="text-destructive text-sm">{users.error.message}</p>
            <Button variant="outline" size="sm" onClick={() => users.refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : (
          <UsersTable users={users.data.data} onEdit={setEditing} onDelete={handleDelete} />
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Página {page} de {pageCount} · {total} no total
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= pageCount}
              onClick={() => setPage(page + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
