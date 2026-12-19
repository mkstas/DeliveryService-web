import type { Order, OrderPart } from '@/shared/api';

export type UpdateOrderStatusData = Pick<Order, 'status'>;

export type UpdateOrderPartStatusData = Pick<OrderPart, 'status'>;

export type AssignOrderPartAddressData = {
  restaurantAddressId: string;
};
