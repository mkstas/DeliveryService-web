'use client';

import { CreateNamedEntityDialog } from '@/features/crud';
import { SearchInput } from '@/shared/ui';
import { useCreateIngredient } from '../hooks/mutations';
import { ingredientTexts } from '../texts';

type IngredientsActionsProps = {
  search: string;
  onSearchChange: (value: string) => void;
};

export const IngredientsActions = ({ search, onSearchChange }: IngredientsActionsProps) => {
  const createIngredient = useCreateIngredient();

  return (
    <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
      <SearchInput
        value={search}
        onChange={event => onSearchChange(event.target.value)}
        placeholder='Поиск по названию'
        aria-label='Поиск ингредиента по названию'
      />
      <CreateNamedEntityDialog
        texts={ingredientTexts}
        onSave={name => createIngredient.mutateAsync({ name })}
        triggerClassName='max-sm:w-full'
      />
    </div>
  );
};
