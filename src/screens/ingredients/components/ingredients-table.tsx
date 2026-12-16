'use client';

import {
  type EntityColumn,
  EntityTable,
  PaginationControls,
  RemoveDialog,
  UpdateNamedEntityDialog,
} from '@/features/crud';
import type { Ingredient } from '@/shared/api';
import { useClampPage, useScreenPagination } from '@/shared/lib/hooks';
import { useDeleteIngredient, useUpdateIngredient } from '../hooks/mutations';
import { usePagedIngredients } from '../hooks/queries';
import { ingredientTexts } from '../texts';

export const IngredientsTable = ({ search }: { search?: string }) => {
  const { page, setPage } = useScreenPagination(search);
  const { data, isLoading } = usePagedIngredients(search, page);
  const updateIngredient = useUpdateIngredient();
  const deleteIngredient = useDeleteIngredient();

  useClampPage(page, setPage, data?.totalPages ?? 0);

  const columns: EntityColumn<Ingredient>[] = [
    {
      header: 'Название',
      className: 'w-48',
      cell: ingredient => ingredient.name,
    },
    {
      header: 'Действия',
      className: 'text-right',
      cellClassName: 'flex justify-end gap-2',
      cell: ingredient => (
        <>
          <UpdateNamedEntityDialog
            entity={ingredient}
            texts={ingredientTexts}
            onSave={name => updateIngredient.mutateAsync({ id: ingredient.id, name })}
          />
          <RemoveDialog
            title='Удаление ингредиента'
            description={`Ингредиент «${ingredient.name}» будет удалён`}
            ariaLabel='Удалить ингредиент'
            onConfirm={() => deleteIngredient.mutateAsync(ingredient.id)}
          />
        </>
      ),
    },
  ];

  return (
    <>
      <EntityTable
        items={data?.items ?? []}
        columns={columns}
        getRowKey={ingredient => ingredient.id}
        isLoading={isLoading}
        emptyMessage='Ингредиенты не найдены'
      />
      <PaginationControls
        page={page}
        totalPages={data?.totalPages ?? 0}
        totalCount={data?.totalCount}
        onPageChange={setPage}
      />
    </>
  );
};
