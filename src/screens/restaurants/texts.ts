import type { NamedEntityTexts } from '@/features/crud';
import { MapPinIcon } from 'lucide-react';

export const restaurantTexts: NamedEntityTexts = {
  icon: MapPinIcon,
  label: 'Название ресторана',
  entityName: 'ресторан',
  conflictMessage: 'Ресторан с таким названием уже существует',
  createTriggerText: 'Создать ресторан',
  createTitle: 'Создание ресторана',
  createDescription: 'Укажите данные нового ресторана',
  updateTitle: 'Обновление ресторана',
  updateDescription: 'Измените данные ресторана',
  editAriaLabel: 'Редактировать ресторан',
};
