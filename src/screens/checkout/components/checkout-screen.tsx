'use client';

import {
  AddressMapField,
  clearServerErrors,
  FormShell,
  getServerErrorMessage,
  setServerError,
  SubmitButton,
  TextareaField,
  TextField,
} from '@/features/form';
import { useCartSummary, useRemoveCartItem } from '@/screens/cart';
import { ROUTES } from '@/shared/config';
import { useUserMe } from '@/shared/lib/auth/hooks';
import { Card, CardContent, CardHeader, CardTitle, DotGrid, FieldGroup, GradientText, Skeleton } from '@/shared/ui';
import { CreditCardIcon, LockIcon, ReceiptTextIcon, TruckIcon } from 'lucide-react';
import { notFound, useRouter } from 'next/navigation';
import { z } from 'zod';
import { useForm } from '@tanstack/react-form';
import { useCreateOrder } from '../hooks/mutations';

const CARD_NUMBER_LENGTH = 16;
const CVV_LENGTH = 3;

const onlyDigits = (value: string) => value.replace(/\D/g, '');

const checkoutFormSchema = z
  .object({
    address: z.string().trim().min(1, 'Укажите адрес доставки').max(256, 'Максимальная длина 256 символов'),
    deliveryLatitude: z.number().min(-90).max(90).nullable(),
    deliveryLongitude: z.number().min(-180).max(180).nullable(),
    comment: z.string().trim().max(1024, 'Максимальная длина 1024 символа'),
    cardNumber: z
      .string()
      .trim()
      .refine(value => onlyDigits(value).length === CARD_NUMBER_LENGTH, 'Номер карты должен содержать 16 цифр'),
    cvv: z
      .string()
      .trim()
      .refine(value => onlyDigits(value).length === CVV_LENGTH, `CVV-код состоит из ${CVV_LENGTH} цифр`),
  })
  .refine(value => value.deliveryLatitude !== null && value.deliveryLongitude !== null, {
    message: 'Выберите адрес на карте',
    path: ['address'],
  });

type CheckoutFormSchema = z.infer<typeof checkoutFormSchema>;

const ORDER_INITIAL_STATUS = 'Created';

const CheckoutForm = ({ cost, details }: { cost: number; details: { dishId: string; quantity: number }[] }) => {
  const router = useRouter();
  const createOrder = useCreateOrder();
  const removeCartItem = useRemoveCartItem();
  const { summary } = useCartSummary();

  const form = useForm({
    defaultValues: {
      address: '',
      deliveryLatitude: null,
      deliveryLongitude: null,
      comment: '',
      cardNumber: '',
      cvv: '',
    } as CheckoutFormSchema,
    validators: { onChange: checkoutFormSchema },
    onSubmit: async ({ value }) => {
      clearServerErrors(form, ['address', 'cardNumber']);

      try {
        await createOrder.mutateAsync({
          status: ORDER_INITIAL_STATUS,
          address: value.address.trim(),
          deliveryLatitude: value.deliveryLatitude ?? 0,
          deliveryLongitude: value.deliveryLongitude ?? 0,
          cardNumber: onlyDigits(value.cardNumber),
          cost,
          details,
          comment: value.comment.trim() || null,
        });

        await Promise.all((summary?.lines ?? []).map(line => removeCartItem.mutateAsync(line.id)));

        router.push(ROUTES.STORE);
      } catch (error) {
        setServerError(
          form,
          'address',
          getServerErrorMessage(error, {}, 'Не удалось оформить заказ, попробуйте позже'),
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
          label='Адрес доставки'
          latitudeName='deliveryLatitude'
          longitudeName='deliveryLongitude'
        />

        <fieldset className='flex flex-col gap-3 rounded-xl border p-3'>
          <legend className='flex items-center gap-2 px-1 text-xs font-medium text-muted-foreground'>
            <CreditCardIcon className='size-3.5 text-primary' />
            Оплата картой
          </legend>
          <TextField
            form={form}
            name='cardNumber'
            label='Номер карты'
            icon={CreditCardIcon}
            inputMode='numeric'
            autoComplete='cc-number'
            placeholder='0000 0000 0000 0000'
            maxLength={16}
          />
          <div className='grid grid-cols-2 gap-3'>
            <TextField
              form={form}
              name='cvv'
              label='CVV-код'
              icon={LockIcon}
              type='password'
              inputMode='numeric'
              autoComplete='cc-csc'
              placeholder='123'
              maxLength={CVV_LENGTH}
            />
          </div>
        </fieldset>

        <TextareaField form={form} name='comment' label='Комментарий к заказу' maxLength={1024} />
        <SubmitButton form={form} size='lg' className='w-full'>
          Подтвердить заказ
        </SubmitButton>
      </FieldGroup>
    </FormShell>
  );
};

export const CheckoutScreen = () => {
  const { data: user, isLoading: isLoadingUser } = useUserMe();
  const { summary, isLoading } = useCartSummary();

  const lines = summary?.lines ?? [];
  const totalCost = summary?.totalCost ?? 0;

  if (isLoadingUser || isLoading) {
    return (
      <div className='flex w-full flex-col gap-6'>
        <Skeleton className='h-28 w-full rounded-xl' />
        <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]'>
          <Skeleton className='h-[30rem] w-full rounded-xl' />
          <Skeleton className='h-[22rem] w-full rounded-xl' />
        </div>
      </div>
    );
  }

  if (!user) return notFound();

  if (lines.length === 0) return notFound();

  const details = lines.map(line => ({ dishId: line.dishId, quantity: line.quantity }));
  const totalQuantity = summary?.totalQuantity ?? 0;

  return (
    <div className='flex w-full flex-col gap-6'>
      <section className='relative overflow-hidden rounded-xl border bg-background p-6'>
        <DotGrid className='opacity-40' />
        <div className='relative flex flex-col gap-3'>
          <h1 className='text-2xl font-extrabold tracking-tight text-balance sm:text-3xl'>
            Оформление <GradientText>заказа</GradientText>
          </h1>
          <p className='max-w-lg text-sm text-muted-foreground'>
            Проверьте состав заказа, укажите адрес и реквизиты <br /> курьер привезёт всё горячим и вовремя.
          </p>
        </div>
      </section>

      <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]'>
        <Card className='overflow-hidden'>
          <CardHeader className='border-b'>
            <CardTitle className='flex items-center gap-2 text-sm'>
              <TruckIcon className='size-4 text-primary' />
              Оформление доставки
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CheckoutForm cost={totalCost} details={details} />
          </CardContent>
        </Card>

        <Card className='h-fit overflow-hidden lg:sticky lg:top-4'>
          <CardHeader className='border-b'>
            <CardTitle className='flex items-center justify-between gap-2 text-sm'>
              <span className='flex items-center gap-2'>
                <ReceiptTextIcon className='size-4 text-primary' />
                Ваш заказ
              </span>
              <span className='text-xs font-normal text-muted-foreground'>{totalQuantity} шт.</span>
            </CardTitle>
          </CardHeader>
          <CardContent className='flex flex-col gap-3'>
            <ul className='flex flex-col gap-2.5'>
              {lines.map(line => (
                <li key={line.id} className='flex items-start justify-between gap-3 text-sm'>
                  <span className='min-w-0'>
                    <span className='block truncate'>{line.name}</span>
                    <span className='block text-xs text-muted-foreground'>
                      {line.quantity} шт. · {line.price.toLocaleString('ru-RU')} руб.
                    </span>
                  </span>
                  <span className='shrink-0 font-medium tabular-nums'>
                    {line.lineTotal.toLocaleString('ru-RU')} руб.
                  </span>
                </li>
              ))}
            </ul>

            <div className='flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5'>
              <span className='text-sm text-muted-foreground'>Итого</span>
              <span className='text-xl font-bold tabular-nums'>{totalCost.toLocaleString('ru-RU')} руб.</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
