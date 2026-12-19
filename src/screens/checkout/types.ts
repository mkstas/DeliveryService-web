import type { Order, OrderDish } from '@/shared/api';

export type CreateOrderData = {
  status: string;
  address: string;
  deliveryLatitude: number;
  deliveryLongitude: number;
  cardNumber: string;
  cost: number;
  details: OrderDish[];
  comment: string | null;
};

export type OrderStatus = Order['status'];
