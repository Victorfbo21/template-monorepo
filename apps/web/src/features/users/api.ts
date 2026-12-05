import { UserListSchema, UserSchema, type CreateUserInput } from '@repo/contracts';
import { apiFetch, apiSend } from '@/lib/api-client';

export const PAGE_SIZE = 10;

export function listUsers({ page, search }: { page: number; search: string }) {
  const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (search) params.set('search', search);

  return apiFetch(`/api/users?${params}`, UserListSchema);
}

export function createUser(data: CreateUserInput) {
  return apiFetch('/api/users', UserSchema, { method: 'POST', body: JSON.stringify(data) });
}

export function updateUser(id: number, data: CreateUserInput) {
  return apiFetch(`/api/users/${id}`, UserSchema, { method: 'PATCH', body: JSON.stringify(data) });
}

export function deleteUser(id: number) {
  return apiSend(`/api/users/${id}`, { method: 'DELETE' });
}
