'use client';

import { ROUTES } from '@/shared/config';
import { Checkbox, Field, FieldError } from '@/shared/ui';
import { type ReactNode, useId } from 'react';
import Link from 'next/link';
import { clearServerErrors } from './server-errors';
import type { AnyReactFormApi } from './types';

type ConsentCheckboxFieldProps = {
  form: AnyReactFormApi;
  name: string;
};

export const ConsentCheckboxField = ({ form, name }: ConsentCheckboxFieldProps) => {
  const id = useId();

  return (
    <form.Field
      name={name}
      listeners={{
        onChange: () => clearServerErrors(form, [name]),
      }}
    >
      {field => {
        const isError = field.state.meta.errors.length > 0 && (field.state.meta.isTouched || form.state.isSubmitted);

        const label: ReactNode = (
          <span className='text-sm leading-snug text-muted-foreground'>
            Я ознакомлен(а) и согласен(на) с{' '}
            <Link
              href={ROUTES.USER_AGREEMENT}
              target='_blank'
              rel='noopener noreferrer'
              onClick={event => event.stopPropagation()}
              className='font-medium text-primary underline underline-offset-4'
            >
              пользовательским соглашением
            </Link>{' '}
            и{' '}
            <Link
              href={ROUTES.PRIVACY_POLICY}
              target='_blank'
              rel='noopener noreferrer'
              onClick={event => event.stopPropagation()}
              className='font-medium text-primary underline underline-offset-4'
            >
              политикой конфиденциальности
            </Link>
            .
          </span>
        );

        return (
          <Field data-invalid={isError}>
            <div className='flex items-start gap-3'>
              <Checkbox
                id={id}
                className='mt-0.5'
                aria-label='Согласие с документами сервиса'
                aria-invalid={isError}
                checked={field.state.value as boolean}
                onCheckedChange={checked => field.handleChange(Boolean(checked))}
                onBlur={field.handleBlur}
              />
              <label htmlFor={id} className='cursor-pointer'>
                {label}
              </label>
            </div>
            {isError && (
              <FieldError errors={field.state.meta.errors.slice(0, 1) as Array<{ message?: string } | undefined>} />
            )}
          </Field>
        );
      }}
    </form.Field>
  );
};
