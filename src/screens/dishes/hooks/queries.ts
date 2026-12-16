import { apiEndpoints, type Dish, type DishFilters, httpOptional, type PagedResult, queryKeys } from '@/shared/api';
import { PAGE_SIZE } from '@/shared/config';
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

export const useDishes = (search?: string, enabled = true) => {
  return useQuery({
    queryKey: [...queryKeys.dishes, search ?? ''],
    queryFn: () => httpOptional<Dish[]>(apiEndpoints.dishes.all, { query: { search } }),
    enabled,
  });
};

export const useDish = (dishId: string) => {
  return useQuery({
    queryKey: [...queryKeys.dishes, 'by-id', dishId],
    queryFn: () => httpOptional<Dish>(apiEndpoints.dishes.byId(dishId)),
    retry: false,
  });
};

export const usePagedDishes = (search: string | undefined, page: number) => {
  return useQuery<PagedResult<Dish> | null>({
    queryKey: [...queryKeys.dishes, 'paged', search ?? '', page],
    queryFn: () =>
      httpOptional<PagedResult<Dish>>(apiEndpoints.dishes.paged, {
        query: { search, page, pageSize: PAGE_SIZE },
      }),
    placeholderData: keepPreviousData,
    retry: false,
  });
};

export const useInfiniteDishes = (filters: DishFilters) => {
  const restaurantIdsKey = [...filters.restaurantIds].sort().join(',');
  const ingredientIdsKey = [...filters.ingredientIds].sort().join(',');

  return useInfiniteQuery({
    queryKey: [
      ...queryKeys.dishes,
      'store-infinite',
      filters.minPrice ?? '',
      filters.maxPrice ?? '',
      filters.categoryId ?? '',
      restaurantIdsKey,
      ingredientIdsKey,
    ],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const result = await httpOptional<PagedResult<Dish>>(apiEndpoints.dishes.paged, {
        query: {
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          categoryId: filters.categoryId,
          restaurantIds: filters.restaurantIds,
          ingredientIds: filters.ingredientIds,
          page: pageParam,
          pageSize: PAGE_SIZE,
        },
      });

      return (
        result ?? {
          items: [],
          page: pageParam,
          pageSize: PAGE_SIZE,
          totalCount: 0,
          totalPages: 0,
        }
      );
    },
    getNextPageParam: lastPage => (lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined),
    retry: false,
  });
};
