import { CartSheet } from '@/screens/cart';
import { ROUTES } from '@/shared/config';
import { MobileNav, MobileNavButton } from '@/widgets/mobile-nav';
import { MobileSearchSheet, StoreHeader } from '@/widgets/store-header';
import type { ReactNode } from 'react';
import Link from 'next/link';

export default function StoreLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      <StoreHeader cart={<CartSheet />} />
      <main className='w-full py-6 pb-24 md:pb-6'>{children}</main>
      <footer className='container mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-2 pb-24 text-center text-xs text-muted-foreground md:pb-6'>
        <Link href={ROUTES.PRIVACY_POLICY} className='underline underline-offset-4'>
          Политика конфиденциальности
        </Link>
        <Link href={ROUTES.USER_AGREEMENT} className='underline underline-offset-4'>
          Пользовательское соглашение
        </Link>
      </footer>
      {modal}
      <MobileNav
        search={<MobileSearchSheet trigger={<MobileNavButton icon='search' label='Поиск' />} />}
        cart={<CartSheet trigger={<MobileNavButton icon='cart' label='Корзина' />} />}
      />
    </>
  );
}
