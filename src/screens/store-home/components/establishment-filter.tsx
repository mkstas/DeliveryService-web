'use client';

import type { Restaurant } from '@/shared/api';
import { CheckboxList, SearchInput, Skeleton } from '@/shared/ui';
import { useMemo, useState } from 'react';

type EstablishmentFilterProps = {
  restaurants?: Restaurant[] | null;
  isLoading?: boolean;
  selectedIds: Set<string>;
  onToggle: (restaurantId: string, checked: boolean) => void;
};

const SKELETON_WIDTHS = ['w-3/4', 'w-2/3', 'w-4/5'];

export const EstablishmentFilter = ({ restaurants, isLoading, selectedIds, onToggle }: EstablishmentFilterProps) => {
  const [search, setSearch] = useState('');

  const visibleRestaurants = useMemo(() => {
    const normalized = search.trim().toLocaleLowerCase('ru-RU');

    return [...(restaurants ?? [])]
      .filter(restaurant => restaurant.name.toLocaleLowerCase('ru-RU').includes(normalized))
      .sort((left, right) => left.name.localeCompare(right.name, 'ru', { sensitivity: 'base' }));
  }, [restaurants, search]);

  const hasRestaurants = (restaurants?.length ?? 0) > 0;

  return (
    <div className='flex flex-col gap-3'>
      <span className='text-sm font-medium'>Заведения</span>
      {isLoading ? (
        <div className='grid gap-2'>
          {SKELETON_WIDTHS.map(width => (
            <div key={width} className='flex items-start gap-2'>
              <Skeleton className='mt-0.5 size-4 shrink-0 rounded-lg' />
              <Skeleton className={`h-4 ${width}`} />
            </div>
          ))}
        </div>
      ) : !hasRestaurants ? (
        <p className='text-sm text-muted-foreground'>Заведения не найдены</p>
      ) : (
        <div className='flex flex-col gap-2'>
          <SearchInput
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder='Поиск по названию'
            aria-label='Поиск заведения по названию'
          />
          {visibleRestaurants.length > 0 ? (
            <CheckboxList
              items={visibleRestaurants}
              idPrefix='store-restaurant-filter'
              getId={restaurant => restaurant.id}
              getLabel={restaurant => restaurant.name}
              selectedIds={selectedIds}
              onToggle={(restaurant, checked) => onToggle(restaurant.id, checked)}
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
