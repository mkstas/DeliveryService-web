'use client';

import {
  AddressMapField,
  clearServerErrors,
  FormShell,
  getServerErrorMessage,
  setServerError,
  SubmitButton,
} from '@/features/form';
import { FieldGroup } from '@/shared/ui';
import { type FC } from 'react';
import { z } from 'zod';
import { useForm } from '@tanstack/react-form';
import { useAddRestaurantAddress } from '../hooks/mutations';

const addAddressFormSchema = z
  .object({
    address: z.string().trim().min(1, 'Адрес не может быть пустым').max(256, 'Максимальная длина 256 символов'),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
  })
  .refine(value => value.latitude !== null && value.longitude !== null, {
    message: 'Выберите адрес на карте',
    path: ['address'],
  });

type AddAddressFormSchema = z.infer<typeof addAddressFormSchema>;

type AddRestaurantAddressFormProps = {
  restaurantId: string;
};

export const AddRestaurantAddressForm: FC<AddRestaurantAddressFormProps> = ({ restaurantId }) => {
  const addRestaurantAddress = useAddRestaurantAddress();

  const form = useForm({
    defaultValues: {
      address: '',
      latitude: null,
      longitude: null,
    } as AddAddressFormSchema,
    validators: {
      onChange: addAddressFormSchema,
    },
    onSubmit: async ({ value }) => {
      clearServerErrors(form, ['address']);

      try {
        await addRestaurantAddress.mutateAsync({
          restaurantId,
          address: value.address.trim(),
          latitude: value.latitude ?? 0,
          longitude: value.longitude ?? 0,
        });
        form.reset();
      } catch (error) {
        setServerError(
          form,
          'address',
          getServerErrorMessage(error, {}, 'Не удалось добавить адрес, попробуйте позже'),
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
          label='Адрес ресторана'
          latitudeName='latitude'
          longitudeName='longitude'
        />
        <SubmitButton form={form} className='w-full'>
          Добавить
        </SubmitButton>
      </FieldGroup>
    </FormShell>
  );
};
