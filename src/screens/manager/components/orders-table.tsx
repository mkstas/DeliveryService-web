'use client';

import type { EntityColumn } from '@/features/crud';
import { getOrderNumber, OrderDetailsDialog, OrderPartAddressSelect, OrderPartStatusSelect } from '@/screens/orders';
import { OrdersByStatus } from '@/screens/orders/components/orders-by-status';
import type { Order, OrderPart } from '@/shared/api';
import { Badge, Button } from '@/shared/ui';
import { type FC, useState } from 'react';
import { ArrowRightIcon } from 'lucide-react';
import { useMyRestaurant, useMyRestaurantOrders } from '../hooks/queries';

const costFormatter = new Intl.NumberFormat('ru-RU', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const OrdersTable: FC = () => {
  const { data, isLoading } = useMyRestaurantOrders();
  const { data: restaurant } = useMyRestaurant();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const getManagedPart = (order: Order): OrderPart | undefined =>
    order.parts.find(part => part.restaurantId === restaurant?.id) ?? order.parts[0];

  const columns: EntityColumn<Order>[] = [
    {
      header: 'Заказ',
      cell: order => <span className='font-mono text-xs'>{getOrderNumber(order.id)}</span>,
    },
    {
      header: 'Статус',
      cell: order => {
        const part = getManagedPart(order);
        return part ? <OrderPartStatusSelect orderId={order.id} part={part} /> : '—';
      },
    },
    {
      header: 'Адрес доставки',
      cell: order => order.address,
    },
    {
      header: 'Адрес заведения',
      cell: order => {
        const part = getManagedPart(order);
        return part ? <OrderPartAddressSelect orderId={order.id} part={part} /> : '—';
      },
    },
    {
      header: 'Стоимость',
      cell: order => costFormatter.format(order.cost),
    },
    {
      header: 'Состав',
      cell: order => {
        const items = getManagedPart(order)?.items ?? [];

        if (items.length === 0) {
          return <span className='text-muted-foreground'>—</span>;
        }

        return (
          <div className='flex flex-wrap gap-1'>
            {items.map(item => (
              <Badge key={item.dishId} variant='outline'>
                {item.dishName} ×{item.quantity}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      header: 'Действия',
      className: 'text-right',
      cellClassName: 'flex justify-end gap-2',
      cell: order => (
        <Button variant='ghost' size='sm' className='gap-1' onClick={() => setSelectedOrder(order)}>
          Подробнее
          <ArrowRightIcon className='size-3.5' />
        </Button>
      ),
    },
  ];

  return (
    <>
      <OrdersByStatus
        orders={data}
        isLoading={isLoading}
        columns={columns}
        emptyMessage='Заказы вашего заведения не найдены'
      />
      <OrderDetailsDialog order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </>
  );
};
