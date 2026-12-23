'use client';

import type { OrderPart } from '@/shared/api';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui';
import { type FC } from 'react';
import { useAssignOrderPartAddress, useUpdateOrderPartStatus } from '../hooks/mutations';
import { orderPartNextStatuses, orderStatusLabels } from '../statuses';
import { OrderStatusBadge } from './order-details-dialog';

type OrderPartControlsProps = {
  orderId: string;
  part: OrderPart;
};

export const OrderPartStatusSelect: FC<OrderPartControlsProps> = ({ orderId, part }) => {
  const updateStatus = useUpdateOrderPartStatus();
  const options = orderPartNextStatuses[part.status] ?? [];

  if (options.length === 0) {
    return <OrderStatusBadge status={part.status} />;
  }

  return (
    <Select
      value={part.status}
      disabled={updateStatus.isPending}
      onValueChange={status => {
        if (status && status !== part.status) {
          updateStatus.mutate({ orderId, partId: part.id, status });
        }
      }}
    >
      <SelectTrigger size='sm' className='w-44' aria-label={`Статус позиции ${part.restaurantName}`}>
        <SelectValue>{value => orderStatusLabels[value] ?? value}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map(status => (
          <SelectItem
            key={status}
            value={status}
            disabled={status === 'Delivering' && !part.assignedRestaurantAddressId}
          >
            {orderStatusLabels[status] ?? status}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export const OrderPartAddressSelect: FC<OrderPartControlsProps> = ({ orderId, part }) => {
  const assignAddress = useAssignOrderPartAddress();
  const selectedAddress = part.availableAddresses.find(address => address.id === part.assignedRestaurantAddressId);

  return (
    <Select
      value={part.assignedRestaurantAddressId ?? undefined}
      disabled={assignAddress.isPending || part.availableAddresses.length === 0}
      onValueChange={restaurantAddressId => {
        if (restaurantAddressId && restaurantAddressId !== part.assignedRestaurantAddressId) {
          assignAddress.mutate({ orderId, partId: part.id, restaurantAddressId });
        }
      }}
    >
      <SelectTrigger size='sm' className='w-64' aria-label={`Адрес заведения ${part.restaurantName}`}>
        <SelectValue placeholder='Адрес не назначен'>{selectedAddress?.address}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {part.availableAddresses.map(address => (
          <SelectItem key={address.id} value={address.id}>
            {address.address}
            {address.distanceKmToClient !== null && ` · ${address.distanceKmToClient.toLocaleString('ru-RU')} км`}
            {address.isRecommended && ' · ближайший'}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
