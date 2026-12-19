'use client';

import { type EntityColumn, EntityTable, RemoveDialog } from '@/features/crud';
import {
  AddressMapField,
  clearServerErrors,
  FormDialog,
  FormShell,
  getServerErrorMessage,
  setServerError,
  SubmitButton,
} from '@/features/form';
import type { RestaurantAddress } from '@/shared/api';
import { FieldGroup } from '@/shared/ui';
import { type FC } from 'react';
import { ChevronDownIcon, PencilIcon } from 'lucide-react';
import { z } from 'zod';
import { useForm } from '@tanstack/react-form';
import {
  useAddMyRestaurantAddress,
  useRemoveMyRestaurantAddress,
  useUpdateMyRestaurantAddress,
} from '../hooks/mutations';
import type { AddMyRestaurantAddressData } from '../types';

const addressFormSchema = z
  .object({
    address: z.string().trim().min(1, 'Адрес не может быть пустым').max(256, 'Максимальная длина 256 символов'),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
  })
  .refine(value => value.latitude !== null && value.longitude !== null, {
    message: 'Выберите адрес на карте',
    path: ['address'],
  });

type AddressFormSchema = z.infer<typeof addressFormSchema>;

type AddressFormProps = {
  initialAddress?: string;
  initialLatitude?: number | null;
  initialLongitude?: number | null;
  onSubmit: (address: AddMyRestaurantAddressData) => Promise<void>;
  onSuccess?: () => void;
  submitLabel: string;
};

const AddressForm: FC<AddressFormProps> = ({
  initialAddress = '',
  initialLatitude = null,
  initialLongitude = null,
  onSubmit,
  onSuccess,
  submitLabel,
}) => {
  const form = useForm({
    defaultValues: {
      address: initialAddress,
      latitude: initialLatitude,
      longitude: initialLongitude,
    } as AddressFormSchema,
    validators: { onChange: addressFormSchema },
    onSubmit: async ({ value }) => {
      clearServerErrors(form, ['address']);

      try {
        await onSubmit({
          address: value.address.trim(),
          latitude: value.latitude ?? 0,
          longitude: value.longitude ?? 0,
        });
        form.reset();
        onSuccess?.();
      } catch (error) {
        setServerError(
          form,
          'address',
          getServerErrorMessage(error, {}, 'Не удалось сохранить адрес, попробуйте позже'),
        );
      }
    },
  });

  return (
    <FormShell form={form}>
      <FieldGroup>
        <AddressMapField
          form={form}
          name='address'
          label='Адрес заведения'
          latitudeName='latitude'
          longitudeName='longitude'
        />
        <SubmitButton form={form} className='w-full'>
          {submitLabel}
        </SubmitButton>
      </FieldGroup>
    </FormShell>
  );
};

export const RestaurantAddressesDialog: FC<{ addresses: RestaurantAddress[] }> = ({ addresses }) => {
  const addAddress = useAddMyRestaurantAddress();
  const updateAddress = useUpdateMyRestaurantAddress();
  const removeAddress = useRemoveMyRestaurantAddress();

  const columns: EntityColumn<RestaurantAddress>[] = [
    {
      header: 'Адрес',
      cell: address => address.address,
    },
    {
      header: 'Координаты',
      cell: address => (
        <span className='text-xs text-muted-foreground'>
          {address.latitude.toFixed(5)}, {address.longitude.toFixed(5)}
        </span>
      ),
    },
    {
      header: 'Действия',
      className: 'text-right',
      cellClassName: 'flex justify-end gap-2',
      cell: address => (
        <>
          <FormDialog
            trigger={{ icon: PencilIcon, variant: 'ghost', ariaLabel: 'Редактировать адрес' }}
            title='Обновление адреса'
            description='Измените адрес заведения'
          >
            {close => (
              <AddressForm
                initialAddress={address.address}
                initialLatitude={address.latitude}
                initialLongitude={address.longitude}
                submitLabel='Сохранить'
                onSubmit={data => updateAddress.mutateAsync({ addressId: address.id, ...data })}
                onSuccess={close}
              />
            )}
          </FormDialog>
          <RemoveDialog
            title='Удаление адреса'
            description={`Адрес «${address.address}» будет удалён`}
            ariaLabel='Удалить адрес'
            onConfirm={() => removeAddress.mutateAsync(address.id)}
          />
        </>
      ),
    },
  ];

  return (
    <FormDialog
      trigger={{ text: 'Адреса', trailingIcon: ChevronDownIcon, variant: 'secondary' }}
      title='Адреса заведения'
      description='Управление адресами заведения'
      contentClassName='sm:max-w-2xl w-full'
    >
      <>
        <AddressForm submitLabel='Добавить' onSubmit={data => addAddress.mutateAsync(data)} />
        <EntityTable
          items={addresses}
          columns={columns}
          getRowKey={address => address.id}
          emptyMessage='Адреса не заданы'
        />
      </>
    </FormDialog>
  );
};
