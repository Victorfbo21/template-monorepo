'use client';

import { CreateUserSchema, type User } from '@repo/contracts';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSaveUser } from './hooks';

type FieldErrors = Partial<Record<'name' | 'email', string>>;

const FIELDS = [
  { name: 'name', label: 'Nome', type: 'text' },
  { name: 'email', label: 'E-mail', type: 'email' },
] as const;

/** Cria um usuário ou, quando `user` é informado, edita o existente. */
export function UserForm({ user, onDone }: { user?: User; onDone?: () => void }) {
  const [values, setValues] = useState({ name: user?.name ?? '', email: user?.email ?? '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const save = useSaveUser();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const result = CreateUserSchema.safeParse(values);

    if (!result.success) {
      setErrors(
        Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])),
      );
      return;
    }

    setErrors({});
    save.mutate(
      { id: user?.id, data: result.data },
      {
        onSuccess: () => {
          setValues({ name: '', email: '' });
          onDone?.();
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.name} className="space-y-1.5">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input
              id={field.name}
              type={field.type}
              value={values[field.name]}
              onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
              aria-invalid={Boolean(errors[field.name])}
              aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
            />
            {errors[field.name] && (
              <p id={`${field.name}-error`} className="text-destructive text-sm">
                {errors[field.name]}
              </p>
            )}
          </div>
        ))}
      </div>

      {save.error && (
        <p role="alert" className="text-destructive text-sm">
          {save.error.message}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Salvando...' : user ? 'Salvar alterações' : 'Adicionar usuário'}
        </Button>
        {user && (
          <Button type="button" variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
