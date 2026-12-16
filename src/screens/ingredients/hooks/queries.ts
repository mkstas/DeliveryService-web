import { apiEndpoints, httpOptional, type Ingredient, type PagedResult, queryKeys } from '@/shared/api';
import { PAGE_SIZE } from '@/shared/config';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

export const useIngredients = (search?: string) => {
  return useQuery({
    queryKey: [...queryKeys.ingredients, search ?? ''],
    queryFn: () => httpOptional<Ingredient[]>(apiEndpoints.ingredients.all, { query: { search } }),
  });
};

export const useCatalogIngredients = () => {
  return useQuery({
    queryKey: [...queryKeys.ingredients, 'catalog'],
    queryFn: () => httpOptional<Ingredient[]>(apiEndpoints.ingredients.catalog),
  });
};

export const usePagedIngredients = (search: string | undefined, page: number) => {
  return useQuery<PagedResult<Ingredient> | null>({
    queryKey: [...queryKeys.ingredients, 'paged', search ?? '', page],
    queryFn: () =>
      httpOptional<PagedResult<Ingredient>>(apiEndpoints.ingredients.paged, {
        query: { search, page, pageSize: PAGE_SIZE },
      }),
    placeholderData: keepPreviousData,
    retry: false,
  });
};
