'use client';

import type { Ingredient } from '@/shared/api';
import { CheckboxList, SearchInput, Skeleton } from '@/shared/ui';
import { useMemo, useState } from 'react';

type IngredientFilterProps = {
  ingredients?: Ingredient[] | null;
  isLoading?: boolean;
  selectedIds: Set<string>;
  onToggle: (ingredientId: string, checked: boolean) => void;
};

const SKELETON_WIDTHS = ['w-3/4', 'w-2/3', 'w-4/5'];

export const IngredientFilter = ({ ingredients, isLoading, selectedIds, onToggle }: IngredientFilterProps) => {
  const [search, setSearch] = useState('');

  const visibleIngredients = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase('ru-RU');

    return [...(ingredients ?? [])]
      .filter(ingredient => ingredient.name.toLocaleLowerCase('ru-RU').includes(normalized))
      .sort((left, right) => left.name.localeCompare(right.name, 'ru', { sensitivity: 'base' }));
  }, [ingredients, search]);

  const hasIngredients = (ingredients?.length ?? 0) > 0;

  return (
    <div className='flex flex-col gap-3'>
      <span className='text-sm font-medium'>Ингредиенты</span>
      {isLoading ? (
        <div className='grid gap-2'>
          {SKELETON_WIDTHS.map(width => (
            <div key={width} className='flex items-start gap-2'>
              <Skeleton className='mt-0.5 size-4 shrink-0 rounded-lg' />
              <Skeleton className={`h-4 ${width}`} />
            </div>
          ))}
        </div>
      ) : !hasIngredients ? (
        <p className='text-sm text-muted-foreground'>Ингредиенты не найдены</p>
      ) : (
        <div className='flex flex-col gap-2'>
          <SearchInput
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder='Поиск по названию'
            aria-label='Поиск ингредиента по названию'
          />
          {visibleIngredients.length > 0 ? (
            <CheckboxList
              items={visibleIngredients}
              idPrefix='store-ingredient-filter'
              getId={ingredient => ingredient.id}
              getLabel={ingredient => ingredient.name}
              selectedIds={selectedIds}
              onToggle={(ingredient, checked) => onToggle(ingredient.id, checked)}
              className='grid max-h-64 scrollbar-thin gap-2 overflow-y-auto'
            />
          ) : (
            <p className='text-sm text-muted-foreground'>Ничего не найдено</p>
          )}
        </div>
      )}
    </div>
  );
};
