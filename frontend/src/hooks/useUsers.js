import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createUserRequest,
  getUsersRequest,
  updateUserRequest,
} from '@/services/user.service';

export const USERS_QUERY_KEY = ['users'];

export function useStaffUsers() {
  return useQuery({
    queryKey: USERS_QUERY_KEY,
    queryFn: getUsersRequest,
  });
}

export function useCreateStaffUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUserRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
    },
  });
}

export function useUpdateStaffUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
    },
  });
}
