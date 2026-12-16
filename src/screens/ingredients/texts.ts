import type { NamedEntityTexts } from '@/features/crud';
import { LeafyGreenIcon } from 'lucide-react';

export const ingredientTexts: NamedEntityTexts = {
  icon: LeafyGreenIcon,
  label: 'Название ингредиента',
  entityName: 'ингредиент',
  conflictMessage: 'Ингредиент с таким названием уже существует',
  createTriggerText: 'Создать ингредиент',
  createTitle: 'Создание ингредиента',
  createDescription: 'Укажите название нового ингредиента',
  updateTitle: 'Обновление ингредиента',
  updateDescription: 'Измените название ингредиента',
  editAriaLabel: 'Редактировать ингредиент',
};
