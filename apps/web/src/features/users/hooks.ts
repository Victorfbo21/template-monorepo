import type { CreateUserInput } from '@repo/contracts';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createUser, deleteUser, listUsers, updateUser } from './api';

const USERS_KEY = ['users'] as const;

export function useUsers(query: { page: number; search: string }) {
  return useQuery({
    queryKey: [...USERS_KEY, query],
    queryFn: () => listUsers(query),
    placeholderData: keepPreviousData,
  });
}

export function useSaveUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id?: number; data: CreateUserInput }) =>
      id === undefined ? createUser(data) : updateUser(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: USERS_KEY }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: USERS_KEY }),
  });
}
