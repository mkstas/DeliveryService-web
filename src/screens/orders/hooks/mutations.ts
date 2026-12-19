import { apiEndpoints, http, queryKeys } from '@/shared/api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AssignOrderPartAddressData, UpdateOrderPartStatusData, UpdateOrderStatusData } from '../types';

type WithId<T> = T & { id: string };
type WithPartId<T> = T & { orderId: string; partId: string };

const useInvalidateOrders = () => {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: queryKeys.orders });
};

export const useUpdateOrderStatus = () => {
  const invalidateOrders = useInvalidateOrders();

  return useMutation({
    mutationFn: ({ id, ...data }: WithId<UpdateOrderStatusData>) =>
      http<void>(apiEndpoints.orders.status(id), { method: 'PATCH', body: data }),
    onSuccess: invalidateOrders,
  });
};

export const useUpdateOrderPartStatus = () => {
  const invalidateOrders = useInvalidateOrders();

  return useMutation({
    mutationFn: ({ orderId, partId, ...data }: WithPartId<UpdateOrderPartStatusData>) =>
      http<void>(apiEndpoints.orders.partStatus(orderId, partId), { method: 'PATCH', body: data }),
    onSuccess: invalidateOrders,
  });
};

export const useAssignOrderPartAddress = () => {
  const invalidateOrders = useInvalidateOrders();

  return useMutation({
    mutationFn: ({ orderId, partId, ...data }: WithPartId<AssignOrderPartAddressData>) =>
      http<void>(apiEndpoints.orders.partAddress(orderId, partId), { method: 'PATCH', body: data }),
    onSuccess: invalidateOrders,
  });
};
