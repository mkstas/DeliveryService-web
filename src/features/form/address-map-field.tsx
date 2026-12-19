'use client';

import { Field, FieldError, FieldTitle, Skeleton } from '@/shared/ui';
import dynamic from 'next/dynamic';
import { clearServerErrors } from './server-errors';
import type { AnyReactFormApi } from './types';

const AddressMap = dynamic(() => import('./address-map').then(module => module.AddressMap), {
  ssr: false,
  loading: () => <Skeleton className='h-56 w-full rounded-lg sm:h-64' />,
});

type AddressMapFieldProps = {
  form: AnyReactFormApi;
  name: string;
  label?: string;
  latitudeName?: string;
  longitudeName?: string;
};

export const AddressMapField = ({ form, name, label, latitudeName, longitudeName }: AddressMapFieldProps) => {
  return (
    <form.Field
      name={name}
      listeners={{
        onChange: () => clearServerErrors(form, [name]),
      }}
    >
      {field => {
        const isError = field.state.meta.errors.length > 0 && (field.state.meta.isTouched || form.state.isSubmitted);

        return (
          <Field data-invalid={isError}>
            {label && <FieldTitle>{label}</FieldTitle>}
            <AddressMap
              value={(field.state.value as string) ?? ''}
              onChange={(value, coordinates) => {
                field.handleChange(value);
                if (coordinates && latitudeName) form.setFieldValue(latitudeName, coordinates.latitude);
                if (coordinates && longitudeName) form.setFieldValue(longitudeName, coordinates.longitude);
              }}
              label={label?.toLocaleLowerCase('ru-RU') ?? 'адрес'}
            />
            {isError && (
              <FieldError errors={field.state.meta.errors.slice(0, 1) as Array<{ message?: string } | undefined>} />
            )}
          </Field>
        );
      }}
    </form.Field>
  );
};
