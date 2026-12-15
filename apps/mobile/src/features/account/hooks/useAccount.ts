import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useUserId } from '@/lib/auth';

import { deleteAccount, fetchDisplayName, signOut } from '../api/accountApi';
import { forgetLocalData } from '../logic/forgetLocalData';

export function useDisplayName() {
  const userId = useUserId();
  return useQuery({
    queryKey: ['account', 'name', userId],
    queryFn: () => fetchDisplayName(userId),
  });
}

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: async () => {
      client.clear();
      await forgetLocalData();
    },
  });
}

export function useDeleteAccount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: async () => {
      client.clear();
      await forgetLocalData();
    },
  });
}
