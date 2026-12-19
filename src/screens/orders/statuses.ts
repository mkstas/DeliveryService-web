import type { SelectOption } from '@/features/form';

export const orderStatusOptions: SelectOption[] = [
  { value: 'Created', label: 'Создан' },
  { value: 'Cooking', label: 'Готовится' },
  { value: 'Ready', label: 'Готово к выдаче' },
  { value: 'Delivering', label: 'В пути' },
  { value: 'Completed', label: 'Завершён' },
  { value: 'Cancelled', label: 'Отменён' },
];

export const orderStatusLabels: Record<string, string> = Object.fromEntries(
  orderStatusOptions.map(option => [option.value, option.label]),
);

export const orderPartNextStatuses: Record<string, string[]> = {
  Created: ['Cooking', 'Cancelled'],
  Cooking: ['Ready', 'Cancelled'],
  Ready: ['Delivering', 'Cancelled'],
  Delivering: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};
