'use client';

import { useCategories } from '@/screens/categories';
import { useDishes, useInfiniteDishes } from '@/screens/dishes';
import { useCatalogIngredients } from '@/screens/ingredients';
import { useRestaurants } from '@/screens/restaurants';
import type { Dish, DishFilters } from '@/shared/api';
import { useDebouncedValue, useInfiniteScroll } from '@/shared/lib/hooks';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@/shared/ui';
import { useCallback, useMemo, useState } from 'react';
import { FunnelIcon, SearchXIcon } from 'lucide-react';
import { CategoryTabs } from './category-tabs';
import { DishCard } from './dish-card';
import { DishCardSkeleton } from './dish-card-skeleton';
import { EstablishmentFilter } from './establishment-filter';
import { HomeHero } from './home-hero';
import { IngredientFilter } from './ingredient-filter';
import { MobileCategorySelect } from './mobile-category-select';
import { MobileFilters } from './mobile-filters';
import { PriceFilter } from './price-filter';

const PRICE_STEP = 10;
const DISH_GRID_CLASS_NAME = 'grid sm:grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4';
const INITIAL_SKELETON_COUNT = 8;
const NEXT_SKELETON_COUNT = 4;

const getPriceBounds = (dishes: Dish[] | null | undefined): [number, number] | null => {
  if (!dishes?.length) {
    return null;
  }

  const prices = dishes.map(dish => dish.price);
  const min = Math.floor(Math.min(...prices) / PRICE_STEP) * PRICE_STEP;
  const max = Math.ceil(Math.max(...prices) / PRICE_STEP) * PRICE_STEP;

  return [min, max > min ? max : min + PRICE_STEP];
};

export const HomeScreen = () => {
  const { data: allDishes } = useDishes();
  const { data: restaurants, isLoading: isLoadingRestaurants } = useRestaurants();
  const { data: categories, isLoading: isLoadingCategories } = useCategories();
  const { data: ingredients, isLoading: isLoadingIngredients } = useCatalogIngredients();

  const [priceRange, setPriceRange] = useState<[number, number] | null>(null);
  const [restaurantIds, setRestaurantIds] = useState<string[]>([]);
  const [ingredientIds, setIngredientIds] = useState<string[]>([]);
  const [categoryId, setCategoryId] = useState<string | undefined>();

  const filters = useMemo<DishFilters>(
    () => ({
      minPrice: priceRange?.[0],
      maxPrice: priceRange?.[1],
      restaurantIds,
      ingredientIds,
      categoryId,
    }),
    [priceRange, restaurantIds, ingredientIds, categoryId],
  );
  const debouncedFilters = useDebouncedValue(filters, 300);

  const { data, isPending, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteDishes(debouncedFilters);

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const sentinelRef = useInfiniteScroll(loadMore, hasNextPage && !isFetchingNextPage && !isPending);

  const bounds = useMemo(() => getPriceBounds(allDishes), [allDishes]);
  const restaurantNames = useMemo(
    () => new Map((restaurants ?? []).map(restaurant => [restaurant.id, restaurant.name])),
    [restaurants],
  );
  const restaurantImages = useMemo(
    () => new Map((restaurants ?? []).map(restaurant => [restaurant.id, restaurant.imageUrl])),
    [restaurants],
  );
  const categoryNames = useMemo(
    () => new Map((categories ?? []).map(category => [category.id, category.name])),
    [categories],
  );

  const toggleRestaurant = (restaurantId: string, checked: boolean) => {
    setRestaurantIds(current =>
      checked ? [...new Set([...current, restaurantId])] : current.filter(id => id !== restaurantId),
    );
  };

  const toggleIngredient = (ingredientId: string, checked: boolean) => {
    setIngredientIds(current =>
      checked ? [...new Set([...current, ingredientId])] : current.filter(id => id !== ingredientId),
    );
  };

  const hasActiveFilters =
    priceRange !== null || restaurantIds.length > 0 || ingredientIds.length > 0 || categoryId !== undefined;

  const resetFilters = () => {
    setPriceRange(null);
    setRestaurantIds([]);
    setIngredientIds([]);
    setCategoryId(undefined);
  };

  const dishes = data?.pages.flatMap(page => page.items) ?? [];

  return (
    <div className='flex flex-col gap-6'>
      <HomeHero />

      <div className='sticky top-16 z-20 flex items-center gap-2 rounded-xl border bg-background/95 p-2 backdrop-blur lg:hidden'>
        <MobileFilters
          bounds={bounds}
          priceRange={priceRange}
          onPriceChange={setPriceRange}
          restaurants={restaurants}
          isLoadingRestaurants={isLoadingRestaurants}
          selectedRestaurantIds={new Set(restaurantIds)}
          onToggleRestaurant={toggleRestaurant}
          ingredients={ingredients}
          isLoadingIngredients={isLoadingIngredients}
          selectedIngredientIds={new Set(ingredientIds)}
          onToggleIngredient={toggleIngredient}
          hasActiveFilters={hasActiveFilters}
          onReset={resetFilters}
        />
        <div className='min-w-0 flex-1'>
          <MobileCategorySelect
            categories={categories}
            isLoading={isLoadingCategories}
            selectedId={categoryId}
            onSelect={setCategoryId}
          />
        </div>
      </div>

      <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]'>
        <div className='hidden self-stretch lg:block'>
          <Card className='sticky top-16 h-fit overflow-hidden'>
            <CardHeader className='border-b'>
              <div className='flex items-center justify-between gap-2'>
                <CardTitle className='flex items-center gap-2 text-sm'>
                  <FunnelIcon className='size-4 text-primary' />
                  Фильтры
                </CardTitle>
                {hasActiveFilters && (
                  <Button type='button' variant='link' size='sm' className='h-auto px-0' onClick={resetFilters}>
                    Сбросить
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className='flex flex-col gap-6'>
              <PriceFilter bounds={bounds} value={priceRange} onChange={setPriceRange} />
              <EstablishmentFilter
                restaurants={restaurants}
                isLoading={isLoadingRestaurants}
                selectedIds={new Set(restaurantIds)}
                onToggle={toggleRestaurant}
              />
              <IngredientFilter
                ingredients={ingredients}
                isLoading={isLoadingIngredients}
                selectedIds={new Set(ingredientIds)}
                onToggle={toggleIngredient}
              />
            </CardContent>
          </Card>
        </div>

        <section id='menu' className='flex min-w-0 scroll-mt-24 flex-col gap-4'>
          <div className='sticky top-16 z-10 hidden lg:block'>
            <CategoryTabs
              categories={categories}
              isLoading={isLoadingCategories}
              selectedId={categoryId}
              onSelect={setCategoryId}
            />
          </div>

          {isPending ? (
            <div className={DISH_GRID_CLASS_NAME}>
              {Array.from({ length: INITIAL_SKELETON_COUNT }, (_, index) => (
                <DishCardSkeleton key={index} />
              ))}
            </div>
          ) : dishes.length === 0 ? (
            <div className='flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 p-8 text-center'>
              <div className='flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary'>
                <SearchXIcon className='size-6' />
              </div>
              <div className='flex flex-col gap-1'>
                <p className='font-medium'>Блюда не найдены</p>
              </div>
            </div>
          ) : (
            <div className='flex flex-col gap-4'>
              <div className={DISH_GRID_CLASS_NAME}>
                {dishes.map(dish => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    restaurantName={restaurantNames.get(dish.restaurantId)}
                    restaurantImageName={restaurantImages.get(dish.restaurantId)}
                    categoryName={categoryNames.get(dish.categoryId)}
                  />
                ))}
              </div>
              <div ref={sentinelRef} className='h-px' aria-hidden='true' />
              {isFetchingNextPage && (
                <div className={DISH_GRID_CLASS_NAME}>
                  {Array.from({ length: NEXT_SKELETON_COUNT }, (_, index) => (
                    <DishCardSkeleton key={`next-${index}`} />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
